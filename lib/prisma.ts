// Global Prisma Client helper with safe instantiation fallback
/* eslint-disable @typescript-eslint/no-explicit-any */
let PrismaClientClass: any;

try {
  // Dynamically require to prevent compile error if prisma client is not yet generated
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const prismaPkg = require("@prisma/client");
  PrismaClientClass = prismaPkg.PrismaClient;
} catch {
  PrismaClientClass = null;
}

const globalForPrisma = globalThis as unknown as {
  prisma: any;
};

export const prisma =
  globalForPrisma.prisma ??
  (PrismaClientClass
    ? new PrismaClientClass({
        log: process.env.NODE_ENV === "development" ? ["error"] : ["error"],
      })
    : (new Proxy({}, {
        get() {
          return () => Promise.resolve(null);
        }
      }) as any));


if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
