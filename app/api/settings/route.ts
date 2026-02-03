import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { initializeDatabase } from "@/lib/data-source";
import { Settings } from "@/entities/Settings";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dataSource = await initializeDatabase();
    const settingsRepository = dataSource.getRepository(Settings);
    const userRepository = dataSource.getRepository("User");

    const user = await userRepository.findOne({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let settings = await settingsRepository.findOne({
      where: { userId: user.id },
    });

    // Create default settings if none exist
    if (!settings) {
      settings = settingsRepository.create({
        userId: user.id,
        theme: "light",
        backgroundImage: "https://images.unsplash.com/photo-1499002238440-d264edd596ec?w=1920&q=80",
      });
      await settingsRepository.save(settings);
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { theme, backgroundImage } = body;

    const dataSource = await initializeDatabase();
    const settingsRepository = dataSource.getRepository(Settings);
    const userRepository = dataSource.getRepository("User");

    const user = await userRepository.findOne({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let settings = await settingsRepository.findOne({
      where: { userId: user.id },
    });

    if (!settings) {
      settings = settingsRepository.create({
        userId: user.id,
        theme: theme || "light",
        backgroundImage: backgroundImage || "https://images.unsplash.com/photo-1499002238440-d264edd596ec?w=1920&q=80",
      });
    } else {
      if (theme !== undefined) settings.theme = theme;
      if (backgroundImage !== undefined) settings.backgroundImage = backgroundImage;
    }

    await settingsRepository.save(settings);

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
