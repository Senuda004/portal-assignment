"use client";

import { usePathname } from "next/navigation";
import { Search, Bell, Settings } from "lucide-react";

interface TopBarProps {
  title?: string; // Optional — if not provided, automatically derived from current URL
}

export default function TopBar({ title }: TopBarProps) {
  const pathname = usePathname();

  // Determine title dynamically if not explicitly provided
  const getTitle = () => {
    if (title) return title;
    if (pathname.startsWith("/products/add")) return "Add Product";
    if (pathname.startsWith("/products/edit")) return "Edit Product";
    if (pathname.startsWith("/products")) return "Products";
    return "Dashboard";
  };
  const displayTitle = getTitle();

  return (
    // Fixed position — stays at top while the page content scrolls underneath
    // left-[260px] offsets it to the right of the sidebar
    <header className="fixed top-0 left-[260px] right-0 h-[96px] bg-white z-30 flex items-center px-8 justify-between shadow-none border-b border-gray-100">
      <h1 className="text-[22px] font-bold text-[#023337] tracking-[0.11px]">
        {displayTitle}
      </h1>

      <div className="flex items-center gap-8">
        {/* Global search bar — UI only, no search logic implemented */}
        <div className="flex items-center gap-2 bg-[#f9fafb] rounded-[30px] px-4 py-2 w-[407px]">
          <input
            type="text"
            placeholder="Search data, users, or reports"
            className="bg-transparent text-[16px] text-black/60 placeholder:text-black/60 outline-none flex-1 tracking-[0.08px]"
          />
          <Search className="w-5 h-5 text-gray-400 shrink-0" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-5">
          <Bell className="w-6 h-6 text-gray-600 cursor-pointer hover:text-[#4ea674] transition-colors" />

          {/* Theme toggle — UI only, no dark mode functionality */}
          <div className="bg-[#eaf8e7] flex items-center p-1 rounded-full w-14">
            <div className="bg-white rounded-full p-1.5 shadow-sm">
              <Settings className="w-3 h-3 text-gray-600" />
            </div>
          </div>

          {/* User avatar — shows initials, no dropdown implemented */}
          <div className="w-10 h-10 rounded-full bg-[#4ea674] flex items-center justify-center text-white font-bold text-sm cursor-pointer">
            DA
          </div>
        </div>
      </div>
    </header>
  );
}
