/**
 * Reglas de reserva.
 * - El precio de la variante es el TOTAL del grupo: la cantidad es siempre 1.
 * - La fecha de salida viaja como atributo de la línea del carrito.
 */
export const DATE_ATTRIBUTE = 'Fecha de salida';
/** Parámetro de /products/:handle que indica qué línea se está editando. */
export const EDIT_PARAM = 'linea';

type Attribute = {key: string; value?: string | null};

export function getDeparture(attributes?: Attribute[] | null) {
  return attributes?.find(({key}) => key === DATE_ATTRIBUTE)?.value ?? '';
}

/** Primera fecha reservable: mañana (UTC), en formato YYYY-MM-DD. */
export function getMinDate(now = new Date()) {
  const date = new Date(now);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function isValidDeparture(value: string, minDate = getMinDate()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    value >= minDate
  );
}

/** "gid://shopify/CartLine/<uuid>?cart=…" → "<uuid>", apto para una URL. */
export function shortLineId(id: string) {
  return id.split('/').pop()!.split('?')[0];
}
