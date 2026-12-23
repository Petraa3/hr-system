const express = require("express");

const bcrypt = require("bcryptjs");
const User = require("../models/User");
const JobRequest = require("../models/JobRequest");
const Employee = require("../models/Employee");
const {
  hashPassword,
  generateTempPassword,
  generateUniqueUsername,
} = require("../utils/auth");

const router = express.Router();

const ALLOWED_STAGES = [
  "Screening",
  "Interview",
  "Negotiation",
  "Accepted",
  "Rejected",
];

function formatValidationErrors(err) {
  if (!err?.errors) return undefined;
  return Object.fromEntries(
    Object.entries(err.errors).map(([key, val]) => [key, val.message])
  );
}

// GET /api/recruitment?division=...&status=...
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.division) filter.division = req.query.division;
    if (req.query.status) filter.status = req.query.status;

    const items = await JobRequest.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error("GET /api/recruitment error:", err);
    res
      .status(500)
      .json({ message: err.message || "Gagal memuat data rekrutmen." });
  }
});

// POST /api/recruitment (dari Kepala Bagian)
router.post("/", async (req, res) => {
  try {
    const { division, position, headcountNeeded, notes, requestedBy } =
      req.body || {};

    if (!division || !position) {
      return res
        .status(400)
        .json({ message: "Bagian dan posisi wajib diisi." });
    }

    const created = await JobRequest.create({
      division: String(division).trim(),
      position: String(position).trim(),
      headcountNeeded: Math.max(1, Math.floor(Number(headcountNeeded) || 1)),
      hiredCount: 0,
      notes: String(notes || "").trim(),
      requestedBy: String(requestedBy || "Kepala Bagian").trim(),
      status: "Open",
      candidates: [],
    });

    res.status(201).json(created);
  } catch (err) {
    console.error("POST /api/recruitment error:", err);
    res.status(400).json({
      message: err.message || "Gagal membuat permintaan rekrutmen.",
      details: formatValidationErrors(err),
    });
  }
});

// POST /api/recruitment/:id/approve
router.post("/:id/approve", async (req, res) => {
  try {
    const job = await JobRequest.findById(req.params.id);
    if (!job) {
      return res
        .status(404)
        .json({ message: "Pengajuan rekrutmen tidak ditemukan." });
    }

    const hired = Number(job.hiredCount || 0);
    const needed = Number(job.headcountNeeded || 1);
    job.status = hired >= needed ? "Fulfilled" : "Approved";

    await job.save();
    res.json({ message: "Pengajuan berhasil di-approve.", item: job });
  } catch (err) {
    res.status(400).json({
      message: err.message || "Gagal menyetujui rekrutmen.",
      details: formatValidationErrors(err),
    });
  }
});

// PATCH /api/recruitment/:id
router.patch("/:id", async (req, res) => {
  try {
    const job = await JobRequest.findById(req.params.id);
    if (!job) {
      return res
        .status(404)
        .json({ message: "Pengajuan rekrutmen tidak ditemukan." });
    }

    if (req.body.headcountNeeded !== undefined) {
      const requested = Math.floor(Number(req.body.headcountNeeded));
      const minAllowed = Math.max(1, Number(job.hiredCount || 0));
      if (!Number.isFinite(requested) || requested < minAllowed) {
        return res.status(400).json({
          message: `Jumlah minimal ${minAllowed} orang (sesuai yang sudah di-onboard).`,
        });
      }
      job.headcountNeeded = requested;

      const hired = Number(job.hiredCount || 0);
      if (job.status === "Fulfilled" && hired < job.headcountNeeded) {
        job.status = "Approved";
      } else if (job.status === "Approved" && hired >= job.headcountNeeded) {
        job.status = "Fulfilled";
      }
    }

    if (req.body.notes !== undefined) {
      job.notes = String(req.body.notes).trim();
    }

    await job.save();
    res.json(job);
  } catch (err) {
    res.status(400).json({
      message: err.message || "Gagal memperbarui pengajuan.",
      details: formatValidationErrors(err),
    });
  }
});

