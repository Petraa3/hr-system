const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { createToken } = require("../utils/token");

const router = express.Router();

function toSafeUser(doc) {
  return {
    id: doc._id,
    username: doc.username,
    email: doc.email || "",
    displayName: doc.displayName,
    role: doc.role,
    division: doc.division,
    position: doc.position,
    employeeId: doc.employeeId,
    mustChangePassword: doc.mustChangePassword,
    passwordChangedCount: doc.passwordChangedCount,
  };
}

// POST /api/auth/login (bisa pakai email atau username)
router.post("/login", async (req, res) => {
  try {
    const identifier = (
      req.body.identifier ||
      req.body.email ||
      req.body.username ||
      ""
    )
      .trim()
      .toLowerCase();
    const password = req.body.password || "";

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ message: "Email/username dan password wajib diisi." });
    }

    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    });

    if (!user) {
      return res
        .status(401)
        .json({ message: "Email/username atau password tidak sesuai." });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res
        .status(401)
        .json({ message: "Email/username atau password tidak sesuai." });
    }

    return res.json({ user: { ...toSafeUser(user), token: createToken(user) } });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Gagal login." });
  }
});

// POST /api/auth/provision-employee
router.post("/provision-employee", async (req, res) => {
  try {
    const {
      username,
      email,
      initialPassword,
      displayName,
      division,
      position,
      employeeId,
    } = req.body;

    const cleanUser = (username || "").trim().toLowerCase();
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!cleanUser || !initialPassword || !displayName) {
      return res.status(400).json({
        message: "Username, password awal, dan nama wajib diisi.",
      });
    }

    const orConditions = [{ username: cleanUser }];
    if (cleanEmail) orConditions.push({ email: cleanEmail });

    const exists = await User.findOne({ $or: orConditions });
    if (exists) {
      return res
        .status(409)
        .json({ message: "Username atau email sudah digunakan." });
    }

    const passwordHash = await bcrypt.hash(initialPassword, 10);
    const created = await User.create({
      username: cleanUser,
      email: cleanEmail || undefined,
      passwordHash,
      displayName: displayName.trim(),
      role: "karyawan",
      division: division || "Service/Floor",
      position: position || "Staff",
      employeeId: employeeId || null,
      mustChangePassword: true,
      passwordChangedCount: 0,
    });

    return res.status(201).json({
      user: toSafeUser(created),
      username: cleanUser,
      email: cleanEmail || "",
      initialPassword,
    });
  } catch (err) {
    return res
      .status(500)
      .json({ message: err.message || "Gagal membuat akun karyawan." });
  }
});

// POST /api/auth/change-password-once
router.post("/change-password-once", async (req, res) => {
  try {
    const { userId, currentPassword, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "Password baru minimal 6 karakter." });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "Akun tidak ditemukan." });
    }
    if (user.role !== "karyawan") {
      return res
        .status(403)
        .json({ message: "Hanya akun karyawan yang bisa ganti mandiri." });
    }
    if ((user.passwordChangedCount || 0) >= 1) {
      return res
        .status(403)
        .json({ message: "Jatah ganti password 1x sudah terpakai." });
    }

    const match = await bcrypt.compare(currentPassword || "", user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: "Password awal salah." });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordChangedCount = 1;
    user.mustChangePassword = false;
    await user.save();

    return res.json({ user: { ...toSafeUser(user), token: createToken(user) } });
  } catch (err) {
    return res
      .status(500)
      .json({ message: err.message || "Gagal mengganti password." });
  }
});

module.exports = router;