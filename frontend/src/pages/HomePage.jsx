import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Store, ShieldCheck, Truck, ShoppingBag } from "lucide-react";

const features = [
  { icon: ShoppingBag, title: "One cart, every vendor", text: "Shop multiple sellers in one checkout and split orders automatically." },
  { icon: Store, title: "Vendor-ready", text: "Built for sellers with products, orders, and performance in one place." },
  { icon: ShieldCheck, title: "Role-based access", text: "Separate customer, vendor, and admin experiences with clean routing." },
  { icon: Truck, title: "Order tracking", text: "Keep shipping and delivery visible from checkout to fulfillment." },
];

export default function HomePage() {
  return (
    <div className="space-y-16">
      <section className="overflow-hidden rounded-[2.5rem] border border-slate-200 bg-gradient-to-r from-[#1f1b2e] via-[#2a2236] to-[#d4553e] px-6 py-16 text-white shadow-xl shadow-orange-900/10 md:px-10 lg:px-16">
        <div className="mx-auto max-w-5xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/90 backdrop-blur">
            <Sparkles size={16} /> Multi-vendor marketplace
          </div>
          <h1 className="mt-6 text-5xl font-semibold tracking-tight md:text-7xl">One cart. Every vendor.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/80 md:text-xl">
            Shop from multiple sellers in a single checkout. Orders split automatically, vendors fulfill their part, and customers keep one smooth experience.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/products" className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 font-semibold text-slate-950 shadow-lg transition hover:scale-[1.02]">
              Browse Products <ArrowRight size={18} />
            </Link>
            <Link to="/register" className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3 font-semibold text-white backdrop-blur transition hover:bg-white/15">
              Become a Vendor
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {features.map(({ icon: Icon, title, text }) => (
          <article key={title} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="inline-flex rounded-2xl bg-slate-950 p-3 text-white"><Icon size={20} /></div>
            <h2 className="mt-4 text-lg font-semibold text-slate-950">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
          </article>
        ))}
      </section>
    </div>
  );
}