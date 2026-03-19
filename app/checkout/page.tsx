import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/src/lib/auth/options";
import { CheckoutFlow } from "./CheckoutFlow";

export default async function CheckoutPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login?callbackUrl=/checkout");
  }

  return (
    <main className="container-page">
      <CheckoutFlow />
    </main>
  );
}

