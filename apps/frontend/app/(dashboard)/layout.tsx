// Shared layout for all dashboard pages (/, /dashboard, /products/*).
// Renders the sidebar and top bar, then slots in the page content via {children}.
// The pt-[100px] in main gives clearance below the fixed 96px top bar.

import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Sidebar />
      {/* pl-[260px] matches the sidebar width so content isn't hidden behind it */}
      <div className="pl-[260px]">
        <TopBar title="Dashboard" />
        <main className="pt-[100px] p-6 min-h-screen">{children}</main>
      </div>
    </div>
  );
}
