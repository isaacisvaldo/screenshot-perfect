import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { isIP } from "node:net";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createGateway } from "./web.mjs";
import { redisStore } from "./session-store.mjs";

function mounted(name) {
  const file = process.env[name + "_FILE"];
  return file ? readFileSync(file, "utf8").trim() : process.env[name];
}
const origin = process.env.KEYORA_WEB_ORIGIN;
const apiBase = process.env.KEYORA_API_URL;
const keyFile = process.env.KEYORA_WEB_SESSION_KEY_FILE;
const redisUrl = mounted("REDIS_URL");
const trustedProxy = process.env.KEYORA_WEB_TRUST_PROXY;
if (!origin || !apiBase || !keyFile || !redisUrl)
  throw new Error(
    "Set KEYORA_WEB_ORIGIN, KEYORA_API_URL, KEYORA_WEB_SESSION_KEY_FILE and REDIS_URL_FILE",
  );
if (trustedProxy && !isIP(trustedProxy))
  throw new Error("Set KEYORA_WEB_TRUST_PROXY to the exact reverse proxy IP");
const store = redisStore(redisUrl, readFileSync(keyFile));
const handle = createGateway({
  origin,
  apiBase,
  store,
  production: process.env.NODE_ENV === "production",
  providerId: process.env.KEYORA_OIDC_PROVIDER,
  issuer: process.env.KEYORA_OIDC_ISSUER,
  signUp: process.env.KEYORA_REGISTRATION_URL,
  recovery: process.env.KEYORA_RECOVERY_URL,
});
const server = createServer(
  { requestTimeout: 15000, headersTimeout: 10000 },
  async (incoming, outgoing) => {
    try {
      const target = new URL(incoming.url ?? "/", origin);
      if (target.origin !== origin) {
        outgoing.writeHead(400).end();
        return;
      }
      const request = new Request(target, {
        headers: incoming.headers,
        method: incoming.method,
        ...(Number(incoming.headers["content-length"] ?? 0) > 0 ||
        incoming.headers["transfer-encoding"]
          ? { body: Readable.toWeb(incoming), duplex: "half" }
          : {}),
      });
      const peer = incoming.socket.remoteAddress?.replace(/^::ffff:/, "");
      const forwarded = incoming.headers["x-forwarded-for"];
      const ip =
        trustedProxy && peer === trustedProxy && typeof forwarded === "string" && isIP(forwarded)
          ? forwarded
          : peer;
      const response = await handle(request, ip);
      const headers = Object.fromEntries(response.headers.entries());
      const cookies = response.headers.getSetCookie();
      if (cookies.length) headers["set-cookie"] = cookies;
      outgoing.writeHead(response.status, headers);
      if (response.body) await pipeline(Readable.fromWeb(response.body), outgoing);
      else outgoing.end();
    } catch {
      if (!outgoing.headersSent) outgoing.writeHead(503, { "Cache-Control": "no-store" }).end();
      else outgoing.destroy();
    }
  },
);
server.listen(Number(process.env.PORT ?? 3090), process.env.HOST ?? "127.0.0.1", () =>
  process.stdout.write("Keyora gateway ready\n"),
);
function stop() {
  server.close(() => store.close());
}
process.once("SIGTERM", stop);
process.once("SIGINT", stop);
