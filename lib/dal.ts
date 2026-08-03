import "server-only";

import { and, asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { todos } from "@/lib/db/schema";

export async function getTodosForDate(userId: string, date: string) {
  return db
    .select()
    .from(todos)
    .where(and(eq(todos.userId, userId), eq(todos.date, date)))
    .orderBy(asc(todos.position));
}
