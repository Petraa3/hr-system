// Taruh di folder server.
//   node reset_total.js          -> hanya menghitung, tidak mengubah apa pun
//   node reset_total.js --hapus  -> cadangkan, hapus semua, isi data dummy baru
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const Employee = require("./models/Employee");
const User = require("./models/User");
const Attendance = require("./models/Attendance");
const LeaveRequest = require("./models/LeaveRequest");
const JobRequest = require("./models/JobRequest");

const stamp = new Date().toISOString().replace(/[:.]/g, "-");

// Password acak 10 karakter tanpa huruf yang mirip (0/O, 1/l/I)
const CHARS = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
const randomPassword = () =>
  Array.from({ length: 10 }, () => CHARS[crypto.randomInt(CHARS.length)]).join("");

const baseUsername = (name) =>
  String(name || "").toLowerCase().replace(/[^a-z0-9\s]/g, "").trim().replace(/\s+/g, ".") ||
  "karyawan";

// ---------- Data dummy (silakan ubah) ----------
const STAFF = {
  Kitchen: [
    ["Andi Saputra", "Head Cook", 4200000],
    ["Sari Wulandari", "Cook", 3500000],
    ["Bayu Pratama", "Cook", 3400000],
    ["Nita Anggraini", "Pastry Cook", 3400000],
    ["Fajar Hidayat", "Cook Helper", 2900000],
    ["Lina Marlina", "Steward", 2800000],
  ],
  "Service/Floor": [
    ["Rizky Ramadhan", "Captain", 3600000],
    ["Dewi Lestari", "Cashier", 3100000],
    ["Yoga Permana", "Waiter", 2900000],
    ["Putri Ayu", "Waitress", 2900000],
    ["Hendra Wijaya", "Barista", 3200000],
    ["Maya Safitri", "Greeter", 2800000],
  ],
  "Facilities & Ambience": [
    ["Agus Setiawan", "Maintenance Technician", 3300000],
    ["Rina Kartika", "Housekeeping", 2800000],
    ["Dodi Kurnia", "Gardener", 2800000],
    ["Wahyu Nugroho", "Sound & Lighting Crew", 3100000],
    ["Siti Rahmawati", "Sanitation Staff", 2800000],
  ],
  "Inventory/Admin": [
    ["Ratna Sari", "Admin", 3300000],
    ["Eko Prasetyo", "Inventory Staff", 3200000],
    ["Mega Puspita", "Purchasing", 3400000],
    ["Ilham Maulana", "Warehouse Staff", 3000000],
  ],
};

// [urutan karyawan, jenis, mulai (hari dari sekarang), lama, status, alasan]
const LEAVES = [
  [1, "Cuti", 10, 3, "Pending", "Acara keluarga di luar kota"],
  [7, "Sakit", -3, 2, "Approved", "Demam, surat dokter menyusul"],
  [9, "Izin", 2, 1, "Pending", "Mengurus perpanjangan SIM"],
  [13, "Cuti", 20, 2, "Approved", "Menghadiri pernikahan saudara"],
  [18, "Izin", -6, 1, "Rejected", "Keperluan pribadi di hari ramai"],
];

// Tanggal YYYY-MM-DD (WIB), offset dalam hari dari hari ini
const dateFromToday = (offset) =>
  new Date(Date.now() + offset * 86400000).toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });

