// require("dotenv").config();
// const mongoose = require("mongoose");
// const { connectDB } = require("./config/db");
// const Employee = require("./models/Employee");
// const User = require("./models/User");
// const Attendance = require("./models/Attendance");
// const LeaveRequest = require("./models/LeaveRequest");
// const JobRequest = require("./models/JobRequest");

// async function main() {
//   await connectDB();
//   console.log("DB:", mongoose.connection.name);
//   console.log("Employee collection:", Employee.collection.name);

//   const [empCount, userCount, attCount, leaveCount, jobCount] =
//     await Promise.all([
//       Employee.countDocuments(),
//       User.countDocuments(),
//       Attendance.countDocuments(),
//       LeaveRequest.countDocuments(),
//       JobRequest.countDocuments(),
//     ]);

//   console.log({
//     employees: empCount,
//     users: userCount,
//     attendance: attCount,
//     leaveRequests: leaveCount,
//     jobRequests: jobCount,
//   });

//   const sample = await Employee.find().limit(3).lean();
//   console.log("Sample employees:", sample);

//   await mongoose.connection.close();
// }

// main().catch((err) => {
//   console.error(err);
//   process.exit(1);
// });