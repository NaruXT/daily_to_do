import { signIn } from "@/auth";

export function SignInScreen() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-white px-6 dark:bg-black">
      <div className="flex w-full max-w-xs flex-col items-center gap-10 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Daily To-Do
        </h1>
        <div className="flex w-full flex-col gap-3">
          <form
            action={async () => {
              "use server";
              await signIn("google");
            }}
          >
            <button
              type="submit"
              className="w-full rounded-full bg-black px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
            >
              Continuar con Google
            </button>
          </form>
          <form
            action={async () => {
              "use server";
              await signIn("github");
            }}
          >
            <button
              type="submit"
              className="w-full rounded-full border border-black/[.15] px-5 py-3 text-sm font-medium text-black transition-colors hover:bg-black/[.04] dark:border-white/[.2] dark:text-white dark:hover:bg-white/[.08]"
            >
              Continuar con GitHub
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
