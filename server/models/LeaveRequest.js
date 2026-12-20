const mongoose = require("mongoose");

const leaveRequestSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      default: null,
    },
    employeeEmail: { type: String, required: true, lowercase: true, trim: true },
    durationDays: { type: Number, required: true, min: 1 },
    employeeName: { type: String, required: true, trim: true },
    division: {
      type: String,
      enum: [
        "Kitchen",
        "Service/Floor",
        "Facilities & Ambience",
        "Inventory/Admin",
      ],
      required: true,
    },
    type: {
      type: String,
      enum: ["Cuti", "Sakit", "Izin"],
      default: "Cuti",
    },
    startDate: { type: String, required: true }, // YYYY-MM-DD
    endDate: { type: String, required: true },   // YYYY-MM-DD
    reason: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    reviewedBy: { type: String, default: "" },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.LeaveRequest ||
  mongoose.model("LeaveRequest", leaveRequestSchema);