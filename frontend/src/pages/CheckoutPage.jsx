import { useState } from "react";

import { api } from "../lib/api";
import { useNavigate } from "react-router-dom";

export default function CheckoutPage() {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/orders/checkout", { shipping_address: address });
      navigate("/orders");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-3xl font-semibold text-slate-950">Checkout</h1>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <textarea
          className="min-h-32 w-full rounded-xl border p-3"
          placeholder="Shipping address"
          value={address}
          onChange={e => setAddress(e.target.value)}
        />
        <button
          disabled={loading}
          className="rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white disabled:opacity-60"
        >
          {loading ? "Processing..." : "Place order"}
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
    </div>
  );
}