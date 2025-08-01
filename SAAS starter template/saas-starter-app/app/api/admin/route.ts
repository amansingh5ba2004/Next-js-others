import { NextRequest , NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";


async function isAdmin(userId: string) {
    const user = await clerkClient.users.getUser(userId);
    return user.publicMetadata.role === 'admin';
}

export async function GET(req: NextRequest) {
    const { userId } = auth();

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isAdminUser = await isAdmin(userId);

    if (!isAdminUser) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const users = await prisma.user.findMany({
        select: {
            id: true,
            email: true,
            publicMetadata: true,
        },
    });

    return NextResponse.json(users);
}