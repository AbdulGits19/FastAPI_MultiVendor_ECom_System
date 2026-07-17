import { useEffect, useMemo, useState } from "react";
import {
  Boxes,
  CircleAlert,
  IndianRupee,
  Package,
  ReceiptText,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { api } from "../lib/api";

function formatPrice(value) {
  const number = Number(value || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(number);
}

function normalizeList(data) {
  return Array.isArray(data) ? data : data?.items || [];
}

function getOrderAmount(order) {
  return Number(
    order.total_amount ?? order.total ?? order.amount ?? order.order_total ?? 0
  );
}

function getOrderStatus(order) {
  return String(order.status || "pending").toLowerCase();
}

function statusTone(status) {
  if (["delivered", "completed", "paid"].includes(status)) {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (["shipped", "processing", "confirmed"].includes(status)) {
    return "bg-sky-50 text-sky-700 ring-1 ring-sky-200";
  }
  if (["cancelled", "failed", "rejected"].includes(status)) {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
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

function MiniBar({ value, max, tone = "orange" }) {
  const width = max > 0 ? Math.max(8, (value / max) * 100) : 0;
  const tones = {
    orange: "from-orange-400 to-amber-300",
    emerald: "from-emerald-500 to-lime-400",
    blue: "from-sky-500 to-cyan-400",
    rose: "from-rose-500 to-pink-400",
  };

  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full rounded-full bg-gradient-to-r ${tones[tone]}`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

export default function VendorDashboardPage() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [productsData, ordersData] = await Promise.all([
        api.get("/vendors/me/products").catch(() => []),
        api.get("/vendors/me/orders").catch(() => []),
      ]);

      setProducts(normalizeList(productsData));
      setOrders(normalizeList(ordersData));
    } catch (e) {
      setError(e.message || "Failed to load vendor dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const analytics = useMemo(() => {
    const productCount = products.length;
    const orderCount = orders.length;
    const inStockCount = products.filter((p) => Number(p.stock || 0) > 0).length;
    const lowStock = products.filter(
      (p) => Number(p.stock || 0) > 0 && Number(p.stock || 0) <= 5
    );
    const stockUnits = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);
    const inventoryValue = products.reduce(
      (sum, p) => sum + Number(p.price || 0) * Number(p.stock || 0),
      0
    );
    const liveOrderValue = orders.reduce((sum, o) => sum + getOrderAmount(o), 0);

    const statusSummary = orders.reduce((acc, order) => {
      const key = getOrderStatus(order);
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const topProducts = [...products]
      .sort((a, b) => Number(b.stock || 0) - Number(a.stock || 0))
      .slice(0, 5);

    const maxTopStock = Math.max(...topProducts.map((p) => Number(p.stock || 0)), 0);

    return {
      productCount,
      orderCount,
      inStockCount,
      lowStock,
      stockUnits,
      inventoryValue,
      liveOrderValue,
      statusSummary,
      topProducts,
      maxTopStock,
    };
  }, [products, orders]);

  const statusEntries = Object.entries(analytics.statusSummary);

  return (
    <section className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm shadow-slate-200/60">
        <div className="grid gap-0 lg:grid-cols-[1.45fr_0.95fr]">
          <div className="p-7 md:p-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-orange-700 ring-1 ring-orange-100">
              <Sparkles size={14} /> Vendor workspace
            </div>

            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">
              Vendor Dashboard
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
              Track catalog health, stock depth, and order flow from your live vendor endpoints in one cleaner workspace.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={loadDashboard}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <RefreshCw size={16} /> Refresh dashboard
              </button>

              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600">
                <TrendingUp size={16} />
                {loading ? "Refreshing live data..." : "Live vendor data"}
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
                  <span>Inventory value</span>
                  <span className="font-medium text-slate-900 [font-variant-numeric:tabular-nums]">
                    {formatPrice(analytics.inventoryValue)}
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-orange-400 to-amber-300" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                    Orders
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">
                    {analytics.orderCount}
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                    Stock units
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">
                    {analytics.stockUnits}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-950 p-4 text-white">
                <p className="text-sm text-slate-300">Live order value</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight [font-variant-numeric:tabular-nums]">
                  {formatPrice(analytics.liveOrderValue)}
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Calculated from vendor order totals available in the current payload.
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
          icon={Package}
          label="Products"
          value={analytics.productCount}
          hint="Live count from vendor product inventory."
          tone="orange"
        />
        <MetricCard
          icon={ReceiptText}
          label="Orders"
          value={analytics.orderCount}
          hint="Orders routed to your vendor account."
          tone="emerald"
        />
        <MetricCard
          icon={Boxes}
          label="In stock"
          value={analytics.inStockCount}
          hint="Products currently available for purchase."
          tone="blue"
        />
        <MetricCard
          icon={IndianRupee}
          label="Inventory value"
          value={formatPrice(analytics.inventoryValue)}
          hint="Estimated stock value from price x units."
          tone="violet"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Stock leaders
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Highest-stock products in your current catalog.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
              {analytics.productCount} products
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {analytics.topProducts.length === 0 ? (
              <p className="text-sm text-slate-500">No vendor products found.</p>
            ) : (
              analytics.topProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="rounded-[1.5rem] border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
                          {index + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-950">
                            {product.name}
                          </p>
                          <p className="text-sm text-slate-500">
                            {formatPrice(product.price)} each
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-500">Stock</p>
                      <p className="text-lg font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">
                        {product.stock ?? 0}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <MiniBar
                      value={Number(product.stock || 0)}
                      max={analytics.maxTopStock}
                      tone="orange"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Order status
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Current order distribution by status.
              </p>
            </div>
            <ShoppingBag className="text-slate-300" size={20} />
          </div>

          <div className="mt-6 space-y-3">
            {statusEntries.length === 0 ? (
              <p className="text-sm text-slate-500">No vendor orders found.</p>
            ) : (
              statusEntries.map(([status, count]) => (
                <div
                  key={status}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusTone(
                        status
                      )}`}
                    >
                      {status}
                    </span>
                  </div>
                  <span className="text-lg font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">
                    {count}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="mt-6 rounded-[1.5rem] bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <CircleAlert size={16} />
              Low stock watch
            </div>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 [font-variant-numeric:tabular-nums]">
              {analytics.lowStock.length}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Products with 5 or fewer units left.
            </p>
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                My products
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Product list with pricing and availability.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
              {products.length} total
            </div>
          </div>

          {products.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No vendor products found.</p>
          ) : (
            <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-slate-200">
              <div className="grid grid-cols-[1.5fr_0.7fr_0.7fr] bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                <span>Product</span>
                <span>Price</span>
                <span>Stock</span>
              </div>

              <div className="divide-y divide-slate-200">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="grid grid-cols-[1.5fr_0.7fr_0.7fr] items-center px-4 py-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-950">
                        {product.name}
                      </p>
                      <p className="text-sm text-slate-500">Product #{product.id}</p>
                    </div>
                    <div className="text-sm font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">
                      {formatPrice(product.price)}
                    </div>
                    <div className="text-sm font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">
                      {product.stock ?? 0}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Vendor orders
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest orders and operational status.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
              {orders.length} total
            </div>
          </div>

          {orders.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No vendor orders found.</p>
          ) : (
            <div className="mt-6 space-y-3">
              {orders.slice(0, 8).map((order) => {
                const status = getOrderStatus(order);
                return (
                  <div
                    key={order.id}
                    className="rounded-[1.5rem] border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-950">
                          Order #{order.id}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Amount: {formatPrice(getOrderAmount(order))}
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
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}