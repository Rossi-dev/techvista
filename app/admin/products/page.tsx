import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/src/lib/auth/options";
import { connectToDatabase } from "@/src/lib/db/connect";
import { Product } from "@/src/lib/db/models/Product";
import { Category } from "@/src/lib/db/models/Category";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

async function createProduct(formData: FormData) {
  "use server";

  const session = await getServerSession(authOptions);
  const user = session?.user as any | undefined;
  if (!user || user.role !== "admin") {
    throw new Error("Non autorisé");
  }

  const name = (formData.get("name") as string | null) ?? "";
  const price = Number(formData.get("price") ?? 0);
  const categoryId = (formData.get("categoryId") as string | null) ?? "";
  const stock = Number(formData.get("stock") ?? 0);
  const imageUrl = (formData.get("imageUrl") as string | null) ?? "";
  const brand = (formData.get("brand") as string | null) ?? "";

  if (!name || !categoryId || !price) {
    throw new Error("Champs requis manquants");
  }

  await connectToDatabase();

  const slug = slugify(name);

  await Product.create({
    name,
    slug,
    price,
    category: categoryId,
    countInStock: stock,
    brand: brand || undefined,
    description: "Description à compléter.",
    images: imageUrl
      ? [
          {
            url: imageUrl,
            alt: name,
          },
        ]
      : [],
  });

  revalidatePath("/admin/products");
}

export default async function AdminProductsPage() {
  await connectToDatabase();

  const [products, categories] = await Promise.all([
    Product.find().populate("category").sort({ createdAt: -1 }).limit(50).lean(),
    Category.find().sort({ name: 1 }).lean(),
  ]);

  return (
    <div className="space-y-6 text-xs text-slate-300">
      <header>
        <h1 className="text-lg font-semibold text-slate-50">Produits</h1>
        <p className="text-xs text-slate-400">
          Gérer le catalogue : création de nouveaux produits et vue d&apos;ensemble.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.2fr),minmax(0,1.8fr)]">
        <section className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-100">
            Ajouter un produit
          </h2>
          <form action={createProduct} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[0.7rem] text-slate-300">Nom *</label>
              <input
                name="name"
                type="text"
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[0.7rem] text-slate-300">Prix (€) *</label>
                <input
                  name="price"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[0.7rem] text-slate-300">
                  Stock initial
                </label>
                <input
                  name="stock"
                  type="number"
                  min="0"
                  defaultValue={0}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[0.7rem] text-slate-300">Catégorie *</label>
              <select
                name="categoryId"
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
              >
                <option value="">Sélectionner...</option>
                {categories.map((cat: any) => (
                  <option key={cat._id.toString()} value={cat._id.toString()}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[0.7rem] text-slate-300">
                Image principale (URL)
              </label>
              <input
                name="imageUrl"
                type="url"
                placeholder="https://res.cloudinary.com/..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[0.7rem] text-slate-300">Marque</label>
              <input
                name="brand"
                type="text"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
              />
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex items-center justify-center rounded-full bg-blue-600 px-4 py-2 text-[0.7rem] font-medium text-white shadow-lg shadow-blue-600/40 transition hover:bg-blue-500"
            >
              Créer le produit
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-100">
            Derniers produits
          </h2>
          {products.length === 0 ? (
            <p className="text-xs text-slate-500">
              Aucun produit pour le moment.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-[0.7rem]">
                <thead>
                  <tr className="border-b border-slate-800 text-left text-slate-400">
                    <th className="px-2 py-2 font-normal">Nom</th>
                    <th className="px-2 py-2 font-normal">Catégorie</th>
                    <th className="px-2 py-2 font-normal">Prix</th>
                    <th className="px-2 py-2 font-normal">Stock</th>
                    <th className="px-2 py-2 font-normal">Créé le</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p: any) => (
                    <tr
                      key={p._id.toString()}
                      className="border-b border-slate-900/60 last:border-0"
                    >
                      <td className="px-2 py-2 text-slate-100">{p.name}</td>
                      <td className="px-2 py-2 text-slate-400">
                        {p.category?.name ?? "–"}
                      </td>
                      <td className="px-2 py-2">
                        {p.price.toFixed(2)} €
                      </td>
                      <td className="px-2 py-2">
                        <span
                          className={
                            p.countInStock < 5
                              ? "text-amber-300"
                              : "text-emerald-300"
                          }
                        >
                          {p.countInStock}
                        </span>
                      </td>
                      <td className="px-2 py-2 text-slate-500">
                        {new Date(p.createdAt).toLocaleDateString("fr-FR")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

