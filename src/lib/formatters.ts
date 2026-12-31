const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const DATE_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

export function formatInr(amount: number): string {
  return INR_FORMATTER.format(amount);
}

export function formatInrCompact(amount: number): string {
  if (amount >= 1e7) {
    const crores = amount / 1e7;
    return `₹${crores % 1 === 0 ? crores.toFixed(0) : crores.toFixed(2)} Cr`;
  }
  if (amount >= 1e5) {
    const lakhs = amount / 1e5;
    return `₹${lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(1)} L`;
  }
  return formatInr(amount);
}

export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return DATE_FORMATTER.format(new Date(Date.UTC(year, month - 1, day)));
}

export function yearsSince(isoDate: string): number {
  const year = Number(isoDate.slice(0, 4));
  if (!year) return 0;
  return Math.max(0, new Date().getFullYear() - year);
}
