// Comprueba los lectores contra la exportación real. La carpeta exports/ no se
// sube a git; sin ella, la prueba se omite.
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {readEntries, readList, readText, splitDay} from '../app/lib/tour.ts';

const DIR = new URL('../exports/marruecosatumedida/', import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(name, DIR), 'utf8'));
const words = (text) => text.match(/[\p{L}\p{N}]+/gu) ?? [];
const htmlWords = (html) => words(html.replace(/<[^>]+>/g, ' '));
const flat = (entries) =>
  entries.map(({title, body}) => `${title} ${body}`).join(' ');

test(
  'ningún viaje exportado pierde texto',
  {skip: !existsSync(new URL('products.json', DIR))},
  () => {
    const products = read('products.json');
    const metaobjects = new Map(read('metaobjects.json').map((m) => [m.id, m]));
    let checked = 0;
    for (const {handle, metafields} of products) {
      const field = (namespace, key) =>
        metafields.nodes.find(
          (m) => m.namespace === namespace && m.key === key,
        );

      for (const key of [
        'Highlights',
        'Included',
        'Not_Included',
        'Things_to_know',
      ]) {
        const source = field('description', key);
        if (!source) continue;
        const items = readList(source);
        assert.deepEqual(
          words(items.join(' ')),
          htmlWords(source.value),
          `${handle} ${key}`,
        );
        assert.equal(
          new Set(items).size,
          items.length,
          `${handle} ${key}: repetidos`,
        );
        checked++;
      }

      const itinerary = field('description', 'Itinerary');
      const entries = readEntries(itinerary);
      assert.deepEqual(
        words(flat(entries)),
        htmlWords(itinerary.value),
        handle,
      );
      assert.equal(
        entries.length,
        itinerary.value.match(/<h3/g).length,
        handle,
      );
      assert.equal(
        entries.filter(({title}) => splitDay(title).day).length,
        (itinerary.value.match(/daystag/g) ?? []).length,
        `${handle}: días`,
      );
      for (const key of ['duration', 'from', 'to_'])
        assert.ok(readText(field('details', key)), `${handle} ${key}`);
      checked++;

      const faqs = field('custom', 'faqs');
      if (faqs) {
        const profile = metaobjects.get(faqs.value);
        const ids = JSON.parse(
          profile.fields.find(({key}) => key === 'faqs_list').value,
        );
        const reference = {
          fields: profile.fields.map((f) =>
            f.key === 'faqs_list'
              ? {
                  ...f,
                  references: {nodes: ids.map((id) => metaobjects.get(id))},
                }
              : f,
          ),
        };
        const list = readEntries({...faqs, reference});
        assert.equal(list.length, ids.length, handle);
        assert.ok(
          list.every(({title, body}) => title && body),
          handle,
        );
        checked++;
      }
    }
    assert.ok(checked >= products.length * 4);
  },
);
