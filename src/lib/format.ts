export function money(value: string | number, currency: string, decimals = 0) {
  return new Intl.NumberFormat('es-VE', { style: 'currency', currency, minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(Number(value));
}

/** Convierte USD a VES usando enteros para evitar errores de punto flotante. */
export function vesEquivalent(amount: string | number, rate: string): string {
  const parse = (value: string) => {
    const [whole, fraction = ''] = value.split('.');
    return { integer: BigInt(whole + fraction), scale: fraction.length };
  };
  const a = parse(String(amount));
  const r = parse(rate);
  const divisor = 10n ** BigInt(a.scale + r.scale);
  const cents = (a.integer * r.integer * 100n + divisor / 2n) / divisor;
  const whole = (cents / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Bs. ${whole},${(cents % 100n).toString().padStart(2, '0')}`;
}

/** Total con impuestos, redondeado a céntimos como lo cobra el folio. */
export function withTax(amount: string | number, taxRate: string | number) {
  return Math.round(Number(amount) * (1 + Number(taxRate) / 100) * 100) / 100;
}

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function shortDate(iso: string) {
  return new Intl.DateTimeFormat('es-VE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`)).replace(/\./g, '');
}

export function mapsUrl(parts: (string | null | undefined)[]) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.filter(Boolean).join(', '))}`;
}

export function mapsEmbedUrl(parts: (string | null | undefined)[]) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(parts.filter(Boolean).join(', '))}&output=embed`;
}
