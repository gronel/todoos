import "reflect-metadata";
import { DataSource } from "typeorm";
import { Todo } from "../entities/Todo";
import { User } from "../entities/User";
import { List } from "../entities/List";
import { Settings } from "../entities/Settings";

let AppDataSource: DataSource | null = null;

function createDataSource() {
  if (!AppDataSource) {
    AppDataSource = new DataSource({
      type: "mysql",
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT || "3306"),
      username: process.env.DB_USERNAME || "root",
      password: process.env.DB_PASSWORD || "root",
      database: process.env.DB_NAME || "todos_db",
      synchronize: true, // Set to false in production
      logging: false,
      entities: [Todo, User, List, Settings],
      subscribers: [],
      migrations: [],
    });
  }
  return AppDataSource;
}

let isInitialized = false;

export async function initializeDatabase() {
  if (!isInitialized) {
    try {
      const dataSource = createDataSource();
      await dataSource.initialize();
      isInitialized = true;
      console.log("Data Source has been initialized!");
      return dataSource;
    } catch (error) {
      console.error("Error initializing database:", error);
      throw error;
    }
  }
  return createDataSource();
}
