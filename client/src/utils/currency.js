export const FREE_SHIPPING_THRESHOLD = 2999;
export const STANDARD_DELIVERY_FEE = 149;
export const GST_RATE = 0.12;

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(amount) {
  const value = Math.round(Number(amount) || 0);
  return inrFormatter.format(value);
}
