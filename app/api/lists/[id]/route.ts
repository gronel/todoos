import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { initializeDatabase } from "@/lib/data-source";
import { List } from "@/entities/List";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, icon } = body;

    const dataSource = await initializeDatabase();
    const listRepository = dataSource.getRepository(List);
    const userRepository = dataSource.getRepository("User");

    const user = await userRepository.findOne({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const list = await listRepository.findOne({
      where: { id: params.id, userId: user.id },
    });

    if (!list) {
      return NextResponse.json({ error: "List not found" }, { status: 404 });
    }

    if (name) list.name = name;
    if (icon) list.icon = icon;

    await listRepository.save(list);

    return NextResponse.json(list);
  } catch (error) {
    console.error("Error updating list:", error);
    return NextResponse.json(
      { error: "Failed to update list" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const list = await listRepository.findOne({
      where: { id: params.id, userId: user.id },
    });

    if (!list) {
      return NextResponse.json({ error: "List not found" }, { status: 404 });
    }

    if (list.isDefault) {
      return NextResponse.json(
        { error: "Cannot delete default lists" },
        { status: 400 }
      );
    }

    await listRepository.remove(list);

    return NextResponse.json({ message: "List deleted successfully" });
  } catch (error) {
    console.error("Error deleting list:", error);
    return NextResponse.json(
      { error: "Failed to delete list" },
      { status: 500 }
    );
  }
}
