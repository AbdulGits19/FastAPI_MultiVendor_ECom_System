import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { getCurrentRole } from "../lib/auth";
import {
  Plus,
  Package,
  IndianRupee,
  Boxes,
  RefreshCw,
  Tag,
  Lock,
  Store,
} from "lucide-react";

const PRODUCT_IMAGES_BY_NAME = {
  "portronics toad":
    "https://m.media-amazon.com/images/I/41OUcb1wLjL._SL1200_.jpg",
  "portronics toad wireless mouse":
    "https://m.media-amazon.com/images/I/41OUcb1wLjL._SL1200_.jpg",
  "realme buds t310":
    "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcRD59ooW0Xo6VYlJBxqzgeyJmLwhXSoOd6oZ0SvXzzzrqj2sFsRJ6KY2fZCiD4HOLBD8UUUT2DySGUuIkN641ZEBjzCyZefSA",
  "boat bassheads 100 wired earphones":
    "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcQi5mKCYA12vezPENg2rABOsUUbqx6jxqZFlFGC1gtm_LF2HKYDzpYxL9760eqHawy3YpHAqqr4JfbDfnuqKYRGQrpctq5Ydc3mDhSWXt_R86XBas8iYsVP3g",
  "boat bassheads 100":
    "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRAhYHsT2aUKMUMdN13xVa8j4Q1ts6y6B3hBI3N9r1iJT9MDELZVnIFrqKBYtSbbm8KpDWx_LRz_qkkZhRnKnAMRf0uOlbEqg",
  "oneplus n6":
    "https://m.media-amazon.com/images/I/61f5ZCuSD6L._SL1500_.jpg",
  "canon eos r100":
    "https://m.media-amazon.com/images/I/81Tm8cPEMFL._SL1500_.jpg",
  "asus vivobook 15":
    "https://rukminim2.flixcart.com/image/1280/1280/xif0q/computer/k/u/e/-original-imahcd8gzqjnp2vv.jpeg?q=90",
};

function getProductImage(product) {
  const normalizedName = (product.name || "").trim().toLowerCase();

  if (PRODUCT_IMAGES_BY_NAME[normalizedName]) {
    return PRODUCT_IMAGES_BY_NAME[normalizedName];
  }

  const fuzzy = Object.entries(PRODUCT_IMAGES_BY_NAME).find(
    ([key]) => normalizedName.includes(key) || key.includes(normalizedName)
  );

  if (fuzzy) {
    return fuzzy[1];
  }

  return `https://picsum.photos/seed/product-${
    product.id || product.name || "shoply"
  }/800/800`;
}

