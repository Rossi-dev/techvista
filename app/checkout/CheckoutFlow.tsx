"use client";

import { useMemo, useState, FormEvent } from "react";
import Link from "next/link";
import { useCartStore } from "@/src/store/cartStore";

type Step = 0 | 1 | 2;

interface AddressForm {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export function CheckoutFlow() {
  const { items } = useCartStore();
  const [step, setStep] = useState<Step>(0);
  const [address, setAddress] = useState<AddressForm>({
    street: "",
    city: "",
    postalCode: "",
    country: "France",
  });
  const [addressError, setAddressError] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [loadingPayment, setLoadingPayment] = useState(false);

  const hasItems = items.length > 0;

  const itemsTotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.qty, 0),
    [items]
  );

  const shipping = 0;
  const taxes = 0;
  const grandTotal = itemsTotal + shipping + taxes;

  function handleNextFromAddress(e: FormEvent) {
    e.preventDefault();
    if (!address.street || !address.city || !address.postalCode || !address.country) {
      setAddressError("Merci de renseigner tous les champs obligatoires.");
      return;
    }
    setAddressError(null);
    setStep(1);
  }

  function handleNextFromPayment() {
    setStep(2);
  }

  async function handleConfirmAndPay() {
    if (!hasItems) {
      setPaymentError("Votre panier est vide.");
      return;
    }
    setPaymentError(null);
    setLoadingPayment(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            qty: i.qty,
          })),
          shippingAddress: {
            address: address.street,
            city: address.city,
            postalCode: address.postalCode,
            country: address.country,
          },
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message ?? "Erreur lors de la création du paiement.");
      }

      const data = await res.json();
      if (data.url) {
        window.location.href = data.url as string;
      } else {
        throw new Error("Réponse Stripe invalide.");
      }
    } catch (error: any) {
      setPaymentError(error.message ?? "Une erreur est survenue.");
    } finally {
      setLoadingPayment(false);
    }
  }

  if (!hasItems) {
    return (
      <section className="glass-panel px-8 py-8 text-center">
        <h1 className="mb-2 text-lg font-semibold text-slate-50">
          Votre panier est vide
        </h1>
        <p className="mb-4 text-xs text-slate-400">
          Ajoutez des produits à votre panier avant de finaliser votre commande.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center justify-center rounded-full bg-blue-600 px-4 py-2 text-xs font-medium text-white shadow-lg shadow-blue-600/40 transition hover:bg-blue-500"
        >
          Parcourir les produits
        </Link>
      </section>
    );
  }

  return (
    <section className="glass-panel px-8 py-8">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-50">
            Finaliser votre commande
          </h1>
          <p className="text-xs text-slate-400">
            3 étapes&nbsp;: adresse, paiement, puis résumé avant redirection vers
            Stripe.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[0.7rem] text-slate-300">
          <StepBadge label="Adresse" index={0} active={step === 0} done={step > 0} />
          <div className="h-px w-6 bg-slate-700" />
          <StepBadge label="Paiement" index={1} active={step === 1} done={step > 1} />
          <div className="h-px w-6 bg-slate-700" />
          <StepBadge label="Résumé" index={2} active={step === 2} done={false} />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[minmax(0,2fr),minmax(0,1.4fr)]">
        <div className="space-y-4">
          {step === 0 && (
            <form onSubmit={handleNextFromAddress} className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-100">
                Adresse de livraison
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs text-slate-300">Rue *</label>
                  <input
                    type="text"
                    value={address.street}
                    onChange={(e) =>
                      setAddress((prev) => ({ ...prev, street: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
                    placeholder="12 rue de la Photographie"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-300">Ville *</label>
                  <input
                    type="text"
                    value={address.city}
                    onChange={(e) =>
                      setAddress((prev) => ({ ...prev, city: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-300">Code postal *</label>
                  <input
                    type="text"
                    value={address.postalCode}
                    onChange={(e) =>
                      setAddress((prev) => ({
                        ...prev,
                        postalCode: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-300">Pays *</label>
                  <input
                    type="text"
                    value={address.country}
                    onChange={(e) =>
                      setAddress((prev) => ({ ...prev, country: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-xs text-slate-50 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
                    required
                  />
                </div>
              </div>
              {addressError && (
                <p className="text-[0.7rem] text-red-400">{addressError}</p>
              )}
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-full bg-blue-600 px-4 py-2 text-xs font-medium text-white shadow-lg shadow-blue-600/40 transition hover:bg-blue-500"
                >
                  Continuer vers le paiement
                </button>
              </div>
            </form>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-100">
                Méthode de paiement
              </h2>
              <div className="rounded-2xl border border-blue-600/60 bg-slate-950/50 px-4 py-3 text-xs text-slate-200">
                <p className="mb-1 font-medium text-slate-100">
                  Carte bancaire via Stripe
                </p>
                <p className="text-[0.7rem] text-slate-400">
                  Paiement 100% sécurisé. Vous serez redirigé vers l&apos;interface de
                  paiement Stripe pour saisir vos informations de carte bancaire.
                </p>
              </div>
              <div className="flex items-center justify-between text-[0.7rem] text-slate-400">
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="text-slate-400 hover:text-slate-200"
                >
                  ← Retour à l&apos;adresse
                </button>
                <button
                  type="button"
                  onClick={handleNextFromPayment}
                  className="rounded-full bg-blue-600 px-4 py-2 text-xs font-medium text-white shadow-lg shadow-blue-600/40 transition hover:bg-blue-500"
                >
                  Continuer vers le résumé
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-100">
                Résumé de la commande
              </h2>
              <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/50 p-4 text-xs text-slate-300">
                <div>
                  <p className="mb-1 text-[0.75rem] font-medium text-slate-200">
                    Adresse de livraison
                  </p>
                  <p>{address.street}</p>
                  <p>
                    {address.postalCode} {address.city}
                  </p>
                  <p>{address.country}</p>
                </div>
                <div className="h-px w-full bg-slate-800" />
                <div>
                  <p className="mb-1 text-[0.75rem] font-medium text-slate-200">
                    Articles ({items.length})
                  </p>
                  <ul className="space-y-1">
                    {items.map((item) => (
                      <li key={item.productId} className="flex justify-between">
                        <span className="text-slate-300">
                          {item.name}{" "}
                          <span className="text-slate-500">
                            × {item.qty}
                          </span>
                        </span>
                        <span className="text-slate-200">
                          {(item.price * item.qty).toFixed(2)} €
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              {paymentError && (
                <p className="text-[0.7rem] text-red-400">{paymentError}</p>
              )}
              <div className="flex items-center justify-between text-[0.7rem] text-slate-400">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-slate-400 hover:text-slate-200"
                >
                  ← Retour au paiement
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAndPay}
                  disabled={loadingPayment}
                  className="rounded-full bg-blue-600 px-4 py-2 text-xs font-medium text-white shadow-lg shadow-blue-600/40 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loadingPayment ? "Redirection vers Stripe..." : "Payer avec Stripe"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Récapitulatif panier à droite */}
        <aside className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/40 p-4 text-xs text-slate-300">
          <h2 className="mb-1 text-sm font-semibold text-slate-100">
            Récapitulatif
          </h2>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span>Sous-total</span>
              <span>{itemsTotal.toFixed(2)} €</span>
            </div>
            <div className="flex justify-between">
              <span>Livraison</span>
              <span>{shipping === 0 ? "Offerte" : `${shipping.toFixed(2)} €`}</span>
            </div>
            <div className="flex justify-between">
              <span>Taxes</span>
              <span>{taxes.toFixed(2)} €</span>
            </div>
            <div className="h-px w-full bg-slate-800" />
            <div className="flex justify-between text-[0.85rem] font-semibold text-slate-100">
              <span>Total TTC</span>
              <span>{grandTotal.toFixed(2)} €</span>
            </div>
          </div>
          <p className="mt-2 text-[0.7rem] text-slate-500">
            Le paiement est traité par Stripe. Aucune donnée de carte bancaire n&apos;est
            stockée sur TechVista.
          </p>
        </aside>
      </div>
    </section>
  );
}

interface StepBadgeProps {
  label: string;
  index: number;
  active: boolean;
  done: boolean;
}

function StepBadge({ label, index, active, done }: StepBadgeProps) {
  const base =
    "inline-flex items-center gap-1 rounded-full px-3 py-1 border text-[0.7rem]";
  const state = done
    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
    : active
    ? "border-blue-500/60 bg-blue-500/20 text-blue-200"
    : "border-slate-700 bg-slate-900/60 text-slate-400";

  return (
    <span className={`${base} ${state}`}>
      <span className="text-[0.65rem] opacity-80">{index + 1}.</span>
      {label}
    </span>
  );
}

