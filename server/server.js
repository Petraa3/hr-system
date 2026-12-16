const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { connectDB } = require("./config/db");
const Employee = require("./models/Employee");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok", database: "hr_system" });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
});


// ----- jumlah karyawan -----
app.get("/api/employees/summary", async (req, res) => {
  const totalEmployees = await Employee.countDocuments();
  const activeEmployees = await Employee.countDocuments({ status: "Active" });

  res.json({
    totalEmployees,
    activeEmployees,
  });
});

// ----- ambil semua data karyawan -----
app.get("/api/employees", async (req, res) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ----- tambah data karyawan -----
app.post("/api/employees", async (req, res) => {
  try {
    const { name, division, position, salary, status } = req.body;
    const newEmployee = await Employee.create({
      name,
      division,
      position,
      salary: Number(salary) || 0,
      status: status || "Active",
    });
    res.status(201).json(newEmployee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ----- edit data karyawan -----
app.patch("/api/employees/:id", async (req, res) => {
  try {
    const { name, division, position, salary, status } = req.body;
    const updated = await Employee.findByIdAndUpdate(
      req.params.id,
      {
        name,
        division,
        position,
        salary: Number(salary) || 0,
        status,
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Karyawan tidak ditemukan" });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ----- hapus data karyawan -----
app.delete("/api/employees/:id", async (req, res) => {
  try {
    const deleted = await Employee.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Karyawan tidak ditemukan" });
    }
    res.json({ message: "Karyawan berhasil dihapus", id: deleted._id });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});