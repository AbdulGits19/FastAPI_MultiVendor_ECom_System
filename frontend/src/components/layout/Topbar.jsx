// src/components/layout/Topbar.jsx
import { Bell, Search } from "lucide-react";

export default function Topbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4 px-4 py-4 lg:px-8">
        <div>
          <div className="text-sm font-semibold text-slate-950">Shoply</div>
          <div className="text-xs text-slate-500">Multi-vendor commerce workspace</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-500 md:flex">
            <Search size={16} />
            Search
          </div>
          <button className="grid h-11 w-11 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm" aria-label="Notifications">
            <Bell size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}