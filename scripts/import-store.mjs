#!/usr/bin/env node
/**
 * Copia el contenido exportado a la tienda de destino.
 *
 *   node scripts/import-store.mjs           simulacro: no contacta con ninguna tienda
 *   node scripts/import-store.mjs --write   crea el contenido
 *
 * Solo crea: nunca modifica ni borra nada existente, ni publica en ningún
 * canal. Anota cada elemento creado en exports/import-state.json, así que se
 * puede repetir tras un fallo. Se detiene si un identificador previsto ya
 * existe en la tienda y no lo creó este script.
 */
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, rmSync, writeFileSync} from 'node:fs';

const STORE = 'saharador-y41wgncg.myshopify.com';
const VERSION = '2026-10';
const WRITE = process.argv.includes('--write');
const ROOT = new URL('../', import.meta.url);
const path = (name) => new URL(name, ROOT).pathname;
const read = (name) =>
  JSON.parse(readFileSync(path(`exports/marruecosatumedida/${name}.json`)));

/* ---------- Qué se copia ---------- */

// Solo lo que lee la web. Quedan fuera los alojamientos (valoraciones sin
// verificar), los mapas (varios erróneos) y los campos de 1 a 3 viajes.
const TYPES = ['camp_type', 'trip_faqs', 'trip_faqs_profile'];
const FIELDS = [
  'details.duration',
  'details.from',
  'details.to_',
  'details.regimen',
  'details.base_price',
  'details.base_price_person',
  'description.Highlights',
  'description.Itinerary',
  'description.Included',
  'description.Not_Included',
  'description.Things_to_know',
  'custom.faqs',
];
const BRAND = 'Saharador';
const OLD_BRAND = /marruecos a tu medida/gi;
const keyOf = ({namespace, key}) => `${namespace}.${key}`;
const rebrand = (text) => (text ?? '').replace(OLD_BRAND, BRAND);

/** Quita de los textos para buscadores lo que aún no está confirmado. */
export function cleanSeo(text) {
  if (!text) return undefined;
  const clean = rebrand(text)
    .replace(
      /[\s|–.-]*\bMejor precio( garantizado)?( y cancelaci[oó]n gratuita)?\b/gi,
      '',
    )
    .replace(/,? con cancelaci[oó]n gratuita/gi, '')
    .replace(/[\s|–.-]*\bcancelaci[oó]n gratuita\b/gi, '')
    .replace(/\s*\|\s*(Solo )?\d+\s*€/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/(\.\s*)+$/, '.')
    .trim();
  return clean || undefined;
}
const seo = ({title, description} = {}) => ({
  title: cleanSeo(title),
  description: cleanSeo(description),
});

const definitions = read('metaobject-definitions').filter(({type}) =>
  TYPES.includes(type),
);
const fieldDefinitions = read('metafield-definitions').filter(
  (d) => d.ownerType === 'PRODUCT' && FIELDS.includes(keyOf(d)),
);
const entries = TYPES.flatMap((type) =>
  read('metaobjects').filter((m) => m.type === type),
);
const products = read('products');
const collections = read('collections').filter(
  ({handle}) => handle !== 'frontpage',
);
// Las páginas de origen sin texto no se copian.
const pages = read('pages').filter(({body}) => body.length > 100);
const galleryIds = new Set(
  entries
    .flatMap(({fields}) => fields)
    .filter(({type, value}) => value && type === 'list.file_reference')
    .flatMap(({value}) => JSON.parse(value)),
);
const files = read('files').filter(({id}) => galleryIds.has(id));

/* ---------- Estado y API ---------- */

const STATE = path('exports/import-state.json');
const state = WRITE && existsSync(STATE) ? JSON.parse(readFileSync(STATE)) : {};
const record = (key, id) => {
  state[key] = id;
  if (WRITE) writeFileSync(STATE, JSON.stringify(state, null, 2));
};

function call(operation, variables, mutation = true) {
  const input = path('exports/.variables.json');
  const output = path('exports/.result.json');
  writeFileSync(input, JSON.stringify(variables));
  rmSync(output, {force: true});
  execFileSync(
    'npx',
    [
      ...['--no-install', 'shopify', 'store', 'execute', '--store', STORE],
      ...['--version', VERSION, '--json', '--output-file', output],
      ...['--query-file', path(`scripts/import/${operation}.graphql`)],
      ...['--variable-file', input],
      ...(mutation ? ['--allow-mutations'] : []),
    ],
    {cwd: path('.'), stdio: 'pipe'},
  );
  const json = JSON.parse(readFileSync(output));
  rmSync(input);
  rmSync(output);
  return json.data ?? json;
}

