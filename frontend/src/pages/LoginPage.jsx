import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import {
  ArrowRight,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  Layers3,
  CheckCircle2,
} from "lucide-react";

function AuthIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      <div className="absolute left-8 top-10 h-24 w-24 rounded-full bg-white/20 blur-2xl" />
      <div className="absolute right-10 top-24 h-20 w-20 rounded-full bg-orange-300/25 blur-2xl" />

      <div className="relative rounded-[2rem] border border-white/15 bg-white/10 p-6 backdrop-blur-sm shadow-[0_30px_80px_rgba(2,6,23,0.24)]">
        <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 text-white/90">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">SHOPLY</p>
            <p className="mt-1 text-sm font-medium">Account access</p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <Layers3 size={18} />
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[1.5rem] bg-white p-4 shadow-lg">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                <LockKeyhole size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Protected sign in</p>
                <p className="text-xs text-slate-500">Single secure entry point</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="h-11 rounded-xl bg-slate-100" />
              <div className="h-11 rounded-xl bg-slate-100" />
              <div className="h-11 rounded-xl bg-orange-500" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-[1.5rem] bg-[#1f3b8f] p-4 text-white shadow-lg">
              <p className="text-sm font-semibold">Orders and products</p>
              <p className="mt-2 text-xs leading-5 text-white/75">
                A clean account area for customers, vendors, and internal users.
              </p>
            </div>

            <div className="rounded-[1.5rem] bg-white/90 p-4 text-slate-900 shadow-lg">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2 className="text-emerald-500" size={16} />
                Verified access
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Built to keep sign in simple, fast, and professional.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const data = await api.post("/auth/login", { email, password });
      const token = data.token || data.access_token;
      const role =
        data.role ||
        data.user?.role ||
        data.user_role ||
        data.account_type ||
        "customer";

      if (token) {
        localStorage.setItem("token", token);
      }

      localStorage.setItem("user_role", role);
      localStorage.setItem("role", role);

      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f8fc]">
      <div className="grid min-h-screen lg:grid-cols-2">
        <section className="relative hidden overflow-hidden bg-[radial-gradient(circle_at_top_left,#ffb86b_0%,#f97316_18%,#182b73_56%,#0f172a_100%)] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-center xl:px-16">
          <div className="relative z-10 mx-auto w-full max-w-[560px]">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/90 backdrop-blur">
              <Sparkles size={16} /> Trusted access for every workspace
            </div>

            <h1 className="mt-6 text-5xl font-semibold leading-tight tracking-tight">
              Welcome back to Shoply
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-white/78">
              Sign in to continue with orders, inventory, and account activity in one focused place.
            </p>

            <div className="mt-10">
              <AuthIllustration />
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-white/12 bg-white/8 p-5 backdrop-blur-sm">
                <ShieldCheck className="text-orange-200" size={20} />
                <p className="mt-4 text-sm font-semibold">Reliable sign-in flow</p>
                <p className="mt-2 text-sm leading-6 text-white/72">
                  A clear entry screen designed to get users into the platform without distraction.
                </p>
              </div>

              <div className="rounded-[1.5rem] border border-white/12 bg-white/8 p-5 backdrop-blur-sm">
                <Layers3 className="text-orange-200" size={20} />
                <p className="mt-4 text-sm font-semibold">One access point, multiple roles</p>
                <p className="mt-2 text-sm leading-6 text-white/72">
                  The same account page supports customer, vendor, and internal platform use.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-10 md:px-10">
          <div className="w-full max-w-[420px] rounded-[2rem] border border-slate-200 bg-white p-8 shadow-[0_30px_80px_rgba(15,23,42,0.10)] md:p-10">
            <div className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[0.28em] text-slate-950">
              SHOPLY
            </div>

            <h2 className="mt-8 text-[2rem] font-semibold tracking-tight text-slate-950">
              Sign in
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Use your account details to continue.
            </p>

            <form className="mt-8 space-y-5" onSubmit={submit}>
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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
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
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                </div>
              </label>

              {error && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {error}
                </p>
              )}

              <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600">
                Sign in <ArrowRight size={17} />
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-500">
              Don&apos;t have an account?{" "}
              <Link to="/register" className="font-semibold text-orange-500">
                Create one
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}