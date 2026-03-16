"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type AppShellProps = {
  children: ReactNode;
  operatorName: string;
  onOperatorNameChange: (value: string) => void;
  toolbar?: ReactNode;
};

const navItems = [
  { href: "/anomalies", label: "Table" },
  { href: "/kanban", label: "Board" }
];

export function AppShell({ children, operatorName, onOperatorNameChange, toolbar }: AppShellProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-line bg-panel/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-6 px-8 py-5">
          <div className="flex items-center gap-8">
            <div>
              <div className="subtle-label">Fulfillment Ops</div>
              <h1 className="mt-1 text-[20px] font-semibold tracking-[-0.03em]">Anomaly Command Center</h1>
            </div>
            <nav className="flex items-center gap-2 rounded-full border border-line bg-stone-50 p-1">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-full px-4 py-2 text-[12px] font-medium transition-colors",
                      active ? "bg-panel text-ink shadow-sm" : "text-stone-500 hover:text-ink"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            {toolbar}
            <label className="surface flex items-center gap-3 px-3 py-2">
              <span className="subtle-label whitespace-nowrap">Working as</span>
              <input
                value={mounted ? operatorName : ""}
                onChange={(event) => onOperatorNameChange(event.target.value)}
                className="w-32 border-0 bg-transparent text-[12px] font-medium text-ink placeholder:text-stone-400"
                placeholder="Ops Desk"
              />
            </label>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1680px] px-8 py-6">{children}</main>
    </div>
  );
}
