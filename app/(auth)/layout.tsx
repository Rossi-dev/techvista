import type { ReactNode } from "react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="container-page flex min-h-[70vh] items-center justify-center">
      <div className="glass-panel w-full max-w-md px-8 py-8">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <Link
            href="/"
            className="rounded-full bg-blue-600/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-300"
          >
            TechVista
          </Link>
          <h1 className="text-lg font-semibold text-slate-50">
            Connexion à votre compte
          </h1>
          <p className="text-xs text-slate-400">
            Accédez à vos commandes, adresses et préférences.
          </p>
        </div>
        {children}
      </div>
    </main>
  );
}