/** Id de un elemento que ya llegó a crearse, o undefined. */
function findExisting(kind, {handle, type}) {
  if (!handle) throw new Error('Comprobar a mano antes de repetir');
  for (let attempt = 1; ; attempt++) {
    try {
      const found = call(
        'lookup',
        {
          handle,
          metaobject: {type: type ?? 'trip_faqs', handle},
          query: `handle:${handle}`,
        },
        false,
      )[kind];
      return found?.nodes
        ? found.nodes.find((node) => node.handle === handle)?.id
        : found?.id;
    } catch (error) {
      if (attempt > 5) throw error;
      execFileSync('sleep', [String(5 * attempt)]);
    }
  }
}

const counts = {};
function create(kind, key, operation, variables, pick) {
  const stateKey = `${kind}:${key}`;
  if (state[stateKey]) return state[stateKey];
  counts[kind] = (counts[kind] ?? 0) + 1;
  if (!WRITE) {
    record(stateKey, `nuevo:${stateKey}`);
    return state[stateKey];
  }
  let result;
  for (let attempt = 1; !result; attempt++) {
    try {
      result = call(operation, variables)[operation];
    } catch (error) {
      const message = String(error.stderr ?? error);
      if (!/network error|ECONN|ETIMEDOUT|socket/i.test(message) || attempt > 5)
        throw new Error(`${stateKey}: ${message.slice(-700)}`);
      // La petición pudo llegar a Shopify: se busca antes de repetirla.
      console.warn(`conexión perdida en ${stateKey}, intento ${attempt}`);
      execFileSync('sleep', [String(5 * attempt)]);
      const id = findExisting(kind, Object.values(variables)[0]);
      if (id) {
        record(stateKey, id);
        return id;
      }
    }
  }
  const node = pick(result);
  // Shopify puede crear el recurso y devolver errores a la vez: se anota
  // antes de detenerse, para no duplicarlo al repetir.
  if (node?.id) record(stateKey, node.id);
  if (result.userErrors.length || !node?.id)
    throw new Error(`${stateKey}: ${JSON.stringify(result.userErrors)}`);
  console.log('creado', stateKey);
  return node.id;
}

/** Sustituye los ids de origen por los nuevos. */
function remap(value, kinds) {
  return value?.replace(/gid:\/\/shopify\/\w+\/\d+/g, (id) => {
    for (const kind of kinds)
      if (state[`${kind}:${id}`]) return state[`${kind}:${id}`];
    throw new Error(`Referencia sin copiar: ${id}`);
  });
}
const validationsOf = (list) =>
  list.map(({name, value}) => ({
    name,
    value: name.startsWith('metaobject_definition')
      ? remap(value, ['definicion'])
      : value,
  }));

/* ---------- Comprobación previa ---------- */

if (WRITE) {
  const now = call('preflight', {type: 'trip_faqs'}, false);
  if (now.shop.myshopifyDomain !== STORE) throw new Error('Tienda equivocada');
  const clashes = [
    ...[
      ['producto', products, now.products],
      ['coleccion', collections, now.collections],
      ['pagina', pages, now.pages],
    ].flatMap(([kind, planned, {nodes}]) =>
      planned
        .filter(
          ({id, handle}) =>
            !state[`${kind}:${id}`] &&
            nodes.some((node) => node.handle === handle),
        )
        .map(({handle}) => `${kind} ${handle}`),
    ),
    ...definitions
      .filter(
        ({id, type}) =>
          !state[`definicion:${id}`] &&
          now.metaobjectDefinitions.nodes.some((node) => node.type === type),
      )
      .map(({type}) => `definicion ${type}`),
    ...fieldDefinitions
      .filter(
        (d) =>
          !state[`campo:${d.id}`] &&
          now.metafieldDefinitions.nodes.some((n) => keyOf(n) === keyOf(d)),
      )
      .map((d) => `campo ${keyOf(d)}`),
  ];
  if (clashes.length)
    throw new Error(
      `Ya existen y no son de este script:\n${clashes.join('\n')}`,
    );
}

/* ---------- Creación ---------- */

for (const d of definitions) {
  create(
    'definicion',
    d.id,
    'metaobjectDefinitionCreate',
    {
      definition: {
        type: d.type,
        name: d.name,
        description: d.description || undefined,
        displayNameKey: d.displayNameKey,
        access: {storefront: 'PUBLIC_READ'},
        capabilities: d.capabilities,
        fieldDefinitions: d.fieldDefinitions.map((f) => ({
          key: f.key,
          name: f.name,
          description: f.description || undefined,
          required: f.required,
          type: f.type.name,
          validations: validationsOf(f.validations),
        })),
      },
    },
    ({metaobjectDefinition}) => metaobjectDefinition,
  );
}

