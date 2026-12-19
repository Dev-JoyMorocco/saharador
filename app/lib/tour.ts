/**
 * Lectura de los metafields de un viaje.
 *
 * Las claves están en TOUR_FIELDS_FRAGMENT (app/lib/fragments.ts). Los
 * lectores aceptan cualquier tipo habitual (texto, HTML, listas, rich text,
 * JSON o metaobjetos) para no perder texto sea cual sea el formato de origen.
 */
type MetaobjectField = {
  key: string;
  type: string;
  value?: string | null;
  references?: {nodes: Metaobject[]} | null;
};
type Metaobject = {fields?: MetaobjectField[]};
export type TourField = {
  type: string;
  value: string;
  reference?: Metaobject | null;
  references?: {nodes: Metaobject[]} | null;
} | null;

export type TourEntry = {title: string; body: string};

type RichNode = {
  type?: string;
  value?: string;
  level?: number;
  children?: RichNode[];
};

const TITLE_KEYS =
  /^(t[ií]tulo|title|nombre|name|pregunta|question|encabezado|heading)$/i;
const PREFIX_KEYS = /^(d[ií]a|day|n[uú]mero|number)$/i;
const DAY_LINE = /^\s*(d[ií]a|day|jour)\s*\d+/i;
const BULLET = /^\s*(?:[-–—•*✓✔✗✘]|\d+[.)])\s+/;

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

function isRichText(value: unknown): value is RichNode {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as RichNode).type === 'root'
  );
}

function inlineText(node: RichNode): string {
  if (node.type === 'text') return node.value ?? '';
  return (node.children ?? []).map(inlineText).join('');
}

/** Bloques de un documento rich text, en orden. */
function richBlocks(root: RichNode) {
  const blocks: Array<{heading: boolean; text: string}> = [];
  const visit = (node: RichNode) => {
    if (node.type === 'root' || node.type === 'list') {
      node.children?.forEach(visit);
      return;
    }
    const nested = node.children?.filter((child) => child.type === 'list');
    const own = {
      ...node,
      children: node.children?.filter((child) => child.type !== 'list'),
    };
    const text = inlineText(own).trim();
    if (text) blocks.push({heading: node.type === 'heading', text});
    nested?.forEach(visit);
  };
  visit(root);
  return blocks;
}

const HTML_TAG = /<\/?[a-z][^>]*>/i;
const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

function decode(text: string) {
  return text.replace(
    /&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi,
    (match, dec?: string, hex?: string, name?: string) =>
      dec
        ? String.fromCodePoint(Number(dec))
        : hex
          ? String.fromCodePoint(parseInt(hex, 16))
          : (ENTITIES[name?.toLowerCase() ?? ''] ?? match),
  );
}

/** Bloques de un HTML sencillo. Sin DOM: también se ejecuta en el servidor. */
function htmlBlocks(html: string) {
  return html
    .replace(/<(h[1-6])\b[^>]*>/gi, '\u0000\u0001')
    .replace(/<\/?(?:h[1-6]|p|div|ul|ol|li|br|tr|section)\b[^>]*>/gi, '\u0000')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .split('\u0000')
    .map((part) => ({
      heading: part.startsWith('\u0001'),
      text: decode(part.replace('\u0001', '')).replace(/\s+/g, ' ').trim(),
    }))
    .filter(({text}) => text);
}

/** Cualquier valor → texto plano con saltos de línea. */
function plain(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^[[{]/.test(trimmed)) {
      const json = parseJson(trimmed);
      if (json !== undefined) return plain(json);
    }
    return HTML_TAG.test(trimmed)
      ? htmlBlocks(trimmed)
          .map(({text}) => text)
          .join('\n')
      : trimmed;
  }
  if (isRichText(value)) {
    return richBlocks(value)
      .map(({text}) => text)
      .join('\n');
  }
  if (Array.isArray(value)) return value.map(plain).filter(Boolean).join('\n');
  if (typeof value === 'object') {
    return Object.values(value).map(plain).filter(Boolean).join('\n');
  }
  return String(value as string | number | boolean);
}

