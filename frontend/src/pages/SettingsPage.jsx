import { useState } from "react";
import {
  Bell,
  KeyRound,
  MoonStar,
  Save,
  Shield,
  UserCircle2,
} from "lucide-react";

function SectionCard({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
      <div className="flex items-start gap-4">
        <div className="rounded-2xl bg-slate-50 p-3 text-slate-700 ring-1 ring-slate-200">
          <Icon size={18} />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
      </div>

      <div className="mt-6">{children}</div>
    </section>
  );
}

function Input({ label, type = "text", defaultValue = "", placeholder = "" }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      <input
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-slate-400"
      />
    </label>
  );
}

function Toggle({ label, hint, enabled, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 px-4 py-3">
      <div>
        <p className="text-sm font-medium text-slate-900">{label}</p>
        <p className="mt-1 text-sm text-slate-500">{hint}</p>
      </div>
      <button
        type="button"
        onClick={onChange}
        className={`relative h-7 w-12 rounded-full transition ${
          enabled ? "bg-slate-950" : "bg-slate-200"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
            enabled ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [orderAlerts, setOrderAlerts] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);

  return (
    <section className="space-y-6">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/60">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
          Settings
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
          Manage your profile, workspace preferences, alerts, and account security from one place.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <SectionCard
          icon={UserCircle2}
          title="Profile"
          description="Update your basic account details."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Full name" defaultValue="Abdul Basith" />
            <Input label="Email address" type="email" defaultValue="abdul@stackly.com" />
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Input label="Phone number" placeholder="+91 98765 43210" />
            <Input label="Role" defaultValue="Admin" />
          </div>
        </SectionCard>

        <SectionCard
          icon={MoonStar}
          title="Preferences"
          description="Personalize how the workspace behaves."
        >
          <div className="space-y-3">
            <Toggle
              label="Dark mode"
              hint="Switch the interface to a darker appearance."
              enabled={darkMode}
              onChange={() => setDarkMode((v) => !v)}
            />
            <Toggle
              label="Order alerts"
              hint="Get quick updates for new order activity."
              enabled={orderAlerts}
              onChange={() => setOrderAlerts((v) => !v)}
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={Bell}
          title="Notifications"
          description="Choose which updates reach you."
        >
          <div className="space-y-3">
            <Toggle
              label="Email notifications"
              hint="Receive important updates by email."
              enabled={emailAlerts}
              onChange={() => setEmailAlerts((v) => !v)}
            />
            <Toggle
              label="Weekly summary"
              hint="Send a weekly platform performance digest."
              enabled={true}
              onChange={() => {}}
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={Shield}
          title="Security"
          description="Protect your account and credentials."
        >
          <div className="grid gap-4">
            <Input label="Current password" type="password" />
            <Input label="New password" type="password" />
          </div>

          <div className="mt-4">
            <Toggle
              label="Two-factor authentication"
              hint="Require an additional verification step at sign in."
              enabled={twoFactor}
              onChange={() => setTwoFactor((v) => !v)}
            />
          </div>

          <button
            type="button"
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <KeyRound size={16} />
            Reset password
          </button>
        </SectionCard>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <Save size={16} />
          Save changes
        </button>
      </div>
    </section>
  );
}