import http from "node:http";
import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import dotenv from "dotenv";
import { cpuPercentOver, snapshot } from "./system";
import { extractToken, isOriginAllowed } from "./auth";


dotenv.config();


const PORT = Number(process.env.PORT || 8080);
const SAMPLE_INTERVAL_MS = Number(process.env.SAMPLE_INTERVAL_MS || 2000);
const WS_PATH = process.env.WS_PATH || "/ws";
const API_KEY = process.env.API_KEY || "";
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS || "*";
const DISK_PATH = process.env.DISK_PATH || "/";


if (!API_KEY) {
    console.warn("[WARN] No API_KEY set. Set API_KEY in .env to secure your agent.");
}


const app = express();

// Health check endpoint
app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get("/status", async (_req, res) => {
    const cpuPct = await cpuPercentOver(250);
    const snap = await snapshot(cpuPct, DISK_PATH);
    res.json(snap);
});


const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: WS_PATH });


function authOrClose(ws: WebSocket, req: http.IncomingMessage) {
    const token = extractToken(req);
    const origin = req.headers.origin as string | undefined;
    if (!isOriginAllowed(origin, ALLOWED_ORIGINS)) {
        ws.close(4403, "Origin not allowed");
        return false;
    }
    if (API_KEY && token !== API_KEY) {
        ws.close(4401, "Unauthorized");
        return false;
    }
    return true;
}


wss.on("connection", (ws, req) => {
    if (!authOrClose(ws, req)) return;


    console.log("Client connected to WebSocket");

    // Send periodic system snapshots
    const interval = setInterval(async () => {
        if (ws.readyState === WebSocket.OPEN) {
            try {
                const cpuPct = await cpuPercentOver(250);
                const snap = await snapshot(cpuPct, DISK_PATH);
                ws.send(JSON.stringify(snap));
            } catch (error) {
                console.error("Error sending snapshot:", error);
            }
        } else {
            clearInterval(interval);
        }
    }, SAMPLE_INTERVAL_MS);


    ws.on("close", () => {
        console.log("Client disconnected from WebSocket");
        clearInterval(interval);
    });


    ws.on("error", (error) => {
        console.error("WebSocket error:", error);
        clearInterval(interval);
    });
});


server.listen(PORT, () => {
    console.log(`SysMon server running on port ${PORT}`);
    console.log(`WebSocket available at ws://localhost:${PORT}${WS_PATH}`);
});


function shutdown() {
    console.log("Shutting down gracefully...");

    // Close WebSocket clients
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.close(1001, "Server shutting down");
        }
    });

    // Close HTTP server
    server.close(() => {
        console.log("HTTP server closed");
        process.exit(0);
    });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
