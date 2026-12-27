const express = require("express");
const Employee = require("../models/Employee");
const User = require("../models/User");
const { readToken } = require("../utils/token");

const router = express.Router();

// Karyawan hanya bisa membuka datanya sendiri (dikenali dari token login)
router.use(async (req, res, next) => {
  try {
    const data = readToken((req.headers.authorization || "").replace("Bearer ", ""));
    const user = data && (await User.findById(data.id));
    if (!user) {
      return res.status(401).json({ message: "Sesi habis. Keluar lalu login ulang." });
    }
    req.employee = user.employeeId && (await Employee.findById(user.employeeId));
    if (!req.employee) {
      return res.status(404).json({ message: "Data karyawan tidak ditemukan." });
    }
    next();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const profile = (e) => ({
  name: e.name,
  division: e.division,
  position: e.position,
  status: e.status,
  salary: e.salary,
  email: e.email,
  phone: e.phone,
  originAddress: e.originAddress,
  birthDate: e.birthDate,
  emergencyContact: e.emergencyContact,
});

router.get("/", (req, res) => res.json(profile(req.employee)));

router.patch("/", async (req, res) => {
  try {
    // Hanya kolom ini yang boleh diubah karyawan
    const allowed = ["email", "phone", "originAddress", "birthDate", "emergencyContact"];
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        req.employee[field] = String(req.body[field]).trim();
      }
    }
    await req.employee.save();
    res.json(profile(req.employee));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;    