import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/src/lib/auth/options";
import { connectToDatabase } from "@/src/lib/db/connect";
import { Order } from "@/src/lib/db/models/Order";
import { User } from "@/src/lib/db/models/User";

async function updateOrderStatus(formData: FormData) {
  "use server";

  const session = await getServerSession(authOptions);
  const user = session?.user as any | undefined;
  if (!user || user.role !== "admin") {
    throw new Error("Non autorisé");
  }

  const orderId = (formData.get("orderId") as string | null) ?? "";
  const status = (formData.get("status") as string | null) ?? "";

  if (!orderId || !status) {
    throw new Error("Champs requis manquants");
  }

  await connectToDatabase();

  await Order.findByIdAndUpdate(orderId, {
    status,
    isDelivered: status === "delivered",
    deliveredAt: status === "delivered" ? new Date() : undefined,
  });

  revalidatePath("/admin/orders");
}

export default async function AdminOrdersPage() {
  await connectToDatabase();

  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  const userIds = orders.map((o: any) => o.user);
  const users = await User.find({ _id: { $in: userIds } })
    .select("_id email")
    .lean();

  const userMap = new Map(
    users.map((u: any) => [u._id.toString(), u.email as string])
  );

  return (
    <div className="space-y-6 text-xs text-slate-300">
      <header>
        <h1 className="text-lg font-semibold text-slate-50">Commandes</h1>
        <p className="text-xs text-slate-400">
          Suivez et mettez à jour le statut des commandes clients.
        </p>
      </header>

      <section className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
        {orders.length === 0 ? (
          <p className="text-xs text-slate-500">
            Aucune commande pour le moment.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-[0.7rem]">
              <thead>
                <tr className="border-b border-slate-800 text-left text-slate-400">
                  <th className="px-2 py-2 font-normal">Commande</th>
                  <th className="px-2 py-2 font-normal">Client</th>
                  <th className="px-2 py-2 font-normal">Date</th>
                  <th className="px-2 py-2 font-normal">Total</th>
                  <th className="px-2 py-2 font-normal">Paiement</th>
                  <th className="px-2 py-2 font-normal">Statut</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order: any) => (
                  <tr
                    key={order._id.toString()}
                    className="border-b border-slate-900/60 last:border-0"
                  >
                    <td className="px-2 py-2 text-slate-100">
                      #{order._id.toString().slice(-6)}
                    </td>
                    <td className="px-2 py-2 text-slate-400">
                      {userMap.get(order.user.toString()) ?? "–"}
                    </td>
                    <td className="px-2 py-2 text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-2 py-2">
                      {(order.totalPrice ?? 0).toFixed(2)} €
                    </td>
                    <td className="px-2 py-2">
                      {order.isPaid ? (
                        <span className="text-emerald-300">Payée</span>
                      ) : (
                        <span className="text-amber-300">En attente</span>
                      )}
                    </td>
                    <td className="px-2 py-2">
                      <form action={updateOrderStatus} className="flex items-center gap-2">
                        <input
                          type="hidden"
                          name="orderId"
                          value={order._id.toString()}
                        />
                        <select
                          name="status"
                          defaultValue={order.status}
                          className="rounded-lg border border-slate-700 bg-slate-950/60 px-2 py-1 text-[0.65rem] text-slate-100 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40"
                        >
                          <option value="pending">En attente</option>
                          <option value="processing">En préparation</option>
                          <option value="shipped">Expédiée</option>
                          <option value="delivered">Livrée</option>
                          <option value="cancelled">Annulée</option>
                        </select>
                        <button
                          type="submit"
                          className="rounded-full bg-blue-600 px-3 py-1 text-[0.65rem] font-medium text-white shadow-md shadow-blue-600/40 transition hover:bg-blue-500"
                        >
                          Mettre à jour
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