function formatPrice(value) {
  const number = Number(value || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(number);
}

export default function ProductsPage() {
  const [role, setRole] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category_id: "",
  });

  const isVendor = role === "vendor" || role.includes("vendor");

  const syncRole = () => {
    const nextRole = getCurrentRole();
    setRole(nextRole);
  };

  const loadProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await api.get("/products");
      const items = Array.isArray(data) ? data : data.items || data.products || [];
      setProducts(items);
    } catch (err) {
      setError(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    syncRole();
    loadProducts();

    window.addEventListener("storage", syncRole);
    window.addEventListener("focus", syncRole);

    return () => {
      window.removeEventListener("storage", syncRole);
      window.removeEventListener("focus", syncRole);
    };
  }, []);

  const summary = useMemo(() => {
    const totalProducts = products.length;
    const totalStock = products.reduce(
      (sum, item) => sum + Number(item.stock || 0),
      0
    );
    const avgPrice = totalProducts
      ? products.reduce((sum, item) => sum + Number(item.price || 0), 0) /
        totalProducts
      : 0;

    return { totalProducts, totalStock, avgPrice };
  }, [products]);

  const onChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormMessage("");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      category_id: Number(form.category_id),
    };

    if (
      !payload.name ||
      !payload.description ||
      Number.isNaN(payload.price) ||
      Number.isNaN(payload.stock) ||
      Number.isNaN(payload.category_id)
    ) {
      setFormMessage("Please fill all fields correctly before submitting.");
      setSubmitting(false);
      return;
    }

    try {
      await api.post("/products/", payload);
      setForm({
        name: "",
        description: "",
        price: "",
        stock: "",
        category_id: "",
      });
      setFormMessage("Product created successfully.");
      await loadProducts();
      syncRole();
    } catch (err) {
      setFormMessage(err.message || "Could not create product.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
              <Package size={14} /> Dynamic catalog
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">
              Products
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">
              This page reads products directly from your backend and refreshes after vendor product creation.
            </p>
          </div>

          <button
            onClick={() => {
              syncRole();
              loadProducts();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw size={16} /> Refresh products
          </button>
        </div>

        <div className="mt-3 text-xs text-slate-400">
          Detected role: <span className="font-semibold text-slate-700">{role || "unknown"}</span>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <Package size={16} /> Total products
            </div>
            <div className="mt-3 text-3xl font-semibold text-slate-950">
              {summary.totalProducts}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <Boxes size={16} /> Total stock
            </div>
            <div className="mt-3 text-3xl font-semibold text-slate-950">
              {summary.totalStock}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <IndianRupee size={16} /> Average price
            </div>
            <div className="mt-3 text-3xl font-semibold text-slate-950">
              {formatPrice(summary.avgPrice)}
            </div>
          </div>
        </div>
      </section>

      {isVendor ? (
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-orange-600">
                <Plus size={14} /> Vendor tools
              </div>

              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">
                Create a product
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Only vendors can create products here.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <Store size={16} />
              Signed in as vendor
            </div>
          </div>

          <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={submit}>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Product name
              </span>
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
                value={form.name}
                onChange={(e) => onChange("name", e.target.value)}
                placeholder="Enter product name"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Price
              </span>
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => onChange("price", e.target.value)}
                placeholder="Enter price"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Stock
              </span>
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) => onChange("stock", e.target.value)}
                placeholder="Available units"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Category ID
              </span>
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
                type="number"
                min="0"
                step="1"
                value={form.category_id}
                onChange={(e) => onChange("category_id", e.target.value)}
                placeholder="Category id"
                required
              />
            </label>

            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </span>
              <textarea
                className="min-h-32 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
                value={form.description}
                onChange={(e) => onChange("description", e.target.value)}
                placeholder="Write a concise product description"
                required
              />
            </label>

            <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Payload sent as name, description, price, stock, and category_id.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus size={16} /> {submitting ? "Creating..." : "Create product"}
              </button>
            </div>
          </form>

          {formMessage && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
              {formMessage}
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                <Lock size={14} /> Vendor only
              </div>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">
                Create product access
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                The create-product form is only shown for vendor accounts. Your current detected role is{" "}
                <span className="font-semibold text-slate-900">{role || "unknown"}</span>.
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
            Catalog grid
          </h2>
        </div>

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="aspect-square animate-pulse rounded-[1.5rem] bg-slate-100" />
                <div className="mt-4 h-6 animate-pulse rounded bg-slate-100" />
                <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-[2rem] border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <article
                key={product.id}
                className="group overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="aspect-square overflow-hidden bg-slate-50 p-6">
                  <img
                    src={getProductImage(product)}
                    alt={product.name}
                    className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </div>

                <div className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-950">
                        {product.name}
                      </h3>
                      <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                        <Tag size={12} /> Product #{product.id}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-semibold text-slate-950">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </div>

                  <p className="line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-slate-500">
                    {product.description || "No description available."}
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-slate-50 px-3 py-2">
                      <span className="block text-xs uppercase tracking-[0.16em] text-slate-400">
                        Stock
                      </span>
                      <span className="mt-1 block font-semibold text-slate-900">
                        {product.stock ?? 0}
                      </span>
                    </div>

                    <div className="rounded-xl bg-slate-50 px-3 py-2">
                      <span className="block text-xs uppercase tracking-[0.16em] text-slate-400">
                        Category
                      </span>
                      <span className="mt-1 block font-semibold text-slate-900">
                        {product.category_id ?? "—"}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}