// POST /api/recruitment/:id/candidates
router.post("/:id/candidates", async (req, res) => {
  try {
    const job = await JobRequest.findById(req.params.id);
    if (!job) {
      return res
        .status(404)
        .json({ message: "Pengajuan rekrutmen tidak ditemukan." });
    }
    if (job.status === "Open") {
      return res.status(400).json({
        message:
          "Approve kebutuhan rekrutmen terlebih dahulu sebelum mendata kandidat.",
      });
    }

    const { name, phone, offeredSalary, notes, stage } = req.body || {};
    const cleanName = String(name || "").trim();
    if (!cleanName) {
      return res.status(400).json({ message: "Nama kandidat wajib diisi." });
    }

    const safeStage = ALLOWED_STAGES.includes(stage) ? stage : "Screening";
    const parsedSalary = Number(offeredSalary);
    const safeSalary =
      Number.isFinite(parsedSalary) && parsedSalary >= 0 ? parsedSalary : 0;

    if (!Array.isArray(job.candidates)) {
      job.candidates = [];
    }

    job.candidates.push({
      name: cleanName,
      phone: String(phone || "").trim(),
      offeredSalary: safeSalary,
      notes: String(notes || "").trim(),
      stage: safeStage,
    });

    await job.save();
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({
      message: err.message || "Gagal menambah kandidat.",
      details: formatValidationErrors(err),
    });
  }
});

// PATCH /api/recruitment/:id/candidates/:candidateId
router.patch("/:id/candidates/:candidateId", async (req, res) => {
  try {
    const job = await JobRequest.findById(req.params.id);
    if (!job) {
      return res
        .status(404)
        .json({ message: "Pengajuan rekrutmen tidak ditemukan." });
    }

    const cand = job.candidates.id(req.params.candidateId);
    if (!cand) {
      return res.status(404).json({ message: "Kandidat tidak ditemukan." });
    }

    if (cand.hiredEmployeeId) {
      return res.status(400).json({
        message: "Kandidat sudah di-onboarding menjadi karyawan.",
      });
    }

    if (req.body.name !== undefined) {
      const cleanName = String(req.body.name).trim();
      if (!cleanName) {
        return res.status(400).json({ message: "Nama kandidat wajib diisi." });
      }
      cand.name = cleanName;
    }
    if (req.body.phone !== undefined) {
      cand.phone = String(req.body.phone).trim();
    }
    if (req.body.offeredSalary !== undefined) {
      const parsedSalary = Number(req.body.offeredSalary);
      cand.offeredSalary =
        Number.isFinite(parsedSalary) && parsedSalary >= 0 ? parsedSalary : 0;
    }
    if (req.body.notes !== undefined) {
      cand.notes = String(req.body.notes).trim();
    }
    if (req.body.stage !== undefined) {
      if (!ALLOWED_STAGES.includes(req.body.stage)) {
        return res.status(400).json({ message: "Tahap kandidat tidak valid." });
      }
      cand.stage = req.body.stage;
    }

    await job.save();
    res.json(job);
  } catch (err) {
    res.status(400).json({
      message: err.message || "Gagal memperbarui kandidat.",
      details: formatValidationErrors(err),
    });
  }
});

