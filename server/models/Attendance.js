const mongoose = require("mongoose");

const DIVISIONS = [
  "Kitchen",
  "Service/Floor",
  "Facilities & Ambience",
  "Inventory/Admin",
];

const ATTENDANCE_STATUSES = ["Hadir", "Telat", "Izin", "Sakit", "Alpha"];

const attendanceSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      default: null,
    },
    employeeName: { type: String, required: true, trim: true },
    employeeEmail: { type: String, default: "", trim: true, lowercase: true },
    division: { type: String, enum: DIVISIONS, required: true },
    date: { type: String, required: true, trim: true }, // YYYY-MM-DD
    status: { type: String, enum: ATTENDANCE_STATUSES, default: "Hadir" },
    checkIn: { type: String, default: "", trim: true }, // HH:mm
    shift: { type: String, default: "" },
    location: { lat: Number, lng: Number, accuracy: Number },
    selfie: { type: String, default: "" }, // foto JPEG (base64)
    notes: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

attendanceSchema.index({ date: 1, division: 1 });
attendanceSchema.index({ employeeEmail: 1, date: 1 });

module.exports =
  mongoose.models.Attendance || mongoose.model("Attendance", attendanceSchema);
module.exports.DIVISIONS = DIVISIONS;
module.exports.ATTENDANCE_STATUSES = ATTENDANCE_STATUSES;