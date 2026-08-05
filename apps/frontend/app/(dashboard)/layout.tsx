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
      <div className="pl-[260px]">
        <TopBar title="Dashboard" />
        <main className="pt-[100px] p-6 min-h-screen">{children}</main>
      </div>
    </div>
  );
}
