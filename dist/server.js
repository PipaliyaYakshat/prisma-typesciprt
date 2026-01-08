"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const dotenv_1 = __importDefault(require("dotenv"));
const http_1 = require("http");
const db_1 = require("./app/db/db");
const websocketSetUp_1 = require("./shared/websocketSetUp");
dotenv_1.default.config();
const PORT = process.env.PORT || 3000;
async function startServer() {
    try {
        await (0, db_1.initiateSuperAdmin)();
    }
    catch (err) {
        console.error("Error running startup tasks:", err);
    }
    const server = (0, http_1.createServer)(app_1.default);
    // Setup WebSocket
    await (0, websocketSetUp_1.setupWebSocket)(server);
    server.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
}
startServer();
