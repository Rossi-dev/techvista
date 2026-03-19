import { connectToDatabase } from "@/src/lib/db/connect";
import { Product } from "@/src/lib/db/models/Product";

export const dynamic = "force-dynamic";

interface ProductCard {
  _id: unknown;
  name: string;
  description?: string;
  price?: number;
  countInStock?: number;
  category?: { name?: string } | null;
}

export default async function ProductsPage() {
  let products: ProductCard[] = [];
  let dbUnavailable = false;

  try {
    await connectToDatabase();
    products = (await Product.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("category", "name")
      .lean()) as ProductCard[];
  } catch {
    dbUnavailable = true;
  }

  return (
    <main className="space-y-6">
      <header className="glass-panel px-6 py-5">
        <h1 className="text-xl font-semibold text-slate-50">Produits</h1>
        <p className="text-xs text-slate-400">
          {dbUnavailable
            ? "Catalogue indisponible: configurez la variable MONGODB_URI pour charger les produits."
            : "Parcourez notre catalogue high-tech et trouvez le produit adapte a vos besoins."}
        </p>
      </header>

      {!dbUnavailable && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.length === 0 ? (
            <article className="glass-panel col-span-full px-6 py-6 text-sm text-slate-400">
              Aucun produit disponible pour le moment.
            </article>
          ) : (
            products.map((product) => (
              <article
                key={String(product._id)}
                className="glass-panel flex h-full flex-col px-5 py-4"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <h2 className="line-clamp-2 text-sm font-semibold text-slate-100">
                    {product.name}
                  </h2>
                  <span className="rounded-full bg-slate-800/80 px-2 py-1 text-[0.65rem] text-slate-300">
                    {product.category?.name ?? "Sans categorie"}
                  </span>
                </div>

                <p className="mb-4 line-clamp-3 text-xs text-slate-400">
                  {product.description}
                </p>

                <div className="mt-auto flex items-center justify-between">
                  <p className="text-sm font-semibold text-blue-300">
                    {Number(product.price ?? 0).toFixed(2)} EUR
                  </p>
                  <span
                    className={
                      Number(product.countInStock ?? 0) > 0
                        ? "text-[0.7rem] text-emerald-300"
                        : "text-[0.7rem] text-red-300"
                    }
                  >
                    {Number(product.countInStock ?? 0) > 0
                      ? `Stock: ${product.countInStock}`
                      : "Rupture"}
                  </span>
                </div>
              </article>
            ))
          )}
        </section>
      )}
    </main>
  );
}
