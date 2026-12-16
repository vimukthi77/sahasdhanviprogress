"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Topbar } from "./Topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // The sign-in screen is shown on its own, without the app navigation
  if (pathname?.startsWith("/login")) {
    return <div className="min-h-screen text-ink antialiased">{children}</div>;
  }

  return (
    <div className="min-h-screen text-ink flex flex-col antialiased">
      <Topbar onRefresh={handleRefresh} />
      <main key={refreshKey} className="flex-1 w-full max-w-[1480px] mx-auto px-4 md:px-6 pt-4 pb-10">
        {children}
      </main>
    </div>
  );
}
