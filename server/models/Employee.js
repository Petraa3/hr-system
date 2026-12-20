const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    division: { type: String, required: true, trim: true },
    position: { type: String, required: true, trim: true },
    salary: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    // Biodata karyawan (bisa dilengkapi karyawan & diedit HR)
    email: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true },
    originAddress: { type: String, default: "", trim: true },
    birthDate: { type: String, default: "" },
    emergencyContact: { type: String, default: "", trim: true },

    // Akun login portal karyawan
    username: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: { type: String, select: false },
    mustChangePassword: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Employee", employeeSchema);