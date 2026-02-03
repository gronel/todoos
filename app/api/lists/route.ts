import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { initializeDatabase } from "@/lib/data-source";
import { List } from "@/entities/List";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dataSource = await initializeDatabase();
    const listRepository = dataSource.getRepository(List);
    const userRepository = dataSource.getRepository("User");

    const user = await userRepository.findOne({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const lists = await listRepository.find({
      where: { userId: user.id },
      order: { createdAt: "ASC" },
    });

    return NextResponse.json(lists);
  } catch (error) {
    console.error("Error fetching lists:", error);
    return NextResponse.json(
      { error: "Failed to fetch lists" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, icon } = body;

    if (!name) {
      return NextResponse.json(
        { error: "List name is required" },
        { status: 400 }
      );
    }

    const dataSource = await initializeDatabase();
    const listRepository = dataSource.getRepository(List);
    const userRepository = dataSource.getRepository("User");

    const user = await userRepository.findOne({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const list = listRepository.create({
      name,
      icon: icon || "📁",
      userId: user.id,
      isDefault: false,
    });

    await listRepository.save(list);

    return NextResponse.json(list, { status: 201 });
  } catch (error) {
    console.error("Error creating list:", error);
    return NextResponse.json(
      { error: "Failed to create list" },
      { status: 500 }
    );
  }
}
