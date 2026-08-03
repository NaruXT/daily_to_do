"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { createTodoForUser } from "@/lib/dal";
import { assertMutable } from "@/lib/mutability";

export async function createTodo(
  date: string,
  clientToday: string,
  text: string
) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("Todo text must not be blank");
  }

  assertMutable(date, clientToday);

  await createTodoForUser({ userId: session.user.id, date, text: trimmed });

  revalidatePath("/");
}
