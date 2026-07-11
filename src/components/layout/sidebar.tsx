import { NavLinks } from "@/components/layout/nav-links";

// Desktop sidebar. Hidden below md, where the mobile drawer takes over.
export function Sidebar() {
  return (
    <aside className="hidden h-full w-60 flex-col border-r bg-sidebar text-sidebar-foreground md:flex">
      <div className="flex h-14 items-center px-6 text-lg font-semibold">Finance</div>
      <NavLinks />
    </aside>
  );
}
