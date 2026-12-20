const express = require("express");
const Employee = require("../models/Employee");
const {
  hashPassword,
  verifyPassword,
  generateTempPassword,
  generateUniqueUsername,
} = require("../utils/auth");

const router = express.Router();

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

// PATCH /api/employees/:id/profile -> Karyawan edit biodata & password sendiri
router.patch("/:id/profile", async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id).select("+passwordHash");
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

    if (req.body.newPassword) {
      const nextPass = String(req.body.newPassword);
      if (nextPass.length < 6) {
        return res
          .status(400)
          .json({ message: "Password baru minimal 6 karakter." });
      }
      emp.passwordHash = hashPassword(nextPass);
      emp.mustChangePassword = false;
    }

    await emp.save();
    const safeEmployee = emp.toObject();
    delete safeEmployee.passwordHash;

    res.json({
      message: "Profil berhasil diperbarui.",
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

    const temporaryPassword = generateTempPassword();
    emp.passwordHash = hashPassword(temporaryPassword);
    emp.mustChangePassword = true;
    await emp.save();

    res.json({
      message: `Password sementara baru untuk ${emp.name} berhasil dibuat.`,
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