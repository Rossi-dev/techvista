import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/src/lib/auth/options";
import { connectToDatabase } from "@/src/lib/db/connect";
import { User } from "@/src/lib/db/models/User";
import { Order } from "@/src/lib/db/models/Order";

export default async function AccountPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login?callbackUrl=/account");
  }

  const sessionUser = session.user as any;

  await connectToDatabase();

  const [dbUser, orders] = await Promise.all([
    User.findById(sessionUser.id).lean(),
    Order.find({ user: sessionUser.id })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const addresses = dbUser?.addresses ?? [];

  return (
    <main className="container-page">
      <section className="glass-panel px-8 py-8">
        <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-50">
              Bonjour, {dbUser?.name ?? sessionUser.name ?? "client"} 👋
            </h1>
            <p className="text-xs text-slate-400">
              Gérez votre profil, vos adresses et suivez vos commandes.
            </p>
          </div>
          <span className="rounded-full bg-slate-900/70 px-3 py-1 text-[0.7rem] text-slate-400">
            Rôle&nbsp;: {sessionUser.role ?? "user"}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Profil */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-100">
              Informations du profil
            </h2>
            <p className="mb-1 text-xs text-slate-400">
              Nom&nbsp;:{" "}
              <span className="text-slate-200">
                {dbUser?.name ?? "Non renseigné"}
              </span>
            </p>
            <p className="text-xs text-slate-400">
              Email&nbsp;:{" "}
              <span className="text-slate-200">{dbUser?.email}</span>
            </p>
          </div>

          {/* Adresses */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-100">
              Adresses
            </h2>
            {addresses.length === 0 ? (
              <p className="text-xs text-slate-500">
                Aucune adresse enregistrée pour le moment.
              </p>
            ) : (
              <ul className="space-y-2 text-xs text-slate-300">
                {addresses.map((addr: any, idx: number) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2"
                  >
                    <p>
                      {addr.street}
                      {addr.isDefault && (
                        <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-[2px] text-[0.6rem] font-medium text-emerald-300">
                          Par défaut
                        </span>
                      )}
                    </p>
                    <p className="text-slate-400">
                      {addr.postalCode} {addr.city}, {addr.country}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Commandes récentes */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-100">
              Commandes récentes
            </h2>
            {orders.length === 0 ? (
              <p className="text-xs text-slate-500">
                Vous n&apos;avez pas encore passé de commande.
              </p>
            ) : (
              <ul className="space-y-2 text-xs text-slate-300">
                {orders.map((order: any) => (
                  <li
                    key={order._id.toString()}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2"
                  >
                    <div>
                      <p className="text-[0.8rem] text-slate-100">
                        #{order._id.toString().slice(-6)}
                      </p>
                      <p className="text-[0.7rem] text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString("fr-FR")}{" "}
                        • {order.orderItems.length} article
                        {order.orderItems.length > 1 ? "s" : ""} •{" "}
                        {(order.totalPrice ?? 0).toFixed(2)} €
                      </p>
                    </div>
                    <span
                      className="rounded-full px-2 py-[2px] text-[0.65rem] font-medium"
                      data-status={order.status}
                    >
                      {order.status === "pending" && (
                        <span className="text-amber-300">En attente</span>
                      )}
                      {order.status === "processing" && (
                        <span className="text-blue-300">En préparation</span>
                      )}
                      {order.status === "shipped" && (
                        <span className="text-cyan-300">Expédiée</span>
                      )}
                      {order.status === "delivered" && (
                        <span className="text-emerald-300">Livrée</span>
                      )}
                      {order.status === "cancelled" && (
                        <span className="text-red-300">Annulée</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}


