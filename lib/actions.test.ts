import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, createTodoForUserMock, revalidatePathMock } = vi.hoisted(
  () => ({
    authMock: vi.fn(),
    createTodoForUserMock: vi.fn(),
    revalidatePathMock: vi.fn(),
  })
);

vi.mock("@/auth", () => ({ auth: authMock }));
vi.mock("@/lib/dal", () => ({ createTodoForUser: createTodoForUserMock }));
vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));

import { createTodo } from "@/lib/actions";

function todayString(offsetDays = 0): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

describe("createTodo", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects when there is no session", async () => {
    authMock.mockResolvedValue(null);

    await expect(
      createTodo(todayString(), todayString(), "buy milk")
    ).rejects.toThrow();
    expect(createTodoForUserMock).not.toHaveBeenCalled();
  });

  it("derives ownership from the session, not from the caller", async () => {
    authMock.mockResolvedValue({ user: { id: "user-1" } });
    createTodoForUserMock.mockResolvedValue({ id: "todo-1" });

    await createTodo(todayString(), todayString(), "buy milk");

    expect(createTodoForUserMock).toHaveBeenCalledWith({
      userId: "user-1",
      date: todayString(),
      text: "buy milk",
    });
  });

  it("rejects a todo dated against a day that is not the client's today", async () => {
    authMock.mockResolvedValue({ user: { id: "user-1" } });

    await expect(
      createTodo(todayString(-1), todayString(), "buy milk")
    ).rejects.toThrow();
    expect(createTodoForUserMock).not.toHaveBeenCalled();
  });

  it("rejects an implausible clientToday offset", async () => {
    authMock.mockResolvedValue({ user: { id: "user-1" } });

    await expect(
      createTodo(todayString(3), todayString(3), "buy milk")
    ).rejects.toThrow();
    expect(createTodoForUserMock).not.toHaveBeenCalled();
  });

  it("rejects blank text without touching the database", async () => {
    authMock.mockResolvedValue({ user: { id: "user-1" } });

    await expect(
      createTodo(todayString(), todayString(), "   ")
    ).rejects.toThrow();
    expect(createTodoForUserMock).not.toHaveBeenCalled();
  });

  it("trims text before persisting", async () => {
    authMock.mockResolvedValue({ user: { id: "user-1" } });
    createTodoForUserMock.mockResolvedValue({ id: "todo-1" });

    await createTodo(todayString(), todayString(), "  buy milk  ");

    expect(createTodoForUserMock).toHaveBeenCalledWith(
      expect.objectContaining({ text: "buy milk" })
    );
  });

  it("revalidates the todo page after a successful create", async () => {
    authMock.mockResolvedValue({ user: { id: "user-1" } });
    createTodoForUserMock.mockResolvedValue({ id: "todo-1" });

    await createTodo(todayString(), todayString(), "buy milk");

    expect(revalidatePathMock).toHaveBeenCalledWith("/");
  });
});
