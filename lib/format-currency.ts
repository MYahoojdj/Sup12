export function formatPkr(value: number | string, options?: { showPlus?: boolean }) {
  const amount = Number(value);
  const safeAmount = Number.isFinite(amount) ? amount : 0;

  return `PKR ${safeAmount.toLocaleString("en-PK", {
    maximumFractionDigits: 2,
    signDisplay: options?.showPlus ? "always" : "auto",
  })}`;
}
