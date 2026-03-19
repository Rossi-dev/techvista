import type { ReactNode } from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/src/lib/auth/options";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const user = session?.user as any | undefined;

  if (!user || user.role !== "admin") {
    redirect("/login?callbackUrl=/admin");
  }

  return (
    <div className="container-page">
      <div className="glass-panel grid gap-6 px-6 py-6 md:grid-cols-[220px,1fr] md:px-8 md:py-8">
        <aside className="border-r border-slate-800/80 pr-4">
          <div className="mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-blue-600/20 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wide text-blue-300"
            >
              TechVista Admin
            </Link>
            <p className="mt-2 text-[0.7rem] text-slate-500">
              Connecté en tant que {user.name ?? user.email}
            </p>
          </div>
          <nav className="flex flex-col gap-2 text-[0.8rem] text-slate-300">
            <AdminLink href="/admin">Tableau de bord</AdminLink>
            <AdminLink href="/admin/products">Produits</AdminLink>
            <AdminLink href="/admin/categories">Catégories</AdminLink>
            <AdminLink href="/admin/orders">Commandes</AdminLink>
          </nav>
        </aside>
        <section className="min-h-[320px]">{children}</section>
      </div>
    </div>
  );
}

interface AdminLinkProps {
  href: string;
  children: ReactNode;
}

function AdminLink({ href, children }: AdminLinkProps) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-transparent px-3 py-2 text-slate-300 transition hover:border-slate-700 hover:bg-slate-900/70 hover:text-white"
    >
      {children}
    </Link>
  );
}

