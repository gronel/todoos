import { NextRequest, NextResponse } from "next/server";
import { getTodoRepository } from "@/lib/db";
import { auth } from "@/auth";

// GET /api/todos - Get all todos (with optional list filter)
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const list = searchParams.get("list");
    const important = searchParams.get("important");
    
    const todoRepository = await getTodoRepository();
    const where: any = { userId: session.user.id };
    
    if (list) {
      where.list = list;
    }
    if (important === "true") {
      where.important = true;
    }
    
    const todos = await todoRepository.find({
      where,
      order: { createdAt: "DESC" },
    });
    return NextResponse.json(todos);
  } catch (error) {
    console.error("Error fetching todos:", error);
    return NextResponse.json(
      { error: "Failed to fetch todos" },
      { status: 500 }
    );
  }
}

// POST /api/todos - Create a new todo
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, completed, list, important } = body;

    if (!title) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const todoRepository = await getTodoRepository();
    const todo = todoRepository.create({
      title,
      description,
      completed: completed || false,
      list: list || "My Day",
      important: important || false,
      userId: session.user.id,
    });

    await todoRepository.save(todo);
    return NextResponse.json(todo, { status: 201 });
  } catch (error) {
    console.error("Error creating todo:", error);
    return NextResponse.json(
      { error: "Failed to create todo" },
      { status: 500 }
    );
  }
}
