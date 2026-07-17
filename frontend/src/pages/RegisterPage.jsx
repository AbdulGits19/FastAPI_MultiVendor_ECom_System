import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import {
  ArrowRight,
  Mail,
  LockKeyhole,
  User,
  Store,
  Sparkles,
  ShoppingBag,
  ShieldCheck,
  LayoutPanelTop,
  CheckCircle2,
} from "lucide-react";

function RegisterIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      <div className="absolute left-12 top-8 h-28 w-28 rounded-full bg-white/12 blur-2xl" />
      <div className="absolute right-8 top-24 h-24 w-24 rounded-full bg-orange-300/20 blur-2xl" />

      <div className="relative rounded-[2rem] border border-white/15 bg-white/10 p-6 backdrop-blur-sm shadow-[0_30px_80px_rgba(2,6,23,0.24)]">
        <div className="grid gap-4 sm:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[1.5rem] bg-white p-5 text-slate-900 shadow-lg">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                <ShoppingBag size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold">Account setup</p>
                <p className="text-xs text-slate-500">Simple and role based</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="h-11 rounded-xl bg-slate-100" />
              <div className="h-11 rounded-xl bg-slate-100" />
              <div className="h-11 rounded-xl bg-slate-100" />
              <div className="h-11 rounded-xl bg-orange-500" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-[1.5rem] bg-white/92 p-4 text-slate-900 shadow-lg">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2 className="text-emerald-500" size={16} />
                Role based entry
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Customer, vendor, and admin access can begin from the same page.
              </p>
            </div>

            <div className="rounded-[1.5rem] bg-[#1f3b8f] p-4 text-white shadow-lg">
              <p className="text-sm font-semibold">Designed for clarity</p>
              <p className="mt-2 text-xs leading-5 text-white/75">
                Create an account without noise, unnecessary copy, or oversized panels.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
  });
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await api.post("/auth/register", form);
      setMessage("Account created successfully.");
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f8fc]">
      <div className="grid min-h-screen lg:grid-cols-2">
        <section className="flex items-center justify-center px-6 py-10 md:px-10">
          <div className="w-full max-w-[420px] rounded-[2rem] border border-slate-200 bg-white p-8 shadow-[0_30px_80px_rgba(15,23,42,0.10)] md:p-10">
            <div className="text-sm font-semibold tracking-[0.35em] text-slate-900">SHOPLY</div>

            <h2 className="mt-8 text-[2rem] font-semibold tracking-tight text-slate-950">
              Create account
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Set up your account to start shopping or selling.
            </p>

            <form className="mt-8 space-y-5" onSubmit={submit}>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Full name
                </span>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-slate-950 outline-none transition focus:border-orange-400 focus:bg-white"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    autoComplete="name"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Email address
                </span>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-slate-950 outline-none transition focus:border-orange-400 focus:bg-white"
                    type="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    autoComplete="email"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </span>
                <div className="relative">
                  <LockKeyhole
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-slate-950 outline-none transition focus:border-orange-400 focus:bg-white"
                    type="password"
                    placeholder="Create a password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    autoComplete="new-password"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Account type
                </span>
                <div className="relative">
                  <Store
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />
                  <select
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-slate-950 outline-none transition focus:border-orange-400 focus:bg-white"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="customer">Customer account</option>
                    <option value="vendor">Vendor account</option>
                    <option value="admin">Admin account</option>
                  </select>
                </div>
              </label>

              <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600">
                Create account <ArrowRight size={17} />
              </button>
            </form>

            {message && (
              <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                {message}
              </p>
            )}

            <p className="mt-6 text-sm text-slate-500">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-orange-500">
                Sign in
              </Link>
            </p>
          </div>
        </section>

        <section className="relative hidden overflow-hidden bg-[radial-gradient(circle_at_top_left,#ffb86b_0%,#f97316_18%,#182b73_56%,#0f172a_100%)] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-center xl:px-16">
          <div className="relative z-10 mx-auto w-full max-w-[560px]">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/90 backdrop-blur">
              <Sparkles size={16} /> Thoughtful account setup
            </div>

            <h1 className="mt-6 text-5xl font-semibold leading-tight tracking-tight">
              Start with the workspace that fits you
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-white/78">
              Create your account once and move into the right experience for buying, selling, or platform operations.
            </p>

            <div className="mt-10">
              <RegisterIllustration />
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-white/12 bg-white/8 p-5 backdrop-blur-sm">
                <LayoutPanelTop className="text-orange-200" size={20} />
                <p className="mt-4 text-sm font-semibold">Professional from the first step</p>
                <p className="mt-2 text-sm leading-6 text-white/72">
                  The registration flow is structured to feel simple, polished, and ready for real use.
                </p>
              </div>

              <div className="rounded-[1.5rem] border border-white/12 bg-white/8 p-5 backdrop-blur-sm">
                <ShieldCheck className="text-orange-200" size={20} />
                <p className="mt-4 text-sm font-semibold">Built for every account type</p>
                <p className="mt-2 text-sm leading-6 text-white/72">
                  Customers, vendors, and admins can begin from one page without a confusing setup path.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}