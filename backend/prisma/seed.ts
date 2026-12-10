import bcrypt from "bcryptjs";
import { prisma } from "../src/db.js";

// Monday 00:00 of the current week
function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const daysSinceMonday = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - daysSinceMonday);
  d.setHours(0, 0, 0, 0);
  return d;
}

// A date `days` after `from`, at `hour`:00
function at(from: Date, days: number, hour: number): Date {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

async function main() {
  console.log("🌱 Seeding database...");

  // Clear old data. Order matters: delete things that point at users first.
  await prisma.timeOffRequest.deleteMany();
  await prisma.shift.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);

  const staffData = [
    { name: "Alex", role: "ADMIN" },
    { name: "Sam", role: "ADMIN" },
    { name: "Priya", role: "EMPLOYEE" },
    { name: "Jordan", role: "EMPLOYEE" },
    { name: "Taylor", role: "EMPLOYEE" },
    { name: "Chris", role: "EMPLOYEE" },
    { name: "Morgan", role: "EMPLOYEE" },
    { name: "Jamie", role: "EMPLOYEE" },
    { name: "Riley", role: "EMPLOYEE" },
    { name: "Casey", role: "EMPLOYEE" },
  ] as const;

  const staff = [];
  for (const person of staffData) {
    const user = await prisma.user.create({
      data: {
        name: person.name,
        email: `${person.name.toLowerCase()}@example.com`,
        passwordHash,
        role: person.role,
      },
    });
    staff.push(user);
  }

  // This week: an early (07-15) and a late (15-22) shift every day, rotating through staff
  const monday = startOfWeek(new Date());
  let shiftCount = 0;
  for (let day = 0; day < 7; day++) {
    const early = staff[(day * 2) % staff.length];
    const late = staff[(day * 2 + 1) % staff.length];

    await prisma.shift.create({
      data: { userId: early.id, start: at(monday, day, 7), end: at(monday, day, 15) },
    });
    await prisma.shift.create({
      data: {
        userId: late.id,
        start: at(monday, day, 15),
        end: at(monday, day, 22),
        notes: "Closing",
      },
    });
    shiftCount += 2;
  }

  // Time off next week: one approved, one still pending
  const priya = staff[2];
  const jordan = staff[3];
  const alex = staff[0];

  await prisma.timeOffRequest.create({
    data: {
      userId: priya.id,
      startDate: at(monday, 7, 0),
      endDate: at(monday, 8, 0),
      reason: "Family visit",
      status: "APPROVED",
      reviewedById: alex.id,
      reviewedAt: new Date(),
    },
  });
  await prisma.timeOffRequest.create({
    data: {
      userId: jordan.id,
      startDate: at(monday, 11, 0),
      endDate: at(monday, 11, 0),
      reason: "Appointment",
    },
  });

  console.log(`✅ Created ${staff.length} users, ${shiftCount} shifts, 2 time-off requests`);
  console.log("   Log in as alex@example.com (admin) or priya@example.com (employee)");
  console.log("   Password for everyone: password123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
