const express = require("express");
const Attendance = require("../models/Attendance");
const Employee = require("../models/Employee");

const router = express.Router();

const VALID_DIVISIONS = new Set([
  "Kitchen",
  "Service/Floor",
  "Facilities & Ambience",
  "Inventory/Admin",
]);

const VALID_STATUSES = new Set(["Hadir", "Telat", "Izin", "Sakit", "Alpha"]);

function isValidIsoDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.trim());
}

// GET /api/attendance?date=YYYY-MM-DD&division=...&status=...
router.get("/", async (req, res) => {
  try {
    const filter = {};

    if (req.query.date && String(req.query.date).trim() !== "") {
      const dateStr = String(req.query.date).trim();
      if (!isValidIsoDate(dateStr)) {
        return res
          .status(400)
          .json({ message: "Format tanggal harus YYYY-MM-DD." });
      }
      filter.date = dateStr;
    }

    if (req.query.division && String(req.query.division).trim() !== "ALL") {
      const division = String(req.query.division).trim();
      if (!VALID_DIVISIONS.has(division)) {
        return res.status(400).json({ message: "Bagian tidak valid." });
      }
      filter.division = division;
    }

    if (req.query.status && String(req.query.status).trim() !== "ALL") {
      const status = String(req.query.status).trim();
      if (!VALID_STATUSES.has(status)) {
        return res.status(400).json({ message: "Status absensi tidak valid." });
      }
      filter.status = status;
    }

    const items = await Attendance.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .lean();

    res.json(items);
  } catch (err) {
    res
      .status(500)
      .json({ message: err.message || "Gagal memuat data absensi." });
  }
});

// POST /api/attendance/selfie -> absen karyawan (wajib lokasi + selfie)
router.post("/selfie", async (req, res) => {
  try {
    const { employeeId, shift, location, selfie } = req.body || {};
    const lat = Number(location?.lat);
    const lng = Number(location?.lng);

    if (!location || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({ message: "Titik lokasi wajib diisi." });
    }
    if (!String(selfie || "").startsWith("data:image/jpeg;base64,")) {
      return res.status(400).json({ message: "Foto selfie wajib diisi." });
    }

    const emp = employeeId && (await Employee.findById(employeeId));
    if (!emp || emp.status !== "Active") {
      return res.status(400).json({ message: "Data karyawan tidak ditemukan atau nonaktif." });
    }

    // Tanggal & jam diambil dari server (WIB), bukan dari HP karyawan
    const now = new Date();
    const zone = { timeZone: "Asia/Jakarta" };
    const date = now.toLocaleDateString("en-CA", zone);
    const checkIn = now.toLocaleTimeString("en-GB", {
      ...zone,
      hour: "2-digit",
      minute: "2-digit",
    });

    if (await Attendance.exists({ employeeId: emp._id, date })) {
      return res.status(409).json({ message: "Anda sudah absen hari ini." });
    }

    const created = await Attendance.create({
      employeeId: emp._id,
      employeeName: emp.name,
      employeeEmail: emp.email,
      division: emp.division,
      date,
      checkIn,
      status: "Hadir",
      shift,
      location: { lat, lng, accuracy: Number(location.accuracy) || 0 },
      selfie,
      notes: "Absen mandiri (lokasi + selfie)",
    });

    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: err.message || "Gagal mencatat absensi." });
  }
});

// POST /api/attendance
router.post("/", async (req, res) => {
  try {
    const {
      employeeId,
      employeeName,
      employeeEmail,
      division,
      date,
      status,
      checkIn,
      notes,
    } = req.body || {};

    const cleanName = String(employeeName || "").trim();
    const cleanDivision = String(division || "").trim();
    const cleanDate = String(date || "").trim();
    const cleanStatus = String(status || "Hadir").trim();

    if (!cleanName) {
      return res.status(400).json({ message: "Nama karyawan wajib diisi." });
    }
    if (!VALID_DIVISIONS.has(cleanDivision)) {
      return res.status(400).json({ message: "Bagian tidak valid." });
    }
    if (!isValidIsoDate(cleanDate)) {
      return res
        .status(400)
        .json({ message: "Tanggal wajib diisi (format YYYY-MM-DD)." });
    }
    if (!VALID_STATUSES.has(cleanStatus)) {
      return res.status(400).json({ message: "Status absensi tidak valid." });
    }

    const created = await Attendance.create({
      employeeId: employeeId || null,
      employeeName: cleanName,
      employeeEmail: String(employeeEmail || "")
        .trim()
        .toLowerCase(),
      division: cleanDivision,
      date: cleanDate,
      status: cleanStatus,
      checkIn: cleanStatus === "Alpha" ? "" : String(checkIn || "").trim(),
      notes: String(notes || "").trim(),
    });

    res.status(201).json(created);
  } catch (err) {
    res
      .status(400)
      .json({ message: err.message || "Gagal mencatat absensi." });
  }
});

// PATCH /api/attendance/:id
router.patch("/:id", async (req, res) => {
  try {
    const record = await Attendance.findById(req.params.id);
    if (!record) {
      return res
        .status(404)
        .json({ message: "Catatan absensi tidak ditemukan." });
    }

    if (req.body.employeeName !== undefined) {
      const name = String(req.body.employeeName).trim();
      if (!name) {
        return res.status(400).json({ message: "Nama karyawan wajib diisi." });
      }
      record.employeeName = name;
    }

    if (req.body.division !== undefined) {
      const division = String(req.body.division).trim();
      if (!VALID_DIVISIONS.has(division)) {
        return res.status(400).json({ message: "Bagian tidak valid." });
      }
      record.division = division;
    }

    if (req.body.date !== undefined) {
      const dateStr = String(req.body.date).trim();
      if (!isValidIsoDate(dateStr)) {
        return res
          .status(400)
          .json({ message: "Format tanggal harus YYYY-MM-DD." });
      }
      record.date = dateStr;
    }

    if (req.body.status !== undefined) {
      const status = String(req.body.status).trim();
      if (!VALID_STATUSES.has(status)) {
        return res.status(400).json({ message: "Status absensi tidak valid." });
      }
      record.status = status;
      if (status === "Alpha") record.checkIn = "";
    }

    if (req.body.checkIn !== undefined && record.status !== "Alpha") {
      record.checkIn = String(req.body.checkIn).trim();
    }

    if (req.body.notes !== undefined) {
      record.notes = String(req.body.notes).trim();
    }

    await record.save();
    res.json(record);
  } catch (err) {
    res
      .status(400)
      .json({ message: err.message || "Gagal memperbarui absensi." });
  }
});

// DELETE /api/attendance/:id
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Attendance.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res
        .status(404)
        .json({ message: "Catatan absensi tidak ditemukan." });
    }
    res.json({ message: "Catatan absensi dihapus.", id: deleted._id });
  } catch (err) {
    res
      .status(400)
      .json({ message: err.message || "Gagal menghapus absensi." });
  }
});

module.exports = router;