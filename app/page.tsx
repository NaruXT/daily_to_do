import { Suspense } from "react";

import { auth, signOut } from "@/auth";
import { getTodosForDate } from "@/lib/dal";
import { isValidDateString } from "@/lib/date";

import { DateBootstrap } from "./date-bootstrap";
import { LoadingIndicator } from "./loading-indicator";
import { SignInScreen } from "./sign-in-screen";

type PageProps = {
  searchParams: Promise<{ date?: string }>;
};

export default async function Page({ searchParams }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) {
    return <SignInScreen />;
  }

  const { date } = await searchParams;
  if (!date || !isValidDateString(date)) {
    return <DateBootstrap />;
  }

  return (
    <div className="flex flex-1 flex-col bg-white dark:bg-black">
      <header className="flex items-center justify-between border-b border-black/[.06] px-6 py-4 dark:border-white/[.08]">
        <span className="text-sm font-medium tabular-nums text-black dark:text-zinc-50">
          {date}
        </span>
        <form
          action={async () => {
            "use server";
            await signOut();
          }}
        >
          <button
            type="submit"
            className="rounded-full border border-black/[.15] px-4 py-1.5 text-xs font-medium text-black transition-colors hover:bg-black/[.04] dark:border-white/[.2] dark:text-white dark:hover:bg-white/[.08]"
          >
            Cerrar sesión
          </button>
        </form>
      </header>
      <main className="flex flex-1 flex-col items-center px-6 py-16">
        <Suspense fallback={<LoadingIndicator />}>
          <TodoListSection userId={session.user.id} date={date} />
        </Suspense>
      </main>
    </div>
  );
}

async function TodoListSection({
  userId,
  date,
}: {
  userId: string;
  date: string;
}) {
  const todos = await getTodosForDate(userId, date);

  if (todos.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        No hay to-dos para este día.
      </p>
    );
  }

  return (
    <ul className="flex w-full max-w-md flex-col gap-2">
      {todos.map((todo) => (
        <li
          key={todo.id}
          className="rounded-2xl bg-zinc-50 px-4 py-3 text-sm text-black dark:bg-zinc-900 dark:text-zinc-50"
        >
          {todo.text}
        </li>
      ))}
    </ul>
  );
}
