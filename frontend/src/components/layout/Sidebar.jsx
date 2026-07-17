import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  ReceiptText,
  Store,
  Shield,
  Settings,
  LogOut,
  Sparkles,
} from "lucide-react";

const items = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/products", label: "Products", icon: Package },
  { to: "/cart", label: "Cart", icon: ShoppingCart },
  { to: "/orders", label: "Orders", icon: ReceiptText },
  { to: "/vendor", label: "Vendor", icon: Store },
  { to: "/admin", label: "Admin", icon: Shield },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_role");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <aside className="hidden w-72 flex-col border-r border-slate-200 bg-[#07111f] text-slate-100 lg:flex">
      <div className="border-b border-white/10 px-6 py-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 via-orange-500 to-amber-300 text-slate-950 shadow-lg shadow-orange-500/20">
            <Sparkles size={22} />
          </div>

          <div>
            <div className="font-[family-name:var(--font-display)] text-[26px] font-bold leading-none tracking-[0.22em] text-white">
              SHOPLY
            </div>
            <div className="mt-1 text-[26px] font-semibold leading-none tracking-tight text-white">
              Marketplace
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-5">
        <div className="space-y-2">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-medium transition ${
                  isActive
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-300 hover:bg-white/8 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-[15px] font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}