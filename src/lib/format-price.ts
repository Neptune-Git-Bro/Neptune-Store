/**
 * MarketHub stores money as whole kobo values.
 * 100 kobo = 1 naira.
 */
export function formatPrice(amountInKobo: number): string {
  if (!Number.isSafeInteger(amountInKobo) || amountInKobo < 0) {
    throw new Error("Price must be a non-negative whole number of kobo.");
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(amountInKobo / 100);
}
