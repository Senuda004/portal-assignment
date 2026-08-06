// Fixed sidebar navigation for the entire dashboard.
// Reads the current URL path to highlight the active menu item.
// Only Dashboard, Add Products, and Product List have real routes — others link to '#' (out of scope).

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation"; // Hook that gives the current URL path
import {
  LayoutDashboard,
  PlusCircle,
  List,
  ShoppingCart,
  Users,
  Ticket,
  Grid2X2,
  CreditCard,
  Star,
  Image,
  MessageSquare,
  UserCircle,
  Settings,
  LogOut,
  ExternalLink,
  Store,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/lib/api/auth";

// Navigation items are defined as data arrays so they can be rendered in a loop
const mainMenuItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Order Management", href: "#", icon: ShoppingCart },
  { label: "Customers", href: "#", icon: Users },
  { label: "Coupon Code", href: "#", icon: Ticket },
  { label: "Categories", href: "#", icon: Grid2X2 },
  { label: "Transaction", href: "#", icon: CreditCard },
  { label: "Brand", href: "#", icon: Star },
];

const productMenuItems = [
  { label: "Add Products", href: "/products/add", icon: PlusCircle },
  { label: "Product Media", href: "#", icon: Image },
  { label: "Product List", href: "/products", icon: List },
  { label: "Product Reviews", href: "#", icon: MessageSquare },
];

const adminMenuItems = [
  { label: "Admin role", href: "#", icon: UserCircle },
  { label: "Control Authority", href: "#", icon: Settings },
];

// Renders a single nav link with active state styling
function NavItem({
  item,
  isActive,
}: {
  item: { label: string; href: string; icon: React.ElementType };
  isActive: boolean;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-2 px-4 py-[9px] rounded-md text-[15px] transition-all duration-150 w-full",
        isActive
          ? "bg-[#4ea674] text-white font-bold"
          : "text-[#6a717f] hover:bg-gray-50 font-normal"
      )}
    >
      <Icon className="w-[22px] h-[22px] shrink-0" />
      <span className="leading-[22px]">{item.label}</span>
    </Link>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <p className="text-[15px] text-[#6a717f] px-6 py-1 leading-6">{label}</p>
  );
}

export default function Sidebar() {
  const pathname = usePathname();

  // Determines which nav item to highlight based on the current URL
  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    if (href === "/products") return pathname === "/products";
    // The edit page is treated as part of the "Add Products" section
    if (href === "/products/add") return pathname === "/products/add" || pathname.startsWith("/products/edit");
    return false;
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-[260px] bg-white shadow-[0px_3px_4px_0px_rgba(0,0,0,0.12)] z-40 flex flex-col overflow-y-auto">
      {/* Logo */}
      <div className="px-5 py-5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1">
          <span className="font-bold text-[#023337] text-lg tracking-tight">DEALP</span>
          <Store className="w-5 h-5 text-[#4ea674]" />
          <span className="font-bold text-[#023337] text-lg tracking-tight">RT</span>
        </div>
      </div>

      {/* Main Menu */}
      <SectionLabel label="Main menu" />
      <nav className="flex flex-col gap-2 px-[14px] mt-2">
        {mainMenuItems.map((item) => (
          <NavItem key={item.href + item.label} item={item} isActive={isActive(item.href)} />
        ))}
      </nav>

      {/* Product Menu */}
      <SectionLabel label="Product" />
      <nav className="flex flex-col gap-2 px-[14px] mt-2">
        {productMenuItems.map((item) => (
          <NavItem key={item.href + item.label} item={item} isActive={isActive(item.href)} />
        ))}
      </nav>

      {/* Admin Menu */}
      <SectionLabel label="Admin" />
      <nav className="flex flex-col gap-2 px-[14px] mt-2">
        {adminMenuItems.map((item) => (
          <NavItem key={item.href + item.label} item={item} isActive={isActive(item.href)} />
        ))}
      </nav>

      {/* Spacer — pushes the user footer to the bottom */}
      <div className="flex-1" />

      {/* User footer */}
      <div className="px-2 py-4 flex flex-col gap-3 shrink-0">
        <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-white">
          <div className="flex items-center gap-3">
            {/* Avatar initials */}
            <div className="w-10 h-10 rounded-full bg-[#4ea674] flex items-center justify-center text-white font-bold text-sm shrink-0">
              DA
            </div>
            <div>
              <p className="text-[14px] font-semibold text-[#1f2937] leading-4">Dealport</p>
              <p className="text-[12px] text-[#737373] leading-4 truncate max-w-[100px]">
                admin@dealport.com
              </p>
            </div>
          </div>
          {/* Clicking logout removes the JWT cookie and redirects to /login */}
          <button
            onClick={logout}
            className="text-[#6a717f] hover:text-red-500 transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 px-4 py-3 rounded-md border border-gray-200 shadow-sm mx-2">
          <div className="w-6 h-6 bg-[#e9f9e6] rounded flex items-center justify-center">
            <Store className="w-3.5 h-3.5 text-[#4ea674]" />
          </div>
          <span className="text-[15px] text-[#023337] font-medium flex-1">Your Shop</span>
          <ExternalLink className="w-4 h-4 text-[#6a717f]" />
        </div>
      </div>
    </aside>
  );
}
