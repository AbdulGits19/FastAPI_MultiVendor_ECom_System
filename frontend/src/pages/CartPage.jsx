import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, RefreshCw, Trash2 } from "lucide-react";
import { api } from "../lib/api";

const PRODUCT_NAMES = {
  3: "Portronics Toad Wireless Mouse",
  4: "Boat BassHeads 100 Wired Earphones",
  5: "Realme Buds T310",
  6: "OnePlus N6",
  7: "Canon EOS R100",
  8: "ASUS Vivobook 15",
};

function normalizeList(data) {
  return Array.isArray(data) ? data : data?.items || [];
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function getQty(item) {
  return Number(item.quantity ?? item.qty ?? 1);
}

function getPrice(item) {
  return Number(item.price ?? item.unit_price ?? item.product?.price ?? 0);
}

function getProductId(item) {
  return Number(item.product_id ?? item.product?.id ?? item.id);
}

function getProductName(item) {
  const productId = getProductId(item);
  return (
    item.product_name ||
    item.product?.name ||
    PRODUCT_NAMES[productId] ||
    `Product #${productId}`
  );
}

export default function CartPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadCart() {
    setLoading(true);
    setError("");

    try {
      const data = await api.get("/cart");
      setItems(normalizeList(data));
    } catch (e) {
      setError(e.message || "Failed to load cart.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
  }, []);

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + getQty(item), 0);
    const subtotal = items.reduce(
      (sum, item) => sum + getQty(item) * getPrice(item),
      0
    );

    return {
      itemCount,
      lines: items.length,
      subtotal,
    };
  }, [items]);

  const changeQty = (id, nextQty) => {
    if (nextQty < 1) return;

    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: nextQty,
              qty: nextQty,
            }
          : item
      )
    );
  };

  const removeItem = (id) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  return (
    <section className="space-y-6">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              Your Cart
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Review items, quantities, and pricing before checkout.
            </p>
          </div>

          <button
            onClick={loadCart}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <div className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">
            Items: {totals.itemCount}
          </div>
          <div className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">
            Lines: {totals.lines}
          </div>
          <div className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
            Total: {formatPrice(totals.subtotal)}
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Cart Items</h2>

          {loading ? (
            <div className="mt-4 space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-24 animate-pulse rounded-2xl bg-slate-100"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Your cart is empty.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {items.map((item) => {
                const qty = getQty(item);
                const price = getPrice(item);
                const total = qty * price;
                const productId = getProductId(item);
                const productName = getProductName(item);

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-slate-950">
                        {productName}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Product #{productId}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                          <button
                            onClick={() => changeQty(item.id, qty - 1)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-white"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="min-w-[2.5rem] text-center text-sm font-semibold text-slate-950">
                            {qty}
                          </span>

                          <button
                            onClick={() => changeQty(item.id, qty + 1)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-white"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="min-w-[150px] text-left md:text-right">
                      <p className="text-sm text-slate-500">
                        {qty} × {formatPrice(price)}
                      </p>
                      <p className="mt-1 text-lg font-semibold text-slate-950">
                        {formatPrice(total)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Order Summary</h2>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-medium text-slate-900">
                {formatPrice(totals.subtotal)}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Shipping</span>
              <span className="font-medium text-slate-900">
                Calculated at checkout
              </span>
            </div>

            <div className="border-t border-slate-200 pt-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-950">Total</span>
                <span className="text-lg font-semibold text-slate-950">
                  {formatPrice(totals.subtotal)}
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/checkout"
            className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Continue to checkout
          </Link>
        </div>
      </div>
    </section>
  );
}