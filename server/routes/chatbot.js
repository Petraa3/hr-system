const express = require("express");
const multer = require("multer");
const User = require("../models/User");
const { KnowledgeDoc, KnowledgeChunk } = require("../models/Knowledge");
const { extractText, splitText, embedChunks, answer } = require("../utils/rag");
const { readToken } = require("../utils/token");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Semua endpoint chatbot wajib login
router.use(async (req, res, next) => {
  const data = readToken((req.headers.authorization || "").replace("Bearer ", ""));
  req.user = data && (await User.findById(data.id));
  if (!req.user) {
    return res.status(401).json({ message: "Sesi habis. Keluar lalu login ulang." });
  }
  next();
});

const hrOnly = (req, res, next) =>
  req.user.role === "hr" ? next() : res.status(403).json({ message: "Khusus HR." });

// Dokumen mana yang boleh dibaca tiap role
const ACCESS = {
  hr: ["all", "kabag", "hr"],
  manajemen: ["all", "kabag"],
  kepala_bagian: ["all", "kabag"],
  karyawan: ["all"],
};

router.post("/ask", async (req, res) => {
  try {
    const question = String(req.body?.question || "").trim().slice(0, 500);
    if (!question) return res.status(400).json({ message: "Pertanyaan kosong." });
    res.json(await answer(question, ACCESS[req.user.role] || ["all"]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Chatbot sedang bermasalah. Cek terminal server." });
  }
});

router.get("/documents", hrOnly, async (req, res) => {
  res.json(await KnowledgeDoc.find().sort({ createdAt: -1 }));
});

router.post("/documents", hrOnly, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Pilih file dulu." });
    const title = String(req.body.title || req.file.originalname).trim();
    const access = ["all", "kabag", "hr"].includes(req.body.access)
      ? req.body.access
      : "hr";

    const chunks = await splitText(await extractText(req.file));
    if (!chunks.length) {
      return res
        .status(400)
        .json({ message: "Teks tidak terbaca (PDF hasil scan belum didukung)." });
    }
    // Lihat hasil potongan di terminal
    console.log(`\n${title}: ${chunks.length} potongan`);
    console.log(chunks.slice(0, 3).join("\n-----\n"));

    const vectors = await embedChunks(title, chunks);
    const doc = await KnowledgeDoc.create({ title, access, chunkCount: chunks.length });
    await KnowledgeChunk.insertMany(
      chunks.map((text, i) => ({
        docId: doc._id,
        title,
        access,
        text,
        embedding: vectors[i],
      }))
    );
    res.status(201).json(doc);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
});

router.delete("/documents/:id", hrOnly, async (req, res) => {
  await KnowledgeChunk.deleteMany({ docId: req.params.id });
  await KnowledgeDoc.findByIdAndDelete(req.params.id);
  res.json({ message: "Dokumen dihapus." });
});

router.use((err, req, res, next) => {
  console.error("CHATBOT ERROR:", err);
  res.status(500).json({ message: `Chatbot error: ${err.message}` });
});

module.exports = router;