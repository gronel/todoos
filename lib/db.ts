import { initializeDatabase } from "./data-source";
import { Todo } from "../entities/Todo";

export async function getTodoRepository() {
  const dataSource = await initializeDatabase();
  return dataSource.getRepository(Todo);
}
