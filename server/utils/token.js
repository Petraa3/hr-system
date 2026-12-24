const crypto = require("crypto");

const sign = (body) =>
  crypto.createHmac("sha256", process.env.AUTH_SECRET).update(body).digest("base64url");

function createToken(user) {
  const body = Buffer.from(
    JSON.stringify({ id: String(user._id), exp: Date.now() + 8 * 60 * 60 * 1000 })
  ).toString("base64url");
  return `${body}.${sign(body)}`;
}

function readToken(token) {
  const [body, signature] = String(token || "").split(".");
  if (!body || !signature) return null;
  const a = Buffer.from(signature);
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const data = JSON.parse(Buffer.from(body, "base64url").toString());
  return data.exp > Date.now() ? data : null;
}

module.exports = { createToken, readToken };