// POST /api/recruitment/:id/onboard -> buat Employee + akun login (pakai input HR jika ada)
router.post("/:id/onboard", async (req, res) => {
  try {
    const {
      candidateId,
      salary,
      name,
      originAddress,
      email,
      phone,
      username: rawUsername,
      password: rawPassword,
    } = req.body || {};

    const job = await JobRequest.findById(req.params.id);
    if (!job) {
      return res
        .status(404)
        .json({ message: "Pengajuan rekrutmen tidak ditemukan." });
    }

    if (job.status === "Open") {
      return res
        .status(400)
        .json({ message: "Pengajuan belum di-approve oleh HR." });
    }

    const hiredCount = Number(job.hiredCount || 0);
    const headcountNeeded = Number(job.headcountNeeded || 1);
    if (hiredCount >= headcountNeeded) {
      job.status = "Fulfilled";
      await job.save();
      return res
        .status(400)
        .json({ message: "Kuota rekrutmen sudah terpenuhi." });
    }

    const cand = job.candidates.id(candidateId);
    if (!cand) {
      return res.status(404).json({ message: "Kandidat tidak ditemukan." });
    }
    if (cand.hiredEmployeeId) {
      return res
        .status(400)
        .json({ message: "Kandidat ini sudah di-onboarding." });
    }
    if (cand.stage !== "Accepted") {
      return res.status(400).json({
        message: "Ubah tahap kandidat menjadi Accepted sebelum onboarding.",
      });
    }

    const finalName = String(name ?? cand.name).trim();
    if (!finalName) {
      return res.status(400).json({ message: "Nama lengkap wajib diisi." });
    }

    const parsedSalary =
      salary !== undefined ? Number(salary) : Number(cand.offeredSalary);
    const finalSalary =
      Number.isFinite(parsedSalary) && parsedSalary >= 0 ? parsedSalary : 0;

        const requestedUsername = String(rawUsername || "")
      .trim()
      .toLowerCase();

    // Cek username di "users" (dipakai login) dan "employees"
    const isTaken = async (name) =>
      (await User.exists({ username: name })) ||
      (await Employee.exists({ username: name }));

    if (requestedUsername && (await isTaken(requestedUsername))) {
      return res
        .status(409)
        .json({ message: `Username "${requestedUsername}" sudah digunakan.` });
    }

    let username =
      requestedUsername || (await generateUniqueUsername(Employee, finalName));
    const base = username;
    for (let n = 1; await isTaken(username); n += 1) username = `${base}.${n}`;

    const finalPassword =
      rawPassword && String(rawPassword).length >= 6
        ? String(rawPassword)
        : generateTempPassword();

    const employee = await Employee.create({
      name: finalName,
      division: job.division,
      position: job.position,
      salary: finalSalary,
      email: String(email || "").trim(),
      phone: String(phone ?? cand.phone ?? "").trim(),
      originAddress: String(originAddress || "").trim(),
      status: "Active",
      username,
    });

    // Akun login disimpan di "users"
    try {
      await User.create({
        employeeId: employee._id,
        role: "karyawan",
        username,
        passwordHash: await bcrypt.hash(finalPassword, 10),
        displayName: finalName,
        division: job.division,
        position: job.position,
        mustChangePassword: false,
      });
    } catch (accountError) {
      await employee.deleteOne();
      throw accountError;
    }
    
    cand.name = finalName;
    cand.offeredSalary = finalSalary;
    cand.hiredEmployeeId = employee._id;
    job.hiredCount = hiredCount + 1;
    if (job.hiredCount >= headcountNeeded) {
      job.status = "Fulfilled";
    }

    await job.save();

    res.status(201).json({
      message: `${finalName} berhasil di-onboarding sebagai karyawan.`,
      employee,
      item: job,
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res
        .status(409)
        .json({ message: "Username sudah terdaftar di sistem." });
    }
    res.status(400).json({
      message: err.message || "Gagal melakukan onboarding.",
      details: formatValidationErrors(err),
    });
  }
});

// DELETE /api/recruitment/:id
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await JobRequest.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res
        .status(404)
        .json({ message: "Pengajuan rekrutmen tidak ditemukan." });
    }
    res.json({ message: "Pengajuan berhasil dihapus.", id: deleted._id });
  } catch (err) {
    res
      .status(400)
      .json({ message: err.message || "Gagal menghapus pengajuan." });
  }
});

module.exports = router;