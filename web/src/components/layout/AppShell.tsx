import { ReactNode } from "react";
import { MobileNav } from "./MobileNav";
import { Sidebar } from "./Sidebar";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="min-h-screen lg:pl-72">
        <div className="px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-6">
          {children}
        </div>
      </main>

      <MobileNav />
    </div>
  );
}