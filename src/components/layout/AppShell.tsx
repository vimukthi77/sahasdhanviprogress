"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex flex-col antialiased">
      <Sidebar />
      <div className="pl-72 flex-1 flex flex-col min-w-0">
        <Topbar onRefresh={handleRefresh} />
        <main key={refreshKey} className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
