type MoneyLike = {amount?: string; currencyCode?: string};

/** 1140 → "1.140 €". `useGrouping: true` obliga a poner el punto de millar. */
export function formatPrice({amount = '0', currencyCode = 'EUR'}: MoneyLike) {
  const value = Number(amount);
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: currencyCode,
    useGrouping: true,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

/** "2027-01-15" → "15 ene 2027". Si no es una fecha ISO, devuelve el texto. */
export function formatDate(
  iso: string,
  options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  },
) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('es-ES', {...options, timeZone: 'UTC'}).format(
    date,
  );
}
