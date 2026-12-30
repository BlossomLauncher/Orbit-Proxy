import http from "node:http";
import express from "express";
import { bootstrap } from "@mercuryworkshop/proxy-bootstrap";

const PORT = Number(process.env.PORT || 3030);
const HOST = process.env.HOST || "0.0.0.0";

// Scramjet's bootstrap serves its runtime/service-worker assets and wires
// the Wisp WebSocket upgrade endpoint (default: /wisp/).
const { routeRequest, routeUpgrade } = await bootstrap({
  transport: "libcurl",
  wispPath: "/wisp/"
});

const app = express();

app.use((req, res, next) => {
  if (routeRequest(req, res)) return;
  next();
});

app.use(express.static("public", {
  extensions: ["html"],
  etag: true
}));

const server = http.createServer(app);
server.on("upgrade", routeUpgrade);

server.listen(PORT, HOST, () => {
  console.log(`Scramjet + Wisp browser running at http://localhost:${PORT}`);
});
