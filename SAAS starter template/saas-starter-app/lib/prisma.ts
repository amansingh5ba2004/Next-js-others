import { PrismaClient } from "@/app/generated/prisma";

const prismaClientSinglton = () => {
    return new PrismaClient()
}

type prismaClientSinglton = ReturnType<typeof prismaClientSinglton>;

const globalForPrisma = globalThis as unknown as {prisma : PrismaClient| undefined} ;

const prisma = globalForPrisma.prisma ?? prismaClientSinglton();
export default prisma;

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
}  