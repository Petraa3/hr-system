const mongoose = require("mongoose");

const docSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    access: { type: String, enum: ["all", "kabag", "hr"], default: "all" },
    chunkCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const chunkSchema = new mongoose.Schema({
  docId: { type: mongoose.Schema.Types.ObjectId, ref: "KnowledgeDoc", index: true },
  title: String,
  access: { type: String, index: true },
  text: String,
  embedding: [Number],
});

module.exports = {
  KnowledgeDoc: mongoose.model("KnowledgeDoc", docSchema),
  KnowledgeChunk: mongoose.model("KnowledgeChunk", chunkSchema),
};