// Shared layout for all /products/* pages — applies the sidebar and top bar.
// Separate from the dashboard layout so the TopBar title says "Products".

import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Sidebar />
      <div className="pl-[260px]">
        <TopBar title="Products" />
        <main className="pt-[96px] p-6">{children}</main>
      </div>
    </div>
  );
}
