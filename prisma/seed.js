import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

async function superAdmin() {
  const hashedPassword = await bcrypt.hash("AdminPassword123", 10);

  const admin = await prisma.user.upsert({
    where: {
      email: "admin@cms.com",
    },

    // Update existing Super Admin
    update: {
      role: "SUPER_ADMIN",
      isVerified: true,
      isActive: true,
      password: hashedPassword,
    },

    // Create Super Admin if it doesn't exist
    create: {
      name: "Super Admin",
      email: "admin@cms.com",
      password: hashedPassword,
      role: "SUPER_ADMIN",
      permissions: [],
      isVerified: true,
      isActive: true,
    },
  });

  console.log("Super Admin created successfully");

  console.log({
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    isVerified: admin.isVerified,
    isActive: admin.isActive,
  });
}

superAdmin()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
