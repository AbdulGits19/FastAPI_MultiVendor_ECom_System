import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import {
  CheckCircle2,
  Clock3,
  Package,
  RefreshCw,
  ReceiptText,
  ShoppingBag,
  Sparkles,
  Truck,
  AlertCircle,
} from "lucide-react";

function formatPrice(value) {
  const number = Number(value || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(number);
}

function normalizeList(data) {
  return Array.isArray(data) ? data : data?.items || [];
}

function orderAmount(order) {
  return Number(order.total ?? order.total_amount ?? order.amount ?? 0);
}

function orderStatus(order) {
  return String(order.status || "unknown").toLowerCase();
}

function statusTone(status) {
  if (["delivered", "completed", "paid"].includes(status)) {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (["shipped", "out for delivery", "in transit"].includes(status)) {
    return "bg-sky-50 text-sky-700 ring-1 ring-sky-200";
  }
  if (["pending", "processing", "confirmed"].includes(status)) {
    return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
  }
  if (["cancelled", "failed", "rejected"].includes(status)) {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  return "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
}

function MetricCard({ icon: Icon, label, value, hint, tone = "orange" }) {
  const accents = {
    orange: "bg-orange-50 text-orange-600 ring-orange-200",
    emerald: "bg-emerald-50 text-emerald-600 ring-emerald-200",
    blue: "bg-sky-50 text-sky-600 ring-sky-200",
    violet: "bg-violet-50 text-violet-600 ring-violet-200",
  };

  return (
    <article className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 [font-variant-numeric:tabular-nums]">
            {value}
          </p>
        </div>
        <div className={`inline-flex rounded-2xl p-3 ring-1 ${accents[tone]}`}>
          <Icon size={18} />
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-500">{hint}</p>
    </article>
  );
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await api.get("/orders/my-orders");
      setOrders(normalizeList(data));
    } catch (e) {
      setError(e.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const analytics = useMemo(() => {
    const totalOrders = orders.length;
    const delivered = orders.filter((o) => orderStatus(o) === "delivered").length;
    const active = orders.filter((o) => {
      const status = orderStatus(o);
      return !["delivered", "completed", "cancelled", "failed", "rejected"].includes(status);
    }).length;
    const totalSpent = orders.reduce((sum, order) => sum + orderAmount(order), 0);
    const latestOrders = [...orders]
      .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
      .slice(0, 5);

    return { totalOrders, delivered, active, totalSpent, latestOrders };
  }, [orders]);

  return (
    <section className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm shadow-slate-200/60">
        <div className="grid gap-0 lg:grid-cols-[1.45fr_0.95fr]">
          <div className="p-7 md:p-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-orange-700 ring-1 ring-orange-100">
              <Sparkles size={14} /> Order center
            </div>

            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">
              My Orders
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
              Track the status of your purchases, from processing to delivery, with live backend data.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={loadOrders}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <RefreshCw size={16} /> Refresh orders
              </button>

              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600">
                <ReceiptText size={16} />
                {loading ? "Syncing live order data..." : "Orders synced"}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-slate-50/80 p-7 lg:border-l lg:border-t-0 md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
              Snapshot
            </p>

            <div className="mt-4 space-y-4">
              <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                <div className="flex items-center justify-between text-sm text-slate-500">
                  <span>Total spent</span>
                  <span className="font-medium text-slate-900 [font-variant-numeric:tabular-nums]">
                    {formatPrice(analytics.totalSpent)}
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-orange-400 to-amber-300" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                    Delivered
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">
                    {analytics.delivered}
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                    Active
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">
                    {analytics.active}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-950 p-4 text-white">
                <p className="text-sm text-slate-300">Total orders</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight [font-variant-numeric:tabular-nums]">
                  {analytics.totalOrders}
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  This reflects only the current authenticated customer account.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-[1.5rem] border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={ShoppingBag}
          label="Total orders"
          value={analytics.totalOrders}
          hint="All orders returned by your account endpoint."
          tone="orange"
        />
        <MetricCard
          icon={CheckCircle2}
          label="Delivered"
          value={analytics.delivered}
          hint="Orders marked as delivered or completed."
          tone="emerald"
        />
        <MetricCard
          icon={Clock3}
          label="Active"
          value={analytics.active}
          hint="Orders still moving through the pipeline."
          tone="blue"
        />
        <MetricCard
          icon={Package}
          label="Total spent"
          value={formatPrice(analytics.totalSpent)}
          hint="Sum of all visible order totals."
          tone="violet"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Recent orders
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest purchases with status and totals.
              </p>
            </div>
            <Truck className="text-slate-300" size={20} />
          </div>

          {loading ? (
            <div className="mt-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-[1.5rem] border border-slate-200 p-4">
                  <div className="h-5 w-1/3 animate-pulse rounded bg-slate-100" />
                  <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="mt-6 rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
              <AlertCircle className="mx-auto text-slate-300" size={24} />
              <p className="mt-3 text-sm font-medium text-slate-700">No orders found.</p>
              <p className="mt-1 text-sm text-slate-500">
                Your purchase history will appear here once you place an order.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {analytics.latestOrders.map((order) => {
                const status = orderStatus(order);
                return (
                  <article
                    key={order.id}
                    className="rounded-[1.5rem] border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-950">
                          Order #{order.id}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Total: {formatPrice(orderAmount(order))}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusTone(
                          status
                        )}`}
                      >
                        {status}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Delivery mix
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                A quick read on where your orders stand right now.
              </p>
            </div>
            <CheckCircle2 className="text-slate-300" size={20} />
          </div>

          <div className="mt-6 space-y-4">
            {[
              ["Delivered", analytics.delivered, "emerald"],
              ["Active", analytics.active, "blue"],
              ["Pending review", orders.filter((o) => ["pending", "processing", "confirmed"].includes(orderStatus(o))).length, "orange"],
            ].map(([label, count, tone]) => (
              <div key={label} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-700">{label}</p>
                  <p className="text-sm font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">{count}</p>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      tone === "emerald"
                        ? "bg-emerald-500"
                        : tone === "blue"
                        ? "bg-sky-500"
                        : "bg-orange-400"
                    }`}
                    style={{
                      width: `${orders.length ? Math.max(10, (count / orders.length) * 100) : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}