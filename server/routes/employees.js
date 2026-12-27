const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Employee = require("../models/Employee");
const {
  hashPassword,
  verifyPassword,
  generateTempPassword,
  generateUniqueUsername,
} = require("../utils/auth");

const router = express.Router();

// Hak akses per role (req.user diisi oleh requireLogin)
router.use(async (req, res, next) => {
  const { role, division, employeeId } = req.user;

  if (role === "hr") return next();

  if (role === "kepala_bagian" && req.method === "GET" && req.path === "/") {
    try {
      const items = await Employee.find({ division }).select("-salary");
      return res.json(items);
    } catch (err) {
      return next(err);
    }
  }

  const profilSendiri =
    req.method === "PATCH" && req.path === `/${employeeId}/profile`;
  if (role === "karyawan" && profilSendiri) return next();

  res.status(403).json({ message: "Anda tidak punya akses." });
});

// POST /api/employees/login -> Login Portal Karyawan
router.post("/login", async (req, res) => {
  try {
    const username = String(req.body?.username || "")
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || "");

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username dan password wajib diisi." });
    }

    const emp = await Employee.findOne({ username }).select("+passwordHash");
    if (!emp || !emp.passwordHash) {
      return res.status(401).json({ message: "Username atau password salah." });
    }
    if (emp.status !== "Active") {
      return res
        .status(403)
        .json({ message: "Akun karyawan tidak aktif. Hubungi HR." });
    }

    const valid = verifyPassword(password, emp.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: "Username atau password salah." });
    }

    const safeEmployee = emp.toObject();
    delete safeEmployee.passwordHash;

    res.json({
      message: "Login berhasil.",
      employee: safeEmployee,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Gagal login." });
  }
});

// PATCH /api/employees/:id/profile -> Edit biodata, username & reset/ganti password
router.patch("/:id/profile", async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) {
      return res.status(404).json({ message: "Karyawan tidak ditemukan." });
    }

    const allowedFields = [
      "name",
      "email",
      "phone",
      "originAddress",
      "birthDate",
      "emergencyContact",
    ];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        emp[field] = String(req.body[field]).trim();
      }
    }

    // Username & password disimpan di koleksi "users" (yang dibaca saat login)
    let user = await User.findOne({ employeeId: emp._id });
    const username = String(req.body.username || user?.username || "")
      .trim()
      .toLowerCase();
    const newPassword = String(req.body.newPassword || "");

    if (newPassword && newPassword.length < 6) {
      return res.status(400).json({ message: "Password baru minimal 6 karakter." });
    }

    if (req.body.username !== undefined || newPassword) {
      if (!username) {
        return res.status(400).json({ message: "Username wajib diisi." });
      }
      if (!user && !newPassword) {
        return res.status(400).json({ message: "Isi password untuk akun baru." });
      }
      const taken = await User.exists({
        username,
        ...(user && { _id: { $ne: user._id } }),
      });
      if (taken) {
        return res
          .status(409)
          .json({ message: `Username "${username}" sudah digunakan.` });
      }

      if (!user) {
        user = new User({ employeeId: emp._id, role: "karyawan" });
      }
      user.username = username;
      user.displayName = emp.name;
      user.division = emp.division;
      user.position = emp.position;
      if (newPassword) {
        user.passwordHash = await bcrypt.hash(newPassword, 10);
        user.mustChangePassword = false;
      }
      await user.save();
      emp.username = username;
    }

    await emp.save();
    const safeEmployee = emp.toObject();
    delete safeEmployee.passwordHash;

    res.json({
      message: "Profil dan akses berhasil diperbarui.",
      employee: safeEmployee,
    });
  } catch (err) {
    res.status(400).json({ message: err.message || "Gagal memperbarui profil." });
  }
});
// POST /api/employees/:id/reset-password -> HR reset / buat akun login karyawan
router.post("/:id/reset-password", async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id).select("+passwordHash");
    if (!emp) {
      return res.status(404).json({ message: "Karyawan tidak ditemukan." });
    }

    if (!emp.username) {
      emp.username = await generateUniqueUsername(Employee, emp.name);
    }

    const temporaryPassword =
      req.body?.newPassword && String(req.body.newPassword).length >= 6
        ? String(req.body.newPassword)
        : generateTempPassword();

    emp.passwordHash = hashPassword(temporaryPassword);
    emp.mustChangePassword = !req.body?.newPassword;
    await emp.save();

    res.json({
      message: `Password baru untuk ${emp.name} berhasil disimpan.`,
      credentials: {
        username: emp.username,
        temporaryPassword,
      },
    });
  } catch (err) {
    res
      .status(400)
      .json({ message: err.message || "Gagal mereset password karyawan." });
  }
});

// GET /api/employees/summary
router.get("/summary", async (req, res) => {
  try {
    const total = await Employee.countDocuments();
    const active = await Employee.countDocuments({ status: "Active" });
    res.json({ total, active });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/employees
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.division) filter.division = req.query.division;
    if (req.query.status) filter.status = req.query.status;

    const items = await Employee.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/employees
router.post("/", async (req, res) => {
  try {
    const created = await Employee.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH /api/employees/:id -> HR edit data lengkap karyawan
router.patch("/:id", async (req, res) => {
  try {
    const allowed = [
      "name",
      "division",
      "position",
      "salary",
      "status",
      "email",
      "phone",
      "originAddress",
      "birthDate",
      "emergencyContact",
    ];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }

    const updated = await Employee.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: "Karyawan tidak ditemukan." });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/employees/:id
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Employee.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Karyawan tidak ditemukan." });
    }
    res.json({ message: "Karyawan berhasil dihapus.", id: deleted._id });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;