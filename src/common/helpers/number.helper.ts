function toStripeAmount(amount: number): number {
  return Math.round(amount * 100);
}
const parseMoney = (val: any): number => {
  if (!val) return 0;

  if (typeof val === 'number') return val;

  const normalized = String(val).replace(/\./g, '').replace(/,/g, '.');

  return Number(normalized) || 0;
};

export const numberHelper = {
  toStripeAmount,
  parseMoney,
};
