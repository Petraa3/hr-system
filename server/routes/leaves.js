const express = require("express");
const LeaveRequest = require("../models/LeaveRequest");

const router = express.Router();

function calcDays(start, end) {
  if (!start || !end) return 1;
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 1;
}

// GET /api/leaves?division=...&status=...
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.division) filter.division = req.query.division;
    if (req.query.status) filter.status = req.query.status;

    const items = await LeaveRequest.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message || "Gagal memuat data cuti." });
  }
});

// POST /api/leaves
router.post("/", async (req, res) => {
  try {
    const {
      employeeId,
      employeeName,
      employeeEmail,
      division,
      type,
      startDate,
      endDate,
      durationDays,
      reason,
    } = req.body;

    if (!employeeName || !employeeEmail || !division || !startDate || !endDate) {
      return res.status(400).json({
        message: "Nama, email karyawan, bagian, dan tanggal wajib diisi.",
      });
    }

    const computedDuration = Math.max(
      1,
      Number(durationDays) || calcDays(startDate, endDate)
    );

    const created = await LeaveRequest.create({
      employeeId: employeeId || null,
      employeeName: employeeName.trim(),
      employeeEmail: String(employeeEmail).trim().toLowerCase(),
      division,
      type: ["Cuti", "Izin", "Sakit"].includes(type) ? type : "Cuti",
      startDate,
      endDate,
      durationDays: computedDuration,
      reason: (reason || "").trim(),
      status: "Pending",
    });

    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: err.message || "Gagal mengajukan cuti." });
  }
});

// PATCH /api/leaves/:id/status
router.patch("/:id/status", async (req, res) => {
  try {
    const { status, reviewedBy } = req.body;
    if (!["Pending", "Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Status tidak valid." });
    }

    const updated = await LeaveRequest.findByIdAndUpdate(
      req.params.id,
      {
        status,
        reviewedBy: reviewedBy || "HR",
        reviewedAt: new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Pengajuan cuti tidak ditemukan." });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message || "Gagal memperbarui status." });
  }
});

module.exports = router;