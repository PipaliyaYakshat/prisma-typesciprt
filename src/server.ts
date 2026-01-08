import app from "./app";
import dotenv from "dotenv";
import { createServer } from "http";
import { initiateSuperAdmin } from "./app/db/db";
import { setupWebSocket } from "./shared/websocketSetUp";

dotenv.config();

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await initiateSuperAdmin();
  } catch (err) {
    console.error("Error running startup tasks:", err);
  }

  const server = createServer(app);

  // Setup WebSocket
  await setupWebSocket(server);

  server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

startServer();
