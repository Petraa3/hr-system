const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    division: { type: String, required: true, trim: true },
    position: { type: String, required: true, trim: true },
    salary: { type: Number, required: true, min: 0 },
    status: {type: String, enum: ["Active", "On Leave", "Inactive"],default: "Active",},
  },
  { timestamps: true }
);

module.exports = mongoose.model("Employee", employeeSchema);