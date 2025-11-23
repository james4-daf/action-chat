import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { extractTitle } from "@/lib/action-detector";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { content, type, projectId, title, tags, metadata } = body;

    if (!content || !type) {
      return NextResponse.json(
        { error: "Content and type are required" },
        { status: 400 }
      );
    }

    // Get demo user
    const user = await prisma.user.findUnique({
      where: { email: "demo@example.com" },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Generate title if not provided
    const itemTitle = title || extractTitle(content, type);

    // Create the item
    const item = await prisma.item.create({
      data: {
        title: itemTitle,
        content,
        type,
        projectId: projectId || null,
        userId: user.id,
        tags: tags?.join(",") || "",
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
      include: {
        project: true,
      },
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error("Create item error:", error);
    return NextResponse.json(
      { error: "Failed to create item" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Get demo user
    const user = await prisma.user.findUnique({
      where: { email: "demo@example.com" },
    });

    if (!user) {
      return NextResponse.json({ items: [] });
    }

    const items = await prisma.item.findMany({
      where: { userId: user.id },
      include: {
        project: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Get items error:", error);
    return NextResponse.json(
      { error: "Failed to fetch items" },
      { status: 500 }
    );
  }
}
