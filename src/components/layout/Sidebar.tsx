import { NavLink } from "react-router-dom";
import { Boxes, LayoutDashboard, Package, ShoppingBag, Tags } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/products", label: "Products", icon: Package },
  { to: "/inventory", label: "Inventory", icon: Boxes },
  { to: "/orders", label: "Orders", icon: ShoppingBag },
  { to: "/categories", label: "Categories", icon: Tags },
];

export const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => (
  <div className="flex h-full flex-col bg-card">
    <div className="flex h-16 items-center gap-2 border-b px-5">
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary font-serif text-lg text-primary-foreground">
        a
      </span>
      <div className="leading-tight">
        <p className="font-semibold">ama beauty</p>
        <p className="text-xs text-muted-foreground">Store admin</p>
      </div>
    </div>

    <nav className="flex-1 space-y-1 p-3">
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )
          }
        >
          <Icon className="h-4 w-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  </div>
);
