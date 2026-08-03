import "server-only";

import { and, asc, count, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { todos } from "@/lib/db/schema";

export async function getTodosForDate(userId: string, date: string) {
  return db
    .select()
    .from(todos)
    .where(and(eq(todos.userId, userId), eq(todos.date, date)))
    .orderBy(asc(todos.position));
}

export async function createTodoForUser(params: {
  userId: string;
  date: string;
  text: string;
}) {
  const [{ value: nextPosition }] = await db
    .select({ value: count() })
    .from(todos)
    .where(
      and(eq(todos.userId, params.userId), eq(todos.date, params.date))
    );

  const [todo] = await db
    .insert(todos)
    .values({
      userId: params.userId,
      date: params.date,
      text: params.text,
      position: nextPosition,
    })
    .returning();

  return todo;
}

export async function getTodoById(id: string) {
  const [todo] = await db.select().from(todos).where(eq(todos.id, id));
  return todo;
}

export async function setTodoDone(id: string, done: boolean) {
  const [todo] = await db
    .update(todos)
    .set({ done })
    .where(eq(todos.id, id))
    .returning();
  return todo;
}
