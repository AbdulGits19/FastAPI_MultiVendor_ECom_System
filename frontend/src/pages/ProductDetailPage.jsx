import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api";

export default function ProductDetailPage() {
  const { product_id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/products/${product_id}`).then(setProduct).catch(e => setError(e.message));
  }, [product_id]);

  if (error) return <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">{error}</div>;
  if (!product) return <div className="rounded-2xl border border-slate-200 bg-white p-6">Loading...</div>;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="aspect-[4/3] rounded-3xl bg-slate-100" />
        <h1 className="mt-6 text-3xl font-semibold text-slate-950">{product.name}</h1>
        <p className="mt-2 text-sm text-slate-500">{product.description}</p>
      </div>
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-3xl font-semibold text-slate-950">₹{product.price}</div>
        <p className="mt-1 text-sm text-slate-500">Stock: {product.stock}</p>
        <Link to="/cart" className="mt-6 inline-flex w-full justify-center rounded-2xl bg-orange-500 px-4 py-3 font-semibold text-white">Add to cart</Link>
      </div>
    </div>
  );
}