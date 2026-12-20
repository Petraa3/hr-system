// const path = require("path");
// require("dotenv").config({ path: path.join(__dirname, ".env") });
// const mongoose = require("mongoose");
// const bcrypt = require("bcryptjs");
// const { connectDB } = require("./config/db");
// const User = require("./models/User");


// async function seed() {
//   await connectDB();

//   for (const u of INITIAL_USERS) {
//     const passwordHash = await bcrypt.hash(u.pass, 10);
//     await User.updateOne(
//       { username: u.username },
//       {
//         $setOnInsert: {
//           username: u.username,
//           passwordHash,
//           displayName: u.displayName,
//           role: u.role,
//           division: u.division,
//           position: u.position,
//           employeeId: null,
//           mustChangePassword: false,
//           passwordChangedCount: 0,
//         },
//       },
//       { upsert: true }
//     );
//   }

//   console.log("Selesai seed akun awal.");
//   await mongoose.connection.close();
// }

// seed().catch((err) => {
//   console.error(err);
//   process.exit(1);
// });


const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { connectDB } = require("./config/db");
const User = require("./models/User");
const Employee = require("./models/Employee");
const Attendance = require("./models/Attendance");
const LeaveRequest = require("./models/LeaveRequest");
const JobRequest = require("./models/JobRequest");

const INITIAL_USERS = [
  {
    username: "hr_chandari",
    email: "hr@chandariheaven.id",
    pass: "hr123456",
    displayName: "HR Chandari",
    role: "hr",
    division: "HR",
    position: "HR Manager",
  },
  {
    username: "manajemen_chandari",
    email: "manajemen@chandariheaven.id",
    pass: "mgmt123456",
    displayName: "Manajemen Chandari",
    role: "manajemen",
    division: "Management",
    position: "General Manager",
  },
  {
    username: "kabag_kitchen",
    email: "kabag.kitchen@chandariheaven.id",
    pass: "kitchen123456",
    displayName: "Kepala Bagian Kitchen",
    role: "kepala_bagian",
    division: "Kitchen",
    position: "Head Chef / Kabag",
  },
  {
    username: "kabag_service",
    email: "kabag.service@chandariheaven.id",
    pass: "service123456",
    displayName: "Kepala Bagian Service/Floor",
    role: "kepala_bagian",
    division: "Service/Floor",
    position: "Floor Manager / Kabag",
  },
  {
    username: "kabag_facilities",
    email: "kabag.facilities@chandariheaven.id",
    pass: "facilities123456",
    displayName: "Kepala Bagian Facilities & Ambience",
    role: "kepala_bagian",
    division: "Facilities & Ambience",
    position: "Facilities Lead / Kabag",
  },
  {
    username: "kabag_inventory",
    email: "kabag.inventory@chandariheaven.id",
    pass: "inventory123456",
    displayName: "Kepala Bagian Inventory/Admin",
    role: "kepala_bagian",
    division: "Inventory/Admin",
    position: "Inventory Lead / Kabag",
  },
];