for (const d of fieldDefinitions) {
  create(
    'campo',
    d.id,
    'metafieldDefinitionCreate',
    {
      definition: {
        namespace: d.namespace,
        key: d.key,
        name: d.name,
        description: d.description || undefined,
        ownerType: d.ownerType,
        type: d.type.name,
        validations: validationsOf(d.validations),
        access: {storefront: 'PUBLIC_READ'},
      },
    },
    ({createdDefinition}) => createdDefinition,
  );
}

for (const f of files) {
  create(
    'archivo',
    f.id,
    'fileCreate',
    {
      files: [
        {
          originalSource: f.image.url,
          alt: f.alt || undefined,
          contentType: 'IMAGE',
        },
      ],
    },
    (result) => result.files?.[0],
  );
}

for (const m of entries) {
  create(
    'entrada',
    m.id,
    'metaobjectCreate',
    {
      metaobject: {
        type: m.type,
        handle: m.handle,
        capabilities: m.capabilities?.publishable
          ? {publishable: {status: m.capabilities.publishable.status}}
          : undefined,
        fields: m.fields
          .filter(({value}) => value !== null)
          .map(({key, type, value}) => ({
            key,
            value: type.includes('reference')
              ? remap(value, ['entrada', 'archivo'])
              : rebrand(value),
          })),
      },
    },
    ({metaobject}) => metaobject,
  );
}

for (const p of products) {
  create(
    'producto',
    p.id,
    'productSet',
    {
      input: {
        handle: p.handle,
        title: p.title,
        status: p.status,
        descriptionHtml: rebrand(p.descriptionHtml),
        productType: p.productType,
        vendor: BRAND,
        // Etiqueta de una app que la tienda nueva no tiene.
        tags: p.tags.filter((tag) => tag !== 'STOQ-preorder'),
        seo: seo(p.seo),
        files: p.media.nodes.map(({alt, image}) => ({
          originalSource: image.url,
          alt: alt || undefined,
          contentType: 'IMAGE',
        })),
        productOptions: p.options.map(({name, position, optionValues}) => ({
          name,
          position,
          values: optionValues.map((value) => ({name: value.name})),
        })),
        variants: p.variants.nodes.map((v) => ({
          position: v.position,
          price: v.price,
          compareAtPrice: v.compareAtPrice ?? undefined,
          taxable: v.taxable,
          inventoryPolicy: v.inventoryPolicy,
          // Un viaje no se envía ni tiene existencias.
          inventoryItem: {tracked: false, requiresShipping: false},
          optionValues: v.selectedOptions.map(({name, value}) => ({
            optionName: name,
            name: value,
          })),
        })),
        metafields: p.metafields.nodes
          .filter((m) => FIELDS.includes(keyOf(m)))
          .map(({namespace, key, type, value}) => ({
            namespace,
            key,
            type,
            value: type.includes('reference')
              ? remap(value, ['entrada'])
              : rebrand(value),
          })),
      },
    },
    ({product}) => product,
  );
}

for (const c of collections) {
  create(
    'coleccion',
    c.id,
    'collectionCreate',
    {
      input: {
        handle: c.handle,
        title: c.title,
        descriptionHtml: rebrand(c.descriptionHtml),
        sortOrder: c.sortOrder,
        seo: seo(c.seo),
        // Sin imagen: las 9 de origen ya no existen (404). La web usa la foto
        // del primer viaje.
        ...(c.ruleSet
          ? {ruleSet: c.ruleSet}
          : {
              products: c.products.nodes.map(({id}) => state[`producto:${id}`]),
            }),
      },
    },
    ({collection}) => collection,
  );
}

for (const p of pages) {
  create(
    'pagina',
    p.id,
    'pageCreate',
    {
      page: {
        handle: p.handle,
        title: p.title,
        body: rebrand(p.body),
        isPublished: p.isPublished,
      },
    },
    ({page}) => page,
  );
}

console.log(WRITE ? 'Creado:' : 'Simulacro, se crearía:', counts);
if (!WRITE) {
  console.log(
    'variantes',
    products.reduce((n, p) => n + p.variants.nodes.length, 0),
  );
  console.log(
    'fotos de viajes',
    products.reduce((n, p) => n + p.media.nodes.length, 0),
  );
  if (process.argv.includes('--seo'))
    for (const x of [...products, ...collections]) console.log(seo(x.seo));
}
