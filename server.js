import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { bootstrap } from "@mercuryworkshop/proxy-bootstrap";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3030);
const HOST = "0.0.0.0";

// The bootstrap package serves Scramjet's browser assets and routes Wisp upgrades.
const { routeRequest, routeUpgrade } = await bootstrap({
  transport: "libcurl",
  wispPath: "/wisp/"
});

const app = express();

app.use((req, res, next) => {
  if (routeRequest(req, res)) return;
  next();
});

// Serve only the public-facing site files. The repository can stay flat.
app.get("/", (_req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.get("/index.html", (_req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.get("/app.js", (_req, res) => res.sendFile(path.join(__dirname, "app.js")));
app.get("/style.css", (_req, res) => res.sendFile(path.join(__dirname, "style.css")));

const server = http.createServer(app);
server.on("upgrade", routeUpgrade);

server.listen(PORT, HOST, () => {
  console.log(`Orbit-Proxy is listening on port ${PORT}`);
});