function entryFromPairs(pairs: Array<[string, unknown]>): TourEntry {
  let title = '';
  let prefix = '';
  const body: string[] = [];
  for (const [key, raw] of pairs) {
    const text = plain(raw);
    if (!text) continue;
    if (!title && TITLE_KEYS.test(key)) title = text;
    else if (!prefix && PREFIX_KEYS.test(key))
      prefix = /^\d+$/.test(text) ? `Día ${text}` : text;
    else body.push(text);
  }
  return {
    title: [prefix, title].filter(Boolean).join(': '),
    body: body.join('\n'),
  };
}

function metaobjects(field: NonNullable<TourField>): Metaobject[] {
  // Un perfil que agrupa otras entradas (p. ej. una lista de preguntas).
  const profile = field.reference?.fields;
  if (profile?.some(({key, value}) => key === 'display' && value === 'false'))
    return [];
  const nested = profile?.flatMap(({references}) => references?.nodes ?? []);
  if (nested?.length) return nested;

  const nodes = field.references?.nodes ?? [];
  return nodes.length ? nodes : field.reference ? [field.reference] : [];
}

function metaobjectEntry(node: Metaobject) {
  return entryFromPairs(
    (node.fields ?? [])
      // Las referencias a archivos u otros objetos son ids, no texto.
      .filter(({type}) => !type.includes('reference'))
      .map(({key, value}) => [key, value]),
  );
}

export function readText(field?: TourField): string {
  if (!field) return '';
  const refs = metaobjects(field);
  if (refs.length) {
    return refs
      .map(metaobjectEntry)
      .map(({title, body}) => [title, body].filter(Boolean).join('\n'))
      .join('\n');
  }
  return plain(field.value);
}

export function readList(field?: TourField): string[] {
  if (!field) return [];
  return readText(field)
    .split(/\n+/)
    .map((line) => line.replace(BULLET, '').trim())
    .filter(Boolean);
}

/** Itinerario o preguntas: pares título + texto. */
export function readEntries(field?: TourField): TourEntry[] {
  if (!field) return [];
  const notEmpty = ({title, body}: TourEntry) => Boolean(title || body);

  const refs = metaobjects(field);
  if (refs.length) return refs.map(metaobjectEntry).filter(notEmpty);

  const json = /^\s*[[{]/.test(field.value)
    ? parseJson(field.value)
    : undefined;

  if (Array.isArray(json)) {
    return json
      .map((item: unknown) =>
        item && typeof item === 'object' && !isRichText(item)
          ? entryFromPairs(Object.entries(item))
          : splitLead(plain(item)),
      )
      .filter(notEmpty);
  }

  const blocks = isRichText(json)
    ? richBlocks(json)
    : HTML_TAG.test(field.value)
      ? htmlBlocks(field.value)
      : plain(field.value)
          .split(/\n+/)
          .map((text) => ({heading: false, text: text.trim()}))
          .filter(({text}) => text);

  const startsEntry = ({heading, text}: (typeof blocks)[number]) =>
    heading || DAY_LINE.test(text) || /^¿.+\?$/.test(text);

  const entries: TourEntry[] = [];
  for (const block of blocks) {
    const current = entries.at(-1);
    if (startsEntry(block)) entries.push({title: block.text, body: ''});
    else if (current)
      current.body = [current.body, block.text].filter(Boolean).join('\n');
    else entries.push({title: '', body: block.text});
  }
  return entries;
}

/** "Día 1: Llegada\nTexto" → título y cuerpo. */
function splitLead(text: string): TourEntry {
  const [first, ...rest] = text.split('\n');
  return rest.length
    ? {title: first, body: rest.join('\n')}
    : DAY_LINE.test(first)
      ? {title: first, body: ''}
      : {title: '', body: first};
}

/** "Día 1: Llegada a Fez" → {day: "Día 1", title: "Llegada a Fez"}. */
export function splitDay(title: string) {
  const match = title.match(
    /^\s*((?:d[ií]a|day|jour)\s*\d+(?:\s*[-–y&]\s*\d+)?)\s*[:.\-–—|]*\s*(.*)$/is,
  );
  return match ? {day: match[1], title: match[2]} : {day: '', title};
}

const TOUR_TYPES: Record<string, string> = {
  shared: 'Compartida',
  private: 'Privada',
  activity: 'Actividad',
};

/** El tipo de producto se guarda en inglés en Shopify. */
export function tourType(productType: string) {
  return TOUR_TYPES[productType.toLowerCase()] ?? productType;
}
