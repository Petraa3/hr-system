const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { connectDB } = require("./config/db");

const Employee = require("./models/Employee");
const LeaveRequest = require("./models/LeaveRequest");
const JobRequest = require("./models/JobRequest");

const authRoutes = require("./routes/auth");
const employeesRoutes = require("./routes/employees");
const leavesRoutes = require("./routes/leaves");
const recruitmentRoutes = require("./routes/recruitment");
const attendanceRoutes = require("./routes/attendance");
const reportsRoutes = require("./routes/reports");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok", database: "hr_system" });
});

// Routes utama (tanpa duplikasi)
app.use("/api/auth", authRoutes);
app.use("/api/employees", employeesRoutes);
app.use("/api/leaves", leavesRoutes);
app.use("/api/recruitment", recruitmentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/reports", reportsRoutes);

// Ringkasan dashboard HR
app.get("/api/dashboard/summary", async (req, res) => {
  try {
    const divisions = [
      "Kitchen",
      "Service/Floor",
      "Facilities & Ambience",
      "Inventory/Admin",
    ];

    const [
      totalEmployees,
      activeEmployees,
      salaryAgg,
      divisionAgg,
      pendingLeave,
      openRecruitment,
    ] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: "Active" }),
      Employee.aggregate([
        { $match: { status: "Active" } },
        { $group: { _id: null, totalSalary: { $sum: "$salary" } } },
      ]),
      Employee.aggregate([
        {
          $group: {
            _id: "$division",
            count: { $sum: 1 },
            activeCount: {
              $sum: { $cond: [{ $eq: ["$status", "Active"] }, 1, 0] },
            },
            salarySum: {
              $sum: { $cond: [{ $eq: ["$status", "Active"] }, "$salary", 0] },
            },
          },
        },
      ]),
      LeaveRequest.countDocuments({ status: "Pending" }),
      JobRequest.countDocuments({ status: { $in: ["Open", "Approved", "Interview"] } }),
    ]);

    const divisionMap = new Map(divisionAgg.map((d) => [d._id, d]));
    const byDivision = divisions.map((name) => {
      const row = divisionMap.get(name);
      return {
        division: name,
        count: row?.count || 0,
        activeCount: row?.activeCount || 0,
        salarySum: row?.salarySum || 0,
      };
    });

    res.json({
      totalEmployees,
      activeEmployees,
      inactiveEmployees: Math.max(0, totalEmployees - activeEmployees),
      monthlySalaryTotal: salaryAgg[0]?.totalSalary || 0,
      byDivision,
      counts: {
        pendingLeave,
        openRecruitment,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Gagal memuat ringkasan." });
  }
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server berjalan di http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Gagal terhubung ke database:", err.message);
    process.exit(1);
  });