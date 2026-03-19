import { connectToDatabase } from "@/src/lib/db/connect";
import { Product } from "@/src/lib/db/models/Product";
import { Order } from "@/src/lib/db/models/Order";
import { User } from "@/src/lib/db/models/User";

export default async function AdminDashboardPage() {
  await connectToDatabase();

  const [productsCount, usersCount, ordersCount, revenueAgg, lowStockCount] =
    await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: "$totalPrice" },
          },
        },
      ]),
      Product.countDocuments({ countInStock: { $lt: 5 } }),
    ]);

  const totalRevenue = revenueAgg[0]?.total ?? 0;

  return (
    <div className="space-y-6">
      <header className="mb-2">
        <h1 className="text-lg font-semibold text-slate-50">
          Tableau de bord
        </h1>
        <p className="text-xs text-slate-400">
          Vue d&apos;ensemble des performances de la boutique.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          label="Revenus totaux"
          value={`${totalRevenue.toFixed(2)} €`}
          hint="Toutes commandes confondues"
        />
        <StatCard
          label="Commandes"
          value={ordersCount.toString()}
          hint="Nombre total de commandes"
        />
        <StatCard
          label="Produits"
          value={productsCount.toString()}
          hint="Catalogue actuel"
        />
        <StatCard
          label="Utilisateurs"
          value={usersCount.toString()}
          hint="Clients enregistrés"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4 text-xs text-slate-300">
          <h2 className="mb-2 text-sm font-semibold text-slate-100">
            Stock faible
          </h2>
          {lowStockCount === 0 ? (
            <p className="text-slate-500">
              Aucun produit en dessous du seuil configuré.
            </p>
          ) : (
            <p>
              {lowStockCount} produit
              {lowStockCount > 1 ? "s" : ""} proche de la rupture de stock.
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4 text-xs text-slate-300">
          <h2 className="mb-2 text-sm font-semibold text-slate-100">
            Prochaines étapes
          </h2>
          <ul className="list-disc space-y-1 pl-4">
            <li>Ajouter de nouveaux produits en promotion.</li>
            <li>Compléter les descriptions et images des fiches.</li>
            <li>Mettre à jour le statut des commandes en cours.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
}

function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4 text-xs text-slate-300">
      <p className="mb-1 text-[0.7rem] text-slate-400">{label}</p>
      <p className="text-lg font-semibold text-slate-50">{value}</p>
      {hint && <p className="mt-1 text-[0.7rem] text-slate-500">{hint}</p>}
    </div>
  );
}

