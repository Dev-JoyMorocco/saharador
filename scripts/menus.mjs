#!/usr/bin/env node
/**
 * Deja los menús `main-menu` y `footer` de la tienda con los enlaces del
 * diseño. Guarda antes una copia de los menús actuales en exports/.
 *
 *   node scripts/menus.mjs           simulacro
 *   node scripts/menus.mjs --write   aplica los cambios
 */
import {execFileSync} from 'node:child_process';
import {readFileSync, rmSync, writeFileSync} from 'node:fs';

const STORE = 'saharador-y41wgncg.myshopify.com';
const path = (name) => new URL(`../${name}`, import.meta.url).pathname;
const link = (title, url) => ({title, type: 'HTTP', url, items: []});
export const MENUS = [
  {
    handle: 'main-menu',
    title: 'Menú principal',
    items: [
      link('Viajes', '/collections'),
      link('Nosotros', '/pages/nosotros'),
    ],
  },
  {
    handle: 'footer',
    title: 'Menú del pie de página',
    items: [
      link('Contacto', '/pages/contacto'),
      link('Diario', '/blogs/diario'),
      link('Privacidad', '/policies/privacy-policy'),
    ],
  },
];

function call(operation, variables, mutation) {
  const output = path('exports/.result.json');
  execFileSync(
    'npx',
    [
      ...['--no-install', 'shopify', 'store', 'execute', '--store', STORE],
      ...['--version', '2026-10', '--json', '--output-file', output],
      ...['--query-file', path(`scripts/import/${operation}.graphql`)],
      ...['--variables', JSON.stringify(variables)],
      ...(mutation ? ['--allow-mutations'] : []),
    ],
    {cwd: path(''), stdio: 'pipe'},
  );
  const json = JSON.parse(readFileSync(output));
  rmSync(output);
  return json.data ?? json;
}

if (process.argv.includes('--write')) {
  const {nodes} = call('menus', {}).menus;
  writeFileSync(
    path('exports/menus-antes.json'),
    JSON.stringify(nodes, null, 2),
  );
  for (const {handle, title, items} of MENUS) {
    const current = nodes.find((menu) => menu.handle === handle);
    const operation = current ? 'menuUpdate' : 'menuCreate';
    const result = call(
      operation,
      current ? {id: current.id, title, items} : {handle, title, items},
      true,
    )[operation];
    if (result.userErrors.length)
      throw new Error(`${handle}: ${JSON.stringify(result.userErrors)}`);
    console.warn(operation, JSON.stringify(result.menu));
  }
} else {
  console.warn(JSON.stringify(MENUS, null, 2));
}
