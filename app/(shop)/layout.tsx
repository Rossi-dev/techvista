import type { ReactNode } from "react";
import Link from "next/link";

export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container-page space-y-10">
      <header className="glass-panel flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="rounded-full bg-blue-600/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-400">
            TechVista
          </span>
          <span className="text-sm text-slate-300">
            Photo · Téléphones · Ordinateurs
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-slate-300">
          <Link href="/products" className="hover:text-white">
            Produits
          </Link>
          <Link href="/categories" className="hover:text-white">
            Catégories
          </Link>
          <Link href="/cart" className="hover:text-white">
            Panier
          </Link>
          <Link
            href="/login"
            className="rounded-full bg-blue-600 px-4 py-1.5 text-xs font-medium text-white shadow-lg shadow-blue-600/40 transition hover:bg-blue-500"
          >
            Se connecter
          </Link>
        </nav>
      </header>
      {children}
      <footer className="glass-panel mt-8 px-6 py-4 text-xs text-slate-400">
        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
          <span>© {new Date().getFullYear()} TechVista. Tous droits réservés.</span>
          <span className="text-slate-500">
            Créé avec Next.js, Tailwind CSS et Stripe.
          </span>
        </div>
      </footer>
    </div>
  );
}

