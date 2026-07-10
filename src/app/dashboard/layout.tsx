import { UserButton } from "@clerk/nextjs";
import { Sidebar } from "@/components/layout/sidebar";

// Access control lives in middleware.ts (this whole subtree is protected), so
// the layout only handles chrome: sidebar, header, and the content slot.
export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex h-svh">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center justify-end border-b px-6">
          <UserButton />
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
