import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { setTimeout as pause } from "node:timers/promises";
import Redis from "ioredis";

const prefix = "keyora-web:v1:";
export function redisStore(url, key) {
  if (!/^rediss?:\/\//.test(url) || key.length !== 32)
    throw new Error("Invalid gateway session configuration");
  const redis = new Redis(url, {
    connectTimeout: 3000,
    commandTimeout: 2500,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
  });
  redis.on("error", () => {});
  function encrypt(name, value) {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    cipher.setAAD(Buffer.from(name));
    return Buffer.concat([
      iv,
      cipher.update(JSON.stringify(value)),
      cipher.final(),
      cipher.getAuthTag(),
    ]).toString("base64url");
  }
  function decrypt(name, value) {
    if (!value) return undefined;
    const bytes = Buffer.from(value, "base64url");
    const cipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12));
    cipher.setAAD(Buffer.from(name));
    cipher.setAuthTag(bytes.subarray(-16));
    const plaintext = Buffer.concat([cipher.update(bytes.subarray(12, -16)), cipher.final()]);
    try {
      return JSON.parse(plaintext.toString());
    } finally {
      plaintext.fill(0);
    }
  }
  return {
    get: async (name) => decrypt(name, await redis.get(prefix + name)),
    take: async (name) => decrypt(name, await redis.call("GETDEL", prefix + name)),
    put: (name, value, ttl) => redis.set(prefix + name, encrypt(name, value), "EX", ttl),
    remove: (name) => redis.del(prefix + name),
    close: () => redis.disconnect(),
    async lock(name, work) {
      const id = randomBytes(24).toString("hex");
      const lock = prefix + "lock:" + name;
      for (let attempt = 0; attempt < 50; attempt++) {
        if (await redis.set(lock, id, "PX", 20000, "NX")) {
          try {
            return await work();
          } finally {
            await redis.eval(
              "if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('DEL',KEYS[1]) end return 0",
              1,
              lock,
              id,
            );
          }
        }
        await pause(100);
      }
      throw new Error("Session lock unavailable");
    },
  };
}
