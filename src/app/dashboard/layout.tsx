import { UserButton } from "@clerk/nextjs";
import { Sidebar } from "@/components/layout/sidebar";
import { getCurrentUser } from "@/server/auth";

// Guards the whole /dashboard subtree: getCurrentUser() redirects to sign-in
// when there is no session (our resource-based auth check). It also syncs the
// Clerk user into our database on first visit.
export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await getCurrentUser();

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
