import { isValidDateString } from "@/lib/date";

// Kept out of lib/dal.ts (which the breadboard's A4/N46 logically groups this
// with) because dal.ts imports "server-only", and that marker throws when
// loaded outside a "react-server" resolve condition — including under
// Vitest — which would make this guard untestable in isolation.
const MIN_OFFSET_MINUTES = -12 * 60;
const MAX_OFFSET_MINUTES = 14 * 60;

export class MutabilityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MutabilityError";
  }
}

function dateStringFromInstant(ms: number): string {
  const instant = new Date(ms);
  const year = instant.getUTCFullYear();
  const month = String(instant.getUTCMonth() + 1).padStart(2, "0");
  const day = String(instant.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function assertPlausibleClientToday(clientToday: string, now: Date): void {
  if (!isValidDateString(clientToday)) {
    throw new MutabilityError(
      `clientToday is not a valid date: "${clientToday}"`
    );
  }

  const earliest = dateStringFromInstant(
    now.getTime() + MIN_OFFSET_MINUTES * 60_000
  );
  const latest = dateStringFromInstant(
    now.getTime() + MAX_OFFSET_MINUTES * 60_000
  );

  if (clientToday < earliest || clientToday > latest) {
    throw new MutabilityError(
      `clientToday "${clientToday}" is outside the plausible timezone-offset range (${earliest}..${latest})`
    );
  }
}

/**
 * Guards a mutation against a todo's date. `clientToday` must be supplied
 * explicitly by the caller (A4.1) — it is never inferred on the server.
 */
export function assertMutable(
  todoDate: string,
  clientToday: string,
  now: Date = new Date()
): void {
  assertPlausibleClientToday(clientToday, now);

  if (todoDate !== clientToday) {
    throw new MutabilityError(
      `"${todoDate}" is not mutable; today is "${clientToday}"`
    );
  }
}
