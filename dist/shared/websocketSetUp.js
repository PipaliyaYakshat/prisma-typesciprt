"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.onlineUsers = void 0;
exports.setupWebSocket = setupWebSocket;
const ws_1 = require("ws");
const prisma_1 = __importDefault(require("../shared/prisma"));
const jwtHelpers_1 = require("../helpars/jwtHelpers");
const jsonwebtoken_1 = require("jsonwebtoken");
const notificationDispatcher_1 = require("../shared/notificationDispatcher");
const client_1 = require("@prisma/client");
exports.onlineUsers = new Set();
const userSockets = new Map();
async function setupWebSocket(server) {
    const wss = new ws_1.WebSocketServer({ server });
    console.log("WebSocket server is running");
    wss.on("connection", (ws) => {
        console.log("🔗 New WebSocket connection established");
        ws.on("message", async (data) => {
            try {
                const parsedData = JSON.parse(data);
                const { event } = parsedData;
                switch (event) {
                    case "authenticate": {
                        const token = parsedData.token;
                        if (!token) {
                            console.log("No token provided");
                            ws.close();
                            return;
                        }
                        try {
                            const payload = jwtHelpers_1.jwtHelpers.verifyAccessToken(token);
                            const userId = payload.sub;
                            if (!userId) {
                                throw new Error("Invalid token payload - missing subject");
                            }
                            const dbUser = await prisma_1.default.user.findUnique({
                                where: { id: userId },
                                select: {
                                    id: true,
                                    isDeleted: true,
                                    isBlocked: true,
                                    status: true,
                                },
                            });
                            if (!dbUser || dbUser.isDeleted || dbUser.isBlocked) {
                                ws.send(JSON.stringify({
                                    event: "error",
                                    message: "User account is not active",
                                }));
                                ws.close();
                                return;
                            }
                            const oldSocket = userSockets.get(userId);
                            if (oldSocket && oldSocket.readyState === ws_1.WebSocket.OPEN) {
                                oldSocket.close();
                            }
                            ws.userId = userId;
                            exports.onlineUsers.add(userId);
                            userSockets.set(userId, ws);
                            console.log(`User ${userId} authenticated`);
                            ws.send(JSON.stringify({
                                event: "authenticated",
                                data: { userId },
                            }));
                            broadcastToAll(wss, {
                                event: "userStatus",
                                data: { userId, isOnline: true },
                            });
                        }
                        catch (error) {
                            if (error instanceof jsonwebtoken_1.JsonWebTokenError) {
                                console.log("Invalid token");
                                ws.send(JSON.stringify({
                                    event: "error",
                                    message: "Invalid authentication token",
                                }));
                            }
                            else {
                                console.error("Token verification error:", error);
                                ws.send(JSON.stringify({
                                    event: "error",
                                    message: "Authentication failed",
                                }));
                            }
                            ws.close();
                        }
                        break;
                    }
                    case "message": {
                        if (!ws.userId) {
                            ws.send(JSON.stringify({
                                event: "error",
                                message: "User not authenticated",
                            }));
                            return;
                        }
                        const { receiverId, message, images } = parsedData;
                        if (!receiverId || !message) {
                            ws.send(JSON.stringify({
                                event: "error",
                                message: "Missing required fields: receiverId and message",
                            }));
                            return;
                        }
                        if (receiverId === ws.userId) {
                            ws.send(JSON.stringify({
                                event: "error",
                                message: "Cannot send message to yourself",
                            }));
                            return;
                        }
                        const receiver = await prisma_1.default.user.findUnique({
                            where: { id: receiverId },
                            select: { id: true, isDeleted: true, isBlocked: true },
                        });
                        if (!receiver) {
                            ws.send(JSON.stringify({
                                event: "error",
                                message: "Receiver not found",
                            }));
                            return;
                        }
                        if (receiver.isDeleted || receiver.isBlocked) {
                            ws.send(JSON.stringify({
                                event: "error",
                                message: "Cannot send message to this user",
                            }));
                            return;
                        }
                        let room = await prisma_1.default.room.findFirst({
                            where: {
                                OR: [
                                    { senderId: ws.userId, receiverId },
                                    { senderId: receiverId, receiverId: ws.userId },
                                ],
                            },
                        });
                        if (!room) {
                            room = await prisma_1.default.room.create({
                                data: { senderId: ws.userId, receiverId },
                            });
                        }
                        else {
                            await prisma_1.default.room.update({
                                where: { id: room.id },
                                data: { updatedAt: new Date() },
                            });
                        }
                        const chat = await prisma_1.default.chat.create({
                            data: {
                                senderId: ws.userId,
                                receiverId,
                                roomId: room.id,
                                message,
                                images: images || [],
                            },
                            include: {
                                sender: {
                                    select: {
                                        id: true,
                                        fullName: true,
                                        profileImage: true,
                                        email: true,
                                    },
                                },
                                receiver: {
                                    select: {
                                        id: true,
                                        fullName: true,
                                        profileImage: true,
                                        email: true,
                                    },
                                },
                            },
                        });
                        const receiverSocket = userSockets.get(receiverId);
                        if (receiverSocket && receiverSocket.readyState === ws_1.WebSocket.OPEN) {
                            receiverSocket.send(JSON.stringify({ event: "message", data: chat }));
                        }
                        ws.send(JSON.stringify({ event: "message", data: chat }));
                        await (0, notificationDispatcher_1.notifyUser)({
                            title: chat.sender.fullName || "New Message",
                            body: message.length > 50
                                ? message.substring(0, 50) + "..."
                                : message,
                            receiverId,
                            senderId: ws.userId,
                            type: client_1.NotificationType.CHAT,
                        });
                        break;
                    }
                    case "fetchChats": {
                        const { receiverId } = parsedData;
                        if (!ws.userId) {
                            console.log("User not authenticated");
                            return;
                        }
                        const room = await prisma_1.default.room.findFirst({
                            where: {
                                OR: [
                                    { senderId: ws.userId, receiverId },
                                    { senderId: receiverId, receiverId: ws.userId },
                                ],
                            },
                        });
                        if (!room) {
                            ws.send(JSON.stringify({ event: "fetchChats", data: [] }));
                            return;
                        }
                        const chats = await prisma_1.default.chat.findMany({
                            where: { roomId: room.id },
                            orderBy: { createdAt: "asc" },
                            include: {
                                sender: {
                                    select: {
                                        id: true,
                                        fullName: true,
                                        profileImage: true,
                                        email: true,
                                    },
                                },
                                receiver: {
                                    select: {
                                        id: true,
                                        fullName: true,
                                        profileImage: true,
                                        email: true,
                                    },
                                },
                            },
                        });
                        await prisma_1.default.chat.updateMany({
                            where: {
                                roomId: room.id,
                                receiverId: ws.userId,
                                isRead: false,
                            },
                            data: { isRead: true },
                        });
                        await prisma_1.default.notification.updateMany({
                            where: {
                                receiverId: ws.userId,
                                isRead: false,
                            },
                            data: { isRead: true },
                        });
                        ws.send(JSON.stringify({ event: "fetchChats", data: chats }));
                        break;
                    }
                    case "onlineUsers": {
                        if (!ws.userId) {
                            console.log("User not authenticated");
                            return;
                        }
                        const onlineUserList = Array.from(exports.onlineUsers);
                        if (onlineUserList.length === 0) {
                            ws.send(JSON.stringify({
                                event: "onlineUsers",
                                data: [],
                            }));
                            return;
                        }
                        const users = await prisma_1.default.user.findMany({
                            where: {
                                id: { in: onlineUserList },
                                isDeleted: false,
                                isBlocked: false,
                            },
                            select: {
                                id: true,
                                email: true,
                                fullName: true,
                                profileImage: true,
                                isCompleteProfile: true,
                                role: true,
                                status: true,
                            },
                        });
                        ws.send(JSON.stringify({
                            event: "onlineUsers",
                            data: users,
                        }));
                        break;
                    }
                    case "unReadMessages": {
                        const { receiverId } = parsedData;
                        if (!ws.userId || !receiverId) {
                            console.log("Invalid unread messages payload");
                            return;
                        }
                        const room = await prisma_1.default.room.findFirst({
                            where: {
                                OR: [
                                    { senderId: ws.userId, receiverId },
                                    { senderId: receiverId, receiverId: ws.userId },
                                ],
                            },
                        });
                        if (!room) {
                            ws.send(JSON.stringify({ event: "unReadMessages", data: { messages: [], count: 0 } }));
                            return;
                        }
                        const unReadMessages = await prisma_1.default.chat.findMany({
                            where: {
                                roomId: room.id,
                                isRead: false,
                                receiverId: ws.userId,
                            },
                            include: {
                                sender: {
                                    select: {
                                        id: true,
                                        fullName: true,
                                        profileImage: true,
                                        email: true,
                                    },
                                },
                                receiver: {
                                    select: {
                                        id: true,
                                        fullName: true,
                                        profileImage: true,
                                        email: true,
                                    },
                                },
                            },
                            orderBy: { createdAt: "asc" },
                        });
                        ws.send(JSON.stringify({
                            event: "unReadMessages",
                            data: {
                                messages: unReadMessages,
                                count: unReadMessages.length,
                            },
                        }));
                        break;
                    }
                    case "messageList": {
                        if (!ws.userId) {
                            console.log("User not authenticated");
                            return;
                        }
                        try {
                            const rooms = await prisma_1.default.room.findMany({
                                where: {
                                    OR: [{ senderId: ws.userId }, { receiverId: ws.userId }],
                                },
                                include: {
                                    chat: {
                                        orderBy: { createdAt: "desc" },
                                        take: 1,
                                        include: {
                                            sender: {
                                                select: {
                                                    id: true,
                                                    fullName: true,
                                                    profileImage: true,
                                                },
                                            },
                                            receiver: {
                                                select: {
                                                    id: true,
                                                    fullName: true,
                                                    profileImage: true,
                                                },
                                            },
                                        },
                                    },
                                },
                                orderBy: { updatedAt: "desc" },
                            });
                            const userIds = rooms
                                .map((room) => room.senderId === ws.userId
                                ? room.receiverId
                                : room.senderId)
                                .filter((id) => id !== ws.userId);
                            const userInfos = await prisma_1.default.user.findMany({
                                where: {
                                    id: { in: userIds },
                                    isDeleted: false,
                                    isBlocked: false,
                                },
                                select: {
                                    id: true,
                                    fullName: true,
                                    profileImage: true,
                                    email: true,
                                },
                            });
                            const userWithLastMessages = await Promise.all(rooms.map(async (room) => {
                                const otherUserId = room.senderId === ws.userId
                                    ? room.receiverId
                                    : room.senderId;
                                const userInfo = userInfos.find((u) => u.id === otherUserId);
                                const unreadCount = await prisma_1.default.chat.count({
                                    where: {
                                        roomId: room.id,
                                        receiverId: ws.userId,
                                        isRead: false,
                                    },
                                });
                                return {
                                    user: userInfo || null,
                                    lastMessage: room.chat[0] || null,
                                    unreadCount,
                                    roomId: room.id,
                                };
                            }));
                            ws.send(JSON.stringify({
                                event: "messageList",
                                data: userWithLastMessages,
                            }));
                        }
                        catch (error) {
                            console.error("Error fetching message list:", error);
                            ws.send(JSON.stringify({
                                event: "error",
                                message: "Failed to fetch message list",
                            }));
                        }
                        break;
                    }
                    case "project": {
                        ws.send(JSON.stringify({ event: "project", data: parsedData }));
                        break;
                    }
                    default:
                        console.log("Unknown event type:", event);
                        ws.send(JSON.stringify({ event: "error", message: "Unknown event type" }));
                }
            }
            catch (error) {
                console.error("Error handling WebSocket message:", error);
                const errorMessage = error instanceof Error ? error.message : "Internal server error";
                ws.send(JSON.stringify({
                    event: "error",
                    message: errorMessage,
                }));
            }
        });
        ws.on("close", (code, reason) => {
            if (ws.userId) {
                const currentSocket = userSockets.get(ws.userId);
                if (currentSocket === ws) {
                    exports.onlineUsers.delete(ws.userId);
                    userSockets.delete(ws.userId);
                    broadcastToAll(wss, {
                        event: "userStatus",
                        data: { userId: ws.userId, isOnline: false },
                    });
                    console.log(`User ${ws.userId} disconnected`);
                }
            }
            else {
                console.log("Unauthenticated connection closed");
            }
        });
        ws.on("error", (error) => {
            console.error(" WebSocket error:", error);
            if (ws.userId) {
                exports.onlineUsers.delete(ws.userId);
                userSockets.delete(ws.userId);
            }
        });
    });
    return wss;
}
function broadcastToAll(wss, message) {
    const payload = JSON.stringify(message);
    wss.clients.forEach((client) => {
        if (client.readyState === ws_1.WebSocket.OPEN) {
            client.send(payload);
        }
    });
}
