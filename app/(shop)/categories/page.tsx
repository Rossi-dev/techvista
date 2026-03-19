import Link from "next/link";
import { connectToDatabase } from "@/src/lib/db/connect";
import { Category } from "@/src/lib/db/models/Category";
import { Product } from "@/src/lib/db/models/Product";

export const dynamic = "force-dynamic";

interface CategoryCard {
  _id: unknown;
  name: string;
  description?: string;
}

interface CategoryCount {
  _id: unknown;
  count: number;
}

export default async function CategoriesPage() {
  let categories: CategoryCard[] = [];
  let countMap = new Map<string, number>();
  let dbUnavailable = false;

  try {
    await connectToDatabase();

    categories = (await Category.find().sort({ name: 1 }).lean()) as CategoryCard[];
    const productCounts = await Product.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);

    countMap = new Map(
      (productCounts as CategoryCount[]).map((item) => [
        String(item._id),
        item.count,
      ])
    );
  } catch {
    dbUnavailable = true;
  }

  return (
    <main className="space-y-6">
      <header className="glass-panel px-6 py-5">
        <h1 className="text-xl font-semibold text-slate-50">Categories</h1>
        <p className="text-xs text-slate-400">
          {dbUnavailable
            ? "Catalogue indisponible: configurez la variable MONGODB_URI pour charger les categories."
            : "Explorez nos univers produits et accedez rapidement aux articles qui vous interessent."}
        </p>
      </header>

      {!dbUnavailable && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.length === 0 ? (
            <article className="glass-panel col-span-full px-6 py-6 text-sm text-slate-400">
              Aucune categorie disponible pour le moment.
            </article>
          ) : (
            categories.map((category) => {
              const count = countMap.get(String(category._id)) ?? 0;
              return (
                <article
                  key={String(category._id)}
                  className="glass-panel flex h-full flex-col px-5 py-4"
                >
                  <h2 className="text-sm font-semibold text-slate-100">
                    {category.name}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-xs text-slate-400">
                    {category.description ?? "Categorie du catalogue TechVista."}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-4">
                    <span className="rounded-full bg-slate-800/80 px-2 py-1 text-[0.65rem] text-slate-300">
                      {count} produit{count > 1 ? "s" : ""}
                    </span>
                    <Link
                      href="/products"
                      className="text-[0.7rem] font-medium text-blue-300 hover:text-blue-200"
                    >
                      Voir les produits
                    </Link>
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}
    </main>
  );
}