async function backup() {
  const dir = path.join(__dirname, `backup-${stamp}`);
  fs.mkdirSync(dir);
  for (const Model of [Employee, User, Attendance, LeaveRequest, JobRequest]) {
    const rows = await Model.collection.find().toArray();
    fs.writeFileSync(
      path.join(dir, `${Model.collection.name}.json`),
      mongoose.mongo.BSON.EJSON.stringify(rows, null, 2)
    );
  }
  return dir;
}

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Database:", mongoose.connection.name);

  console.log("Akan DIHAPUS:");
  console.log("  data karyawan  :", await Employee.countDocuments());
  console.log("  akun karyawan  :", await User.countDocuments({ role: "karyawan" }));
  console.log("  absensi        :", await Attendance.countDocuments());
  console.log("  cuti & izin    :", await LeaveRequest.countDocuments());
  console.log("  rekrutmen      :", await JobRequest.countDocuments());
  console.log("Akun TETAP     :", await User.countDocuments({ role: { $ne: "karyawan" } }));

  if (!process.argv.includes("--hapus")) {
    console.log("\nBelum ada yang diubah. Jalankan dengan --hapus untuk melanjutkan.");
    return;
  }

  console.log("\nCadangan disimpan di:", await backup());

  for (const Model of [Attendance, LeaveRequest, JobRequest, Employee]) {
    await Model.deleteMany({});
  }
  await User.deleteMany({ role: "karyawan" });
  await User.collection.updateMany({}, { $unset: { employeeId: "" } });

  // ---------- Karyawan & akun ----------
  const employees = [];
  const rows = [["Nama", "Bagian", "Posisi", "Username", "Password Awal"]];
  for (const [division, list] of Object.entries(STAFF)) {
    for (const [name, position, salary] of list) {
      const base = baseUsername(name);
      let username = base;
      for (let n = 1; await User.exists({ username }); n++) username = `${base}.${n}`;
      const password = randomPassword();
      const no = String(employees.length + 1).padStart(2, "0");

      const emp = await Employee.create({
        name,
        division,
        position,
        salary,
        status: "Active",
        email: `${username}@example.com`,
        phone: `0812000000${no}`,
        originAddress: "Alamat contoh (data dummy)",
        username,
      });
      await User.create({
        employeeId: emp._id,
        role: "karyawan",
        username,
        passwordHash: await bcrypt.hash(password, 10),
        displayName: name,
        division,
        position,
        mustChangePassword: true,
        passwordChangedCount: 0,
      });
      employees.push(emp);
      rows.push([name, division, position, username, password]);
    }
  }

  const person = (emp) => ({
    employeeId: emp._id,
    employeeName: emp.name,
    employeeEmail: emp.email,
    division: emp.division,
  });

  // ---------- Absensi 14 hari terakhir (tidak termasuk hari ini) ----------
  const attendance = [];
  for (let day = 1; day <= 14; day++) {
    employees.forEach((emp, i) => {
      if ((i + day) % 7 === 0) return; // libur bergilir
      const roll = crypto.randomInt(100);
      const status = roll < 85 ? "Hadir" : roll < 93 ? "Telat" : roll < 96 ? "Sakit" : roll < 98 ? "Izin" : "Alpha";
      const shift = i % 3 === 0 ? "Closing" : "Pagi";
      const hour = shift === "Pagi" ? 8 : 15;
      const minute = status === "Telat" ? 15 + crypto.randomInt(30) : crypto.randomInt(10);
      attendance.push({
        ...person(emp),
        date: dateFromToday(-day),
        status,
        shift,
        checkIn: ["Hadir", "Telat"].includes(status)
          ? `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
          : "",
        notes: "Data dummy",
      });
    });
  }
  await Attendance.insertMany(attendance);

  // ---------- Cuti & izin ----------
  await LeaveRequest.insertMany(
    LEAVES.map(([index, type, offset, days, status, reason]) => ({
      ...person(employees[index]),
      type,
      startDate: dateFromToday(offset),
      endDate: dateFromToday(offset + days - 1),
      durationDays: days,
      reason,
      status,
      ...(status !== "Pending" && { reviewedBy: "HR", reviewedAt: new Date() }),
    }))
  );

  // ---------- Rekrutmen ----------
  await JobRequest.insertMany([
    {
      division: "Kitchen",
      position: "Cook",
      headcountNeeded: 2,
      status: "Open",
      requestedBy: "Kepala Bagian Kitchen",
      notes: "Pesanan akhir pekan naik, waktu penyajian melewati 20 menit.",
    },
    {
      division: "Service/Floor",
      position: "Waiter",
      headcountNeeded: 2,
      status: "Approved",
      requestedBy: "Kepala Bagian Service/Floor",
      notes: "Area taman dibuka penuh dan reservasi acara bertambah.",
      candidates: [
        { name: "Kandidat Dummy A", stage: "Interview", offeredSalary: 3000000, notes: "Pernah kerja di kafe" },
        { name: "Kandidat Dummy B", stage: "Accepted", offeredSalary: 3100000, notes: "Siap masuk minggu depan" },
      ],
    },
    {
      division: "Facilities & Ambience",
      position: "Maintenance Technician",
      headcountNeeded: 1,
      status: "Approved",
      requestedBy: "Kepala Bagian Facilities",
      notes: "Perbaikan AC dan listrik menumpuk.",
      candidates: [{ name: "Kandidat Dummy C", stage: "Screening", offeredSalary: 3200000 }],
    },
  ]);

  const file = path.join(__dirname, `akun_karyawan-${stamp}.csv`);
  const csv = rows
    .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";"))
    .join("\r\n");
  fs.writeFileSync(file, "\uFEFF" + csv);

  console.log(`Dibuat: ${employees.length} karyawan, ${attendance.length} absensi, ${LEAVES.length} cuti, 3 rekrutmen`);
  console.log("Daftar akun baru:", file);
  console.log("Selesai.");
}

main()
  .catch((err) => {
    console.error("GAGAL:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());