const SEED_EMPLOYEES = [
  // Kitchen (6)
  { name: "Bima Saputra", email: "bima.kitchen@chandariheaven.id", division: "Kitchen", position: "Sous Chef", salary: 5800000, status: "Active" },
  { name: "Raka Pratama", email: "raka.kitchen@chandariheaven.id", division: "Kitchen", position: "Chef de Partie", salary: 4600000, status: "Active" },
  { name: "Nadia Kusuma", email: "nadia.kitchen@chandariheaven.id", division: "Kitchen", position: "Pastry Chef", salary: 4500000, status: "Active" },
  { name: "Bagas Wijaya", email: "bagas.kitchen@chandariheaven.id", division: "Kitchen", position: "Commis I", salary: 3400000, status: "Active" },
  { name: "Taufik Hidayat", email: "taufik.kitchen@chandariheaven.id", division: "Kitchen", position: "Commis II", salary: 3100000, status: "Active" },
  { name: "Fajar Ramadhan", email: "fajar.kitchen@chandariheaven.id", division: "Kitchen", position: "Steward", salary: 2850000, status: "Inactive" },

  // Service/Floor (6)
  { name: "Salsa Maharani", email: "salsa.service@chandariheaven.id", division: "Service/Floor", position: "Floor Captain", salary: 4400000, status: "Active" },
  { name: "Dimas Anggara", email: "dimas.service@chandariheaven.id", division: "Service/Floor", position: "Head Barista", salary: 4200000, status: "Active" },
  { name: "Ayu Lestari", email: "ayu.service@chandariheaven.id", division: "Service/Floor", position: "Hostess", salary: 3300000, status: "Active" },
  { name: "Kevin Santoso", email: "kevin.service@chandariheaven.id", division: "Service/Floor", position: "Waiter", salary: 3000000, status: "Active" },
  { name: "Clarissa Putri", email: "clarissa.service@chandariheaven.id", division: "Service/Floor", position: "Waitress", salary: 3000000, status: "Active" },
  { name: "Yoga Permana", email: "yoga.service@chandariheaven.id", division: "Service/Floor", position: "Barista", salary: 3200000, status: "Active" },

  // Facilities & Ambience (6)
  { name: "Hendra Gunawan", email: "hendra.facilities@chandariheaven.id", division: "Facilities & Ambience", position: "Maintenance Technician", salary: 4100000, status: "Active" },
  { name: "Wawan Setiawan", email: "wawan.facilities@chandariheaven.id", division: "Facilities & Ambience", position: "HVAC & Electrical", salary: 4300000, status: "Active" },
  { name: "Agus Salim", email: "agus.facilities@chandariheaven.id", division: "Facilities & Ambience", position: "Gardener / Landscape", salary: 2950000, status: "Active" },
  { name: "Rina Marlina", email: "rina.facilities@chandariheaven.id", division: "Facilities & Ambience", position: "Housekeeping", salary: 2900000, status: "Active" },
  { name: "Doni Kurniawan", email: "doni.facilities@chandariheaven.id", division: "Facilities & Ambience", position: "Sound & Lighting Crew", salary: 3500000, status: "Active" },
  { name: "Joko Susilo", email: "joko.facilities@chandariheaven.id", division: "Facilities & Ambience", position: "Sanitation Staff", salary: 2800000, status: "Inactive" },

  // Inventory/Admin (6)
  { name: "Melati Sari", email: "melati.inventory@chandariheaven.id", division: "Inventory/Admin", position: "Storekeeper", salary: 3900000, status: "Active" },
  { name: "Putri Handayani", email: "putri.inventory@chandariheaven.id", division: "Inventory/Admin", position: "Purchasing Staff", salary: 4100000, status: "Active" },
  { name: "Galih Prakoso", email: "galih.inventory@chandariheaven.id", division: "Inventory/Admin", position: "Receiving Clerk", salary: 3300000, status: "Active" },
  { name: "Intan Permata", email: "intan.inventory@chandariheaven.id", division: "Inventory/Admin", position: "Admin Outlet", salary: 3600000, status: "Active" },
  { name: "Tari Wulandari", email: "tari.inventory@chandariheaven.id", division: "Inventory/Admin", position: "Kasir Senior", salary: 3500000, status: "Active" },
  { name: "Rizky Aditya", email: "rizky.inventory@chandariheaven.id", division: "Inventory/Admin", position: "Stock Auditor", salary: 3700000, status: "Active" },
];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

