"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { getClientToday } from "@/lib/date";

import { LoadingIndicator } from "./loading-indicator";

export function DateBootstrap() {
  const router = useRouter();

  useEffect(() => {
    router.replace(`/?date=${getClientToday()}`);
  }, [router]);

  return (
    <div className="flex flex-1 items-center justify-center bg-white dark:bg-black">
      <LoadingIndicator />
    </div>
  );
}
