import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  authMock,
  createTodoForUserMock,
  getTodoByIdMock,
  setTodoDoneMock,
  revalidatePathMock,
} = vi.hoisted(() => ({
  authMock: vi.fn(),
  createTodoForUserMock: vi.fn(),
  getTodoByIdMock: vi.fn(),
  setTodoDoneMock: vi.fn(),
  revalidatePathMock: vi.fn(),
}));

vi.mock("@/auth", () => ({ auth: authMock }));
vi.mock("@/lib/dal", () => ({
  createTodoForUser: createTodoForUserMock,
  getTodoById: getTodoByIdMock,
  setTodoDone: setTodoDoneMock,
}));
vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));

import { createTodo, toggleDone } from "@/lib/actions";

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

describe("toggleDone", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects when there is no session", async () => {
    authMock.mockResolvedValue(null);

    await expect(toggleDone("todo-1", todayString())).rejects.toThrow();
    expect(getTodoByIdMock).not.toHaveBeenCalled();
    expect(setTodoDoneMock).not.toHaveBeenCalled();
  });

  it("rejects when the todo belongs to a different user", async () => {
    authMock.mockResolvedValue({ user: { id: "user-1" } });
    getTodoByIdMock.mockResolvedValue({
      id: "todo-1",
      userId: "someone-else",
      date: todayString(),
      done: false,
    });

    await expect(toggleDone("todo-1", todayString())).rejects.toThrow();
    expect(setTodoDoneMock).not.toHaveBeenCalled();
  });

  it("rejects when the todo does not exist", async () => {
    authMock.mockResolvedValue({ user: { id: "user-1" } });
    getTodoByIdMock.mockResolvedValue(undefined);

    await expect(toggleDone("missing", todayString())).rejects.toThrow();
    expect(setTodoDoneMock).not.toHaveBeenCalled();
  });

  it("rejects toggling a todo dated against a day that is not the client's today", async () => {
    authMock.mockResolvedValue({ user: { id: "user-1" } });
    getTodoByIdMock.mockResolvedValue({
      id: "todo-1",
      userId: "user-1",
      date: todayString(-1),
      done: false,
    });

    await expect(toggleDone("todo-1", todayString())).rejects.toThrow();
    expect(setTodoDoneMock).not.toHaveBeenCalled();
  });

  it("rejects an implausible clientToday offset", async () => {
    authMock.mockResolvedValue({ user: { id: "user-1" } });
    getTodoByIdMock.mockResolvedValue({
      id: "todo-1",
      userId: "user-1",
      date: todayString(3),
      done: false,
    });

    await expect(
      toggleDone("todo-1", todayString(3))
    ).rejects.toThrow();
    expect(setTodoDoneMock).not.toHaveBeenCalled();
  });

  it("marks an undone todo as done and revalidates", async () => {
    authMock.mockResolvedValue({ user: { id: "user-1" } });
    getTodoByIdMock.mockResolvedValue({
      id: "todo-1",
      userId: "user-1",
      date: todayString(),
      done: false,
    });
    setTodoDoneMock.mockResolvedValue({ id: "todo-1", done: true });

    await toggleDone("todo-1", todayString());

    expect(setTodoDoneMock).toHaveBeenCalledWith("todo-1", true);
    expect(revalidatePathMock).toHaveBeenCalledWith("/");
  });

  it("marks a done todo as undone", async () => {
    authMock.mockResolvedValue({ user: { id: "user-1" } });
    getTodoByIdMock.mockResolvedValue({
      id: "todo-1",
      userId: "user-1",
      date: todayString(),
      done: true,
    });
    setTodoDoneMock.mockResolvedValue({ id: "todo-1", done: false });

    await toggleDone("todo-1", todayString());

    expect(setTodoDoneMock).toHaveBeenCalledWith("todo-1", false);
  });
});
