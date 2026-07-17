import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Boxes,
  Clock3,
  IndianRupee,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserCheck,
  Users,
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

function getStatusTone(status) {
  const normalized = String(status || "").toLowerCase();

  if (normalized === "approved") {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }

  if (normalized === "pending") {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }

  return "bg-slate-100 text-slate-700 ring-slate-200";
}

function MetricCard({ icon: Icon, label, value, hint, tone = "orange" }) {
  const accents = {
    orange: "bg-orange-50 text-orange-600 ring-orange-200",
    emerald: "bg-emerald-50 text-emerald-600 ring-emerald-200",
    blue: "bg-sky-50 text-sky-600 ring-sky-200",
    violet: "bg-violet-50 text-violet-600 ring-violet-200",
    rose: "bg-rose-50 text-rose-600 ring-rose-200",
    slate: "bg-slate-100 text-slate-600 ring-slate-200",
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

function MiniBar({ value, max, tone = "blue" }) {
  const width = max > 0 ? Math.max(8, (value / max) * 100) : 0;

  const tones = {
    blue: "from-sky-500 to-cyan-400",
    orange: "from-orange-400 to-amber-300",
    emerald: "from-emerald-500 to-lime-400",
    violet: "from-violet-500 to-fuchsia-400",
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

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [approvingVendorId, setApprovingVendorId] = useState(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [overviewData, vendorsData, productsData, usersData] = await Promise.all([
        api.get("/admin/overview").catch(() => null),
        api.get("/admin/vendors").catch(() => []),
        api.get("/admin/products").catch(() => []),
        api.get("/admin/users").catch(() => []),
      ]);

      setOverview(overviewData);
      setVendors(normalizeList(vendorsData));
      setProducts(normalizeList(productsData));
      setUsers(normalizeList(usersData));
    } catch (e) {
      setError(e.message || "Failed to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleApproveVendor = async (vendorId) => {
    try {
      setApprovingVendorId(vendorId);
      await api.patch(`/admin/vendors/${vendorId}/approve`);
      await loadDashboard();
    } catch (e) {
      setError(e.message || "Failed to approve vendor.");
    } finally {
      setApprovingVendorId(null);
    }
  };

  const analytics = useMemo(() => {
    const vendorCount = Number(overview?.vendor_count ?? vendors.length ?? 0);
    const approvedVendors = Number(
      overview?.approved_vendors ??
        vendors.filter((vendor) => vendor.approval_status === "approved").length
    );
    const pendingVendors = Number(
      overview?.pending_vendors ??
        vendors.filter((vendor) => vendor.approval_status === "pending").length
    );
    const productCount = Number(overview?.product_count ?? products.length ?? 0);
    const totalStockUnits = Number(
      overview?.total_stock_units ??
        products.reduce((sum, product) => sum + Number(product.stock || 0), 0)
    );
    const inventoryValue = Number(
      overview?.inventory_value ??
        products.reduce(
          (sum, product) =>
            sum + Number(product.price || 0) * Number(product.stock || 0),
          0
        )
    );

    const totalUsers = users.length;
    const activeUsers = users.filter((user) => user.is_active === true).length;
    const inactiveUsers = users.filter((user) => user.is_active === false).length;
    const totalCustomers = users.filter(
      (user) => String(user.role || "").toLowerCase() === "customer"
    ).length;

    const categorySummary = products.reduce((acc, product) => {
      const key =
        product.category ||
        product.category_name ||
        `Category ${product.category_id ?? "—"}`;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const topCategories = Object.entries(categorySummary)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const maxCategoryCount = Math.max(...topCategories.map(([, count]) => count), 0);

    const recentVendors = [...vendors]
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      .slice(0, 5);

    const topProducts = [...products]
      .sort((a, b) => Number(b.price || 0) - Number(a.price || 0))
      .slice(0, 6);

    return {
      vendorCount,
      approvedVendors,
      pendingVendors,
      productCount,
      totalStockUnits,
      inventoryValue,
      totalUsers,
      activeUsers,
      inactiveUsers,
      totalCustomers,
      topCategories,
      maxCategoryCount,
      recentVendors,
      topProducts,
    };
  }, [overview, vendors, products, users]);

  return (
    <section className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm shadow-slate-200/60">
        <div className="grid gap-0 lg:grid-cols-[1.45fr_0.95fr]">
          <div className="p-7 md:p-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-sky-700 ring-1 ring-sky-100">
              <ShieldCheck size={14} /> Admin control room
            </div>

            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">
              Admin Dashboard
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
              Monitor platform users, vendors, product inventory, approvals, and live admin analytics from connected backend endpoints.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={loadDashboard}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                Refresh dashboard
              </button>

              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600">
                <BadgeCheck size={16} />
                {loading ? "Refreshing platform metrics..." : "Live admin metrics"}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-slate-50/80 p-7 lg:border-l lg:border-t-0 md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
              Platform snapshot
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
                  <div className="h-full w-[74%] rounded-full bg-gradient-to-r from-sky-500 to-cyan-400" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                    Pending approvals
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">
                    {analytics.pendingVendors}
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                    Total customers
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">
                    {analytics.totalCustomers}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-950 p-4 text-white">
                <p className="text-sm text-slate-300">Total stock units</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight [font-variant-numeric:tabular-nums]">
                  {analytics.totalStockUnits}
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Derived from live admin overview and product inventory.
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

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          icon={Users}
          label="Users"
          value={analytics.totalUsers}
          hint="Total users from admin users endpoint."
          tone="orange"
        />
        <MetricCard
          icon={UserCheck}
          label="Active users"
          value={analytics.activeUsers}
          hint="Users with is_active set to true."
          tone="emerald"
        />
        <MetricCard
          icon={Clock3}
          label="Inactive users"
          value={analytics.inactiveUsers}
          hint="Users currently not marked active."
          tone="rose"
        />
        <MetricCard
          icon={Store}
          label="Vendors"
          value={analytics.vendorCount}
          hint="Current vendors visible to admin."
          tone="blue"
        />
        <MetricCard
          icon={ShoppingBag}
          label="Products"
          value={analytics.productCount}
          hint="Live catalog items across the platform."
          tone="violet"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Vendor approvals
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Review and approve pending vendor registrations.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
              {analytics.pendingVendors} pending
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {vendors.length === 0 ? (
              <p className="text-sm text-slate-500">No vendors found.</p>
            ) : (
              vendors.map((vendor) => {
                const isPending =
                  String(vendor.approval_status || "").toLowerCase() === "pending";

                return (
                  <div
                    key={vendor.id}
                    className="rounded-[1.5rem] border border-slate-200 p-4"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="font-semibold text-slate-950">
                            {vendor.store_name || "Unnamed store"}
                          </p>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${getStatusTone(
                              vendor.approval_status
                            )}`}
                          >
                            {vendor.approval_status}
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-slate-600">
                          {vendor.name || "Unknown vendor"}
                        </p>
                        <p className="text-sm text-slate-500">
                          {vendor.email || "No email"}
                        </p>
                        <p className="mt-2 text-xs uppercase tracking-[0.18em] text-slate-400">
                          Vendor #{vendor.id} · User #{vendor.user_id}
                        </p>
                      </div>

                      {isPending ? (
                        <button
                          onClick={() => handleApproveVendor(vendor.id)}
                          disabled={approvingVendorId === vendor.id}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {approvingVendorId === vendor.id ? (
                            <>
                              <RefreshCw size={16} className="animate-spin" />
                              Approving...
                            </>
                          ) : (
                            <>
                              <BadgeCheck size={16} />
                              Approve vendor
                            </>
                          )}
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                          <BadgeCheck size={16} />
                          Approved
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Category concentration
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Largest product groups in the current catalog.
              </p>
            </div>
            <Boxes className="text-slate-300" size={20} />
          </div>

          <div className="mt-6 space-y-4">
            {analytics.topCategories.length === 0 ? (
              <p className="text-sm text-slate-500">No products found.</p>
            ) : (
              analytics.topCategories.map(([category, count]) => (
                <div key={category} className="space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-medium text-slate-700">{category}</p>
                    <p className="text-sm font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">
                      {count}
                    </p>
                  </div>
                  <MiniBar
                    value={count}
                    max={analytics.maxCategoryCount}
                    tone="blue"
                  />
                </div>
              ))
            )}
          </div>

          <div className="mt-6 rounded-[1.5rem] bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-700">
              Overview source
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Vendor count, approvals, product count, stock units, and inventory value are read from the live admin overview endpoint when available.
            </p>
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Recent vendors
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest vendor records from the admin vendors endpoint.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
              {vendors.length} total
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {analytics.recentVendors.length === 0 ? (
              <p className="text-sm text-slate-500">No vendors found.</p>
            ) : (
              analytics.recentVendors.map((vendor) => (
                <div
                  key={vendor.id}
                  className="rounded-[1.5rem] border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-950">
                        {vendor.name || "Unknown vendor"}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {vendor.store_name}
                      </p>
                      <p className="text-sm text-slate-500">{vendor.email}</p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${getStatusTone(
                        vendor.approval_status
                      )}`}
                    >
                      {vendor.approval_status}
                    </span>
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
                Highest-value products
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Top visible products ranked by selling price.
              </p>
            </div>
            <IndianRupee className="text-slate-300" size={20} />
          </div>

          <div className="mt-6 space-y-3">
            {analytics.topProducts.length === 0 ? (
              <p className="text-sm text-slate-500">No products found.</p>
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
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-950">
                            {product.name}
                          </p>
                          <p className="text-sm text-slate-500">
                            {product.category ||
                              product.category_name ||
                              `Category ${product.category_id ?? "—"}`}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-semibold text-slate-950 [font-variant-numeric:tabular-nums]">
                        {formatPrice(product.price)}
                      </p>
                      <p className="text-sm text-slate-500">
                        Stock: {product.stock ?? 0}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </section>
  );
}