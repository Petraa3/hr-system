const crypto = require("crypto");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, key] = storedHash.split(":");
  const hashBuffer = crypto.scryptSync(String(password), salt, 64);
  const keyBuffer = Buffer.from(key, "hex");
  if (hashBuffer.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(hashBuffer, keyBuffer);
}

function generateTempPassword() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CH-${num}`;
}

function normalizeUsernameBase(name = "") {
  const clean = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, ".");
  return clean || "karyawan";
}

async function generateUniqueUsername(EmployeeModel, name) {
  const base = normalizeUsernameBase(name);
  let candidate = base;
  let counter = 1;
  while (await EmployeeModel.exists({ username: candidate })) {
    candidate = `${base}.${counter}`;
    counter += 1;
  }
  return candidate;
}

module.exports = {
  hashPassword,
  verifyPassword,
  generateTempPassword,
  generateUniqueUsername,
};