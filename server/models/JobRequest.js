const mongoose = require("mongoose");

const DIVISIONS = [
  "Kitchen",
  "Service/Floor",
  "Facilities & Ambience",
  "Inventory/Admin",
  "HR",
  "Management",
];

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, default: "", trim: true },
    offeredSalary: { type: Number, default: 0, min: 0 },
    notes: { type: String, default: "", trim: true },
    stage: {
      type: String,
      enum: ["Screening", "Interview", "Negotiation", "Accepted", "Rejected"],
      default: "Screening",
    },
    hiredEmployeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      default: null,
    },
  },
  { timestamps: true }
);

const jobRequestSchema = new mongoose.Schema(
  {
    division: {
      type: String,
      enum: DIVISIONS,
      required: true,
    },
    position: {
      type: String,
      required: true,
      trim: true,
    },
    headcountNeeded: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    hiredCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    requestedBy: {
      type: String,
      default: "Kepala Bagian",
      trim: true,
    },
    status: {
      type: String,
      enum: ["Open", "Approved", "Fulfilled"],
      default: "Open",
    },
    candidates: {
      type: [candidateSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.JobRequest || mongoose.model("JobRequest", jobRequestSchema);