import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/src/lib/auth/options";
import { connectToDatabase } from "@/src/lib/db/connect";
import { Category } from "@/src/lib/db/models/Category";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

async function createCategory(formData: FormData) {
  "use server";

  const session = await getServerSession(authOptions);
  const user = session?.user as any | undefined;
  if (!user || user.role !== "admin") {
    throw new Error("Non autorisé");
  }

  const name = (formData.get("name") as string | null) ?? "";
  const image = (formData.get("image") as string | null) ?? "";
  const description = (formData.get("description") as string | null) ?? "";

  if (!name) {
    throw new Error("Nom requis");
  }

  await connectToDatabase();

  const slug = slugify(name);

  await Category.create({
    name,
    slug,
    image: image || undefined,
    description: description || undefined,
  });

  revalidatePath("/admin/categories");
}

export default async function AdminCategoriesPage() {
  await connectToDatabase();
  const categories = await Category.find().sort({ name: 1 }).lean();

  return (
    <div className="space-y-6 text-xs text-slate-300">
      <header>
        <h1 className="text-lg font-semibold text-slate-50">Catégories</h1>
        <p className="text-xs text-slate-400">
          Organiser votre catalogue par familles de produits.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.2fr),minmax(0,1.8fr)]">
        <section className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-100">
            Créer une catégorie
          </h2>
          <form action={createCategory} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[0.7rem] text-slate-300">Nom *</label>
              <input
                name="name"
                type="text"
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[0.7rem] text-slate-300">
                Image (URL)
              </label>
              <input
                name="image"
                type="url"
                placeholder="https://res.cloudinary.com/..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[0.7rem] text-slate-300">
                Description
              </label>
              <textarea
                name="description"
                rows={3}
                className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
              />
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex items-center justify-center rounded-full bg-blue-600 px-4 py-2 text-[0.7rem] font-medium text-white shadow-lg shadow-blue-600/40 transition hover:bg-blue-500"
            >
              Créer la catégorie
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-100">
            Liste des catégories
          </h2>
          {categories.length === 0 ? (
            <p className="text-xs text-slate-500">
              Aucune catégorie pour le moment.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-[0.7rem]">
                <thead>
                  <tr className="border-b border-slate-800 text-left text-slate-400">
                    <th className="px-2 py-2 font-normal">Nom</th>
                    <th className="px-2 py-2 font-normal">Slug</th>
                    <th className="px-2 py-2 font-normal">Image</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat: any) => (
                    <tr
                      key={cat._id.toString()}
                      className="border-b border-slate-900/60 last:border-0"
                    >
                      <td className="px-2 py-2 text-slate-100">{cat.name}</td>
                      <td className="px-2 py-2 text-slate-400">{cat.slug}</td>
                      <td className="px-2 py-2 text-slate-500">
                        {cat.image ? "Oui" : "–"}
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

