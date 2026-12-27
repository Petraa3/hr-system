const User = require("../models/User");
const { readToken } = require("./token");

async function requireLogin(req, res, next) {
  try {
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    const data = readToken(token);
    req.user = data && (await User.findById(data.id));
    if (!req.user) {
      return res.status(401).json({ message: "Silakan login dulu." });
    }
    next();
  } catch (err) {
    res.status(500).json({ message: "Gagal memeriksa login." });
  }
}

module.exports = requireLogin;