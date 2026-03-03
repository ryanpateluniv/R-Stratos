// src/middleware/limiters.js
import rateLimit from "express-rate-limit";
import NodeCache from "node-cache";

export const cache = new NodeCache({ stdTTL: 600 });

export const tightLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: "Too many requests, please slow down." },
});