async function seed() {
  await connectDB();

  // 1. Akun inti (HR, Manajemen, 4 Kabag)
  for (const u of INITIAL_USERS) {
    const passwordHash = await bcrypt.hash(u.pass, 10);
    await User.updateOne(
      { username: u.username },
      {
        $setOnInsert: {
          username: u.username,
          email: u.email,
          passwordHash,
          displayName: u.displayName,
          role: u.role,
          division: u.division,
          position: u.position,
          employeeId: null,
          mustChangePassword: false,
          passwordChangedCount: 0,
        },
      },
      { upsert: true }
    );
  }

  // 2. Karyawan + akun login karyawan (password awal: karyawan123456)
  const defaultEmpPassHash = await bcrypt.hash("karyawan123456", 10);
  const employeeDocs = [];

  for (const emp of SEED_EMPLOYEES) {
    const doc = await Employee.findOneAndUpdate(
      { email: emp.email },
      { $setOnInsert: emp },
      { upsert: true, new: true }
    );
    employeeDocs.push(doc);

    const localPart = emp.email.split("@")[0].replace(/[^a-z0-9]/g, "_");
    await User.updateOne(
      { email: emp.email },
      {
        $setOnInsert: {
          username: localPart,
          email: emp.email,
          passwordHash: defaultEmpPassHash,
          displayName: emp.name,
          role: "karyawan",
          division: emp.division,
          position: emp.position,
          employeeId: doc._id,
          mustChangePassword: true,
          passwordChangedCount: 0,
        },
      },
      { upsert: true }
    );
  }

  // 3. Seed absensi hari ini jika masih kosong
  const today = todayIso();
  const attCount = await Attendance.countDocuments();
  if (attCount === 0) {
    const activeEmps = employeeDocs.filter((e) => e.status === "Active");
    const sampleAtt = activeEmps.slice(0, 12).map((emp, idx) => ({
      employeeId: emp._id,
      employeeName: emp.name,
      employeeEmail: emp.email,
      division: emp.division,
      date: today,
      shift: idx % 3 === 0 ? "Pagi" : idx % 3 === 1 ? "Split" : "Closing",
      status: idx === 4 ? "Telat" : "Hadir",
      method: idx % 2 === 0 ? "location" : "face",
      location:
        idx % 2 === 0
          ? {
              lat: -4.968,
              lng: 105.207,
              accuracy: 12,
              label: "Chandari Heaven Outlet",
            }
          : { lat: null, lng: null, accuracy: null, label: "" },
      checkIn: idx === 4 ? "08:22" : "07:55",
      notes: idx % 2 === 0 ? "Seed GPS" : "Seed Face",
    }));
    await Attendance.insertMany(sampleAtt);
  }

  // 4. Seed cuti/izin jika masih kosong
  const leaveCount = await LeaveRequest.countDocuments();
  if (leaveCount === 0) {
    await LeaveRequest.insertMany([
      {
        employeeName: "Bagas Wijaya",
        employeeEmail: "bagas.kitchen@chandariheaven.id",
        division: "Kitchen",
        type: "Cuti",
        startDate: today,
        endDate: today,
        durationDays: 1,
        reason: "Keperluan keluarga mendesak",
        status: "Pending",
      },
      {
        employeeName: "Clarissa Putri",
        employeeEmail: "clarissa.service@chandariheaven.id",
        division: "Service/Floor",
        type: "Izin",
        startDate: today,
        endDate: today,
        durationDays: 1,
        reason: "Urusan dokumen administrasi",
        status: "Pending",
      },
      {
        employeeName: "Rina Marlina",
        employeeEmail: "rina.facilities@chandariheaven.id",
        division: "Facilities & Ambience",
        type: "Sakit",
        startDate: today,
        endDate: today,
        durationDays: 1,
        reason: "Demam & istirahat dokter",
        status: "Approved",
        reviewedBy: "HR Chandari",
        reviewedAt: new Date(),
      },
      {
        employeeName: "Galih Prakoso",
        employeeEmail: "galih.inventory@chandariheaven.id",
        division: "Inventory/Admin",
        type: "Cuti",
        startDate: today,
        endDate: today,
        durationDays: 2,
        reason: "Pulang kampung",
        status: "Pending",
      },
    ]);
  }

  // 5. Seed rekrutmen jika masih kosong
  const jobCount = await JobRequest.countDocuments();
  if (jobCount === 0) {
    await JobRequest.insertMany([
      {
        division: "Kitchen",
        position: "Grill Cook",
        headcountNeeded: 2,
        shiftType: "Closing",
        notes: "Lonjakan pesanan dinner & weekend",
        requestedBy: "Kepala Bagian Kitchen",
        status: "Open",
      },
      {
        division: "Service/Floor",
        position: "Waiter / Waitress",
        headcountNeeded: 2,
        shiftType: "Split",
        notes: "Tambahan coverage area outdoor",
        requestedBy: "Kepala Bagian Service/Floor",
        status: "Interview",
      },
      {
        division: "Facilities & Ambience",
        position: "Technician Helper",
        headcountNeeded: 1,
        shiftType: "Pagi",
        notes: "Preventive maintenance AC & genset",
        requestedBy: "Kepala Bagian Facilities & Ambience",
        status: "Open",
      },
      {
        division: "Inventory/Admin",
        position: "Accounting / Receiving Staff",
        headcountNeeded: 1,
        shiftType: "Flexible",
        notes: "Rekonsiliasi stok harian gudang",
        requestedBy: "Kepala Bagian Inventory/Admin",
        status: "Open",
      },
    ]);
  }

  console.log(
    `Seed selesai: ${employeeDocs.length} karyawan, akun inti & karyawan siap.`
  );
  await mongoose.connection.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});