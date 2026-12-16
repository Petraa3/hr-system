// const dotenv = require("dotenv");
// const mongoose = require("mongoose");
// const { connectDB } = require("./config/db");
// const Employee = require("./models/Employee");

// dotenv.config();

// const initialEmployees = [
//   {
//     name: "Budi Santoso",
//     division: "Engineering",
//     position: "Backend Developer",
//     salary: 8000000,
//     status: "Active",
//   },
//   {
//     name: "Siti Rahma",
//     division: "Finance",
//     position: "Staff Accounting",
//     salary: 6800000,
//     status: "Active",
//   },
// ];

// async function runSeed() {
//   await connectDB();
//   await Employee.insertMany(initialEmployees);
//   console.log("Data berhasil dimasukkan");
//   await mongoose.connection.close();
// }

// runSeed();