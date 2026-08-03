"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";

import { createTodo } from "@/lib/actions";
import { getClientToday } from "@/lib/date";

type Todo = {
  id: string;
  text: string;
  done: boolean;
};

export function TodoList({ date, todos }: { date: string; todos: Todo[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    const text = String(formData.get("text") ?? "");
    if (!text.trim()) return;

    try {
      await createTodo(date, getClientToday(), text);
      setError(null);
      formRef.current?.reset();
    } catch {
      setError("No se pudo agregar el to-do. Intenta de nuevo.");
    }
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <form ref={formRef} action={handleSubmit} className="flex gap-2">
        <input
          type="text"
          name="text"
          placeholder="Agregar un to-do…"
          required
          className="flex-1 rounded-full border border-black/[.15] bg-white px-4 py-2.5 text-sm text-black outline-none placeholder:text-zinc-400 focus:border-black/[.3] dark:border-white/[.2] dark:bg-black dark:text-zinc-50 dark:placeholder:text-zinc-500"
        />
        <SubmitButton />
      </form>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}

      {todos.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          No hay to-dos para este día.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {todos.map((todo) => (
            <li
              key={todo.id}
              className="rounded-2xl bg-zinc-50 px-4 py-3 text-sm text-black dark:bg-zinc-900 dark:text-zinc-50"
            >
              {todo.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
    >
      Agregar
    </button>
  );
}
