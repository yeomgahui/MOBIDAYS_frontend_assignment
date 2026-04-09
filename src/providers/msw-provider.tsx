"use client";

import { useEffect, useState, type ReactNode } from "react";

interface MswProviderProps {
  children: ReactNode;
}

function shouldEnableMsw(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_ENABLE_MSW !== "false"
  );
}

export function MswProvider({ children }: MswProviderProps) {
  const [ready, setReady] = useState(!shouldEnableMsw());

  useEffect(() => {
    if (!shouldEnableMsw()) {
      return;
    }

    let cancelled = false;

    void (async () => {
      const { worker } = await import("@/mocks/browser");
      await worker.start({
        onUnhandledRequest: "bypass",
      });
      if (!cancelled) {
        setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-neutral-500">
        Mock API 준비 중…
      </div>
    );
  }

  return children;
}
