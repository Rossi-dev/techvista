import Link from "next/link";

export default function Home() {
  return (
    <main className="container-page">
      <section className="glass-panel relative overflow-hidden px-8 py-10 md:px-12 md:py-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.3),_transparent_55%)]" />
        <div className="relative z-10 grid gap-10 md:grid-cols-[1.4fr,1fr] md:items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Nouveautés en stock
            </span>
            <h1 className="text-balance text-4xl font-semibold tracking-tight text-slate-50 md:text-5xl">
              Votre nouvelle vitrine high‑tech,
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                {" "}
                rapide et élégante
              </span>
              .
            </h1>
            <p className="max-w-xl text-balance text-sm text-slate-300 md:text-base">
              Découvrez une sélection pointue d&apos;appareils photo, de
              smartphones et d&apos;ordinateurs pensés pour les créateurs, les
              gamers et les professionnels exigeants.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-blue-600/40 transition hover:bg-blue-500"
              >
                Parcourir les produits
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/40 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-900/80"
              >
                Explorer les catégories
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400 md:text-[0.8rem]">
              <span className="flex items-center gap-2">
                <span className="h-1 w-6 rounded-full bg-emerald-400" />
                Paiement sécurisé via Stripe
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1 w-6 rounded-full bg-blue-400" />
                Livraison suivie et rapide
              </span>
            </div>
          </div>
          <div className="relative mx-auto h-64 w-full max-w-xs md:h-72 md:max-w-sm">
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-blue-500/80 via-slate-900 to-slate-900 blur-3xl" />
            <div className="glass-panel relative flex h-full flex-col justify-between overflow-hidden rounded-[2rem] p-5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Top ventes</span>
                <span className="rounded-full bg-slate-900/80 px-2 py-1 text-[0.65rem] text-slate-400">
                  Mis à jour en temps réel
                </span>
              </div>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between rounded-2xl bg-slate-900/70 px-3 py-2">
                  <div>
                    <p className="text-[0.78rem] text-slate-200">
                      Hybride plein format
                    </p>
                    <p className="text-[0.7rem] text-slate-500">
                      Appareils photo
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-emerald-400">
                    -15%
                  </p>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-slate-900/70 px-3 py-2">
                  <div>
                    <p className="text-[0.78rem] text-slate-200">
                      Smartphone Pro Max
                    </p>
                    <p className="text-[0.7rem] text-slate-500">
                      Téléphones
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-emerald-400">
                    -10%
                  </p>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-slate-900/70 px-3 py-2">
                  <div>
                    <p className="text-[0.78rem] text-slate-200">
                      Laptop créateur 16&quot;
                    </p>
                    <p className="text-[0.7rem] text-slate-500">Ordinateurs</p>
                  </div>
                  <p className="text-sm font-semibold text-emerald-400">
                    -12%
                  </p>
                </div>
              </div>
              <p className="mt-1 text-[0.7rem] text-slate-500">
                Connectez-vous pour retrouver votre panier et vos recommandations
                personnalisées.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

