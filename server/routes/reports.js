const express = require("express");
const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const LeaveRequest = require("../models/LeaveRequest");

const router = express.Router();

function parseIsoDate(str) {
  if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const [y, m, d] = str.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function overlapDays(aStart, aEnd, bStart, bEnd) {
  const start = aStart > bStart ? aStart : bStart;
  const end = aEnd < bEnd ? aEnd : bEnd;
  if (start > end) return 0;
  return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
}

// GET /api/reports/employee-summary?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&division=...
router.get("/employee-summary", async (req, res) => {
  try {
    const now = new Date();
    const defaultStart = `${now.getUTCFullYear()}-${String(
      now.getUTCMonth() + 1
    ).padStart(2, "0")}-01`;
    const defaultEnd = now.toISOString().slice(0, 10);

    const startStr = req.query.startDate || defaultStart;
    const endStr = req.query.endDate || defaultEnd;
    const division = (req.query.division || "").trim();

    const rangeStart = parseIsoDate(startStr);
    const rangeEnd = parseIsoDate(endStr);

    if (!rangeStart || !rangeEnd || rangeStart > rangeEnd) {
      return res.status(400).json({
        message: "Rentang tanggal tidak valid (gunakan YYYY-MM-DD, start <= end).",
      });
    }

    const empFilter = {};
    if (division && division !== "ALL") empFilter.division = division;

    const attFilter = { date: { $gte: startStr, $lte: endStr } };
    if (division && division !== "ALL") attFilter.division = division;

    const leaveFilter = {
      startDate: { $lte: endStr },
      endDate: { $gte: startStr },
    };
    if (division && division !== "ALL") leaveFilter.division = division;

    const [employees, attendanceRows, leaveRows] = await Promise.all([
      Employee.find(empFilter).sort({ division: 1, name: 1 }).lean(),
      Attendance.find(attFilter).lean(),
      LeaveRequest.find(leaveFilter).lean(),
    ]);

    const map = new Map();

    for (const emp of employees) {
      const key = (emp.email || emp.name).toLowerCase();
      map.set(key, {
        employeeId: String(emp._id),
        name: emp.name,
        email: emp.email || "-",
        division: emp.division,
        position: emp.position || "-",
        status: emp.status || "Active",
        hadir: 0,
        telat: 0,
        alpha: 0,
        cutiDays: 0,
        ijinDays: 0,
        sakitDays: 0,
        leavePendingCount: 0,
        totalRecords: 0,
      });
    }

    for (const att of attendanceRows) {
      const key = (att.employeeEmail || att.employeeName || "").toLowerCase();
      let row = map.get(key);
      if (!row) {
        row = {
          employeeId: att.employeeId ? String(att.employeeId) : key,
          name: att.employeeName,
          email: att.employeeEmail || "-",
          division: att.division,
          position: "-",
          status: "Active",
          hadir: 0,
          telat: 0,
          alpha: 0,
          cutiDays: 0,
          ijinDays: 0,
          sakitDays: 0,
          leavePendingCount: 0,
          totalRecords: 0,
        };
        map.set(key, row);
      }

      row.totalRecords += 1;
      if (att.status === "Hadir") row.hadir += 1;
      else if (att.status === "Telat") row.telat += 1;
      else if (att.status === "Alpha") row.alpha += 1;
    }

    for (const lv of leaveRows) {
      const key = (lv.employeeEmail || lv.employeeName || "").toLowerCase();
      const row = map.get(key);
      if (!row) continue;

      if (lv.status === "Pending") {
        row.leavePendingCount += 1;
        continue;
      }

      if (lv.status === "Approved") {
        const lStart = parseIsoDate(lv.startDate) || rangeStart;
        const lEnd = parseIsoDate(lv.endDate) || rangeEnd;
        const days = overlapDays(lStart, lEnd, rangeStart, rangeEnd);

        if (lv.type === "Cuti") row.cutiDays += days;
        else if (lv.type === "Izin") row.ijinDays += days;
        else if (lv.type === "Sakit") row.sakitDays += days;
      }
    }

    const rows = Array.from(map.values()).sort((a, b) =>
      a.division === b.division
        ? a.name.localeCompare(b.name)
        : a.division.localeCompare(b.division)
    );

    res.json({
      startDate: startStr,
      endDate: endStr,
      division: division || "ALL",
      totalEmployees: rows.length,
      rows,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: err.message || "Gagal membuat rekap karyawan." });
  }
});

module.exports = router;