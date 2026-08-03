"use client";

import { useState } from "react";

import { toggleDone } from "@/lib/actions";
import { getClientToday } from "@/lib/date";

export type Todo = {
  id: string;
  text: string;
  done: boolean;
};

export function TodoRow({ todo }: { todo: Todo }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle() {
    setPending(true);
    setError(null);
    try {
      await toggleDone(todo.id, getClientToday());
    } catch {
      setError("No se pudo actualizar el to-do. Intenta de nuevo.");
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="flex items-center gap-3 rounded-2xl bg-zinc-50 px-4 py-3 text-sm text-black dark:bg-zinc-900 dark:text-zinc-50">
      <input
        type="checkbox"
        checked={todo.done}
        disabled={pending}
        onChange={handleToggle}
        className="h-4 w-4 shrink-0 rounded border-black/[.3] dark:border-white/[.3]"
        aria-label={`Marcar "${todo.text}" como ${
          todo.done ? "no hecho" : "hecho"
        }`}
      />
      <span
        className={
          todo.done
            ? "flex-1 text-zinc-400 line-through dark:text-zinc-500"
            : "flex-1"
        }
      >
        {todo.text}
      </span>
      {error && (
        <p className="text-xs text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </li>
  );
}
