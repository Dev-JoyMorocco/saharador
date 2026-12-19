import test from 'node:test';
import assert from 'node:assert/strict';
import {readEntries, readList, readText, splitDay} from '../app/lib/tour.ts';
import {formatPrice, formatDate} from '../app/lib/format.ts';
import {isValidDeparture, getMinDate, shortLineId} from '../app/lib/booking.ts';

const words = (text) => text.match(/[\p{L}\p{N}]+/gu) ?? [];
const flat = (entries) =>
  entries.map(({title, body}) => `${title} ${body}`).join(' ');
const t = (value) => ({type: 'text', value});
const rich = (...children) => JSON.stringify({type: 'root', children});

test('ningún formato de itinerario pierde texto', () => {
  const source =
    'Nota previa. Día 1: Marrakech. Llegada y cena. Día 2: Atlas. Cruce del puerto.';
  const formats = {
    texto: {
      type: 'multi_line_text_field',
      value:
        'Nota previa.\nDía 1: Marrakech.\nLlegada y cena.\n\nDía 2: Atlas.\nCruce del puerto.',
    },
    rich: {
      type: 'rich_text_field',
      value: rich(
        {type: 'paragraph', children: [t('Nota '), t('previa.')]},
        {type: 'heading', level: 3, children: [t('Día 1: Marrakech.')]},
        {
          type: 'list',
          children: [{type: 'list-item', children: [t('Llegada y cena.')]}],
        },
        {type: 'heading', level: 3, children: [t('Día 2: Atlas.')]},
        {
          type: 'paragraph',
          children: [t('Cruce del '), {type: 'link', children: [t('puerto.')]}],
        },
      ),
    },
    json: {
      type: 'json',
      value: JSON.stringify([
        'Nota previa.',
        {titulo: 'Día 1: Marrakech.', descripcion: 'Llegada y cena.'},
        {titulo: 'Día 2: Atlas.', descripcion: 'Cruce del puerto.'},
      ]),
    },
    metaobjetos: {
      type: 'list.metaobject_reference',
      value: '["gid://1","gid://2","gid://3"]',
      references: {
        nodes: [
          {
            fields: [
              {
                key: 'texto',
                type: 'multi_line_text_field',
                value: 'Nota previa.',
              },
            ],
          },
          {
            fields: [
              {
                key: 'descripcion',
                type: 'multi_line_text_field',
                value: 'Llegada y cena.',
              },
              {key: 'dia', type: 'number_integer', value: '1'},
              {
                key: 'titulo',
                type: 'single_line_text_field',
                value: 'Marrakech.',
              },
              {
                key: 'imagen',
                type: 'file_reference',
                value: 'gid://shopify/MediaImage/1',
              },
            ],
          },
          {
            fields: [
              {
                key: 'titulo',
                type: 'single_line_text_field',
                value: 'Día 2: Atlas.',
              },
              {
                key: 'descripcion',
                type: 'rich_text_field',
                value: rich({
                  type: 'paragraph',
                  children: [t('Cruce del puerto.')],
                }),
              },
            ],
          },
        ],
      },
    },
  };
  for (const [name, field] of Object.entries(formats)) {
    const entries = readEntries(field);
    assert.equal(entries.length, 3, name);
    assert.deepEqual(words(flat(entries)), words(source), name);
  }
});

test('listas y texto', () => {
  const expected = ['Hotel con encanto', '4x4 con conductor'];
  for (const value of [
    '- Hotel con encanto\n- 4x4 con conductor',
    JSON.stringify(expected),
    rich({
      type: 'list',
      children: expected.map((v) => ({type: 'list-item', children: [t(v)]})),
    }),
  ])
    assert.deepEqual(readList({type: 'x', value}), expected);
  assert.equal(readText({type: 'number_integer', value: '5'}), '5');
  assert.deepEqual(readList(null), []);
});

test('preguntas frecuentes en texto plano', () => {
  assert.deepEqual(
    readEntries({
      type: 'x',
      value: '¿Hace frío?\nDe noche, sí.\n¿Hay wifi?\nEn los hoteles.',
    }),
    [
      {title: '¿Hace frío?', body: 'De noche, sí.'},
      {title: '¿Hay wifi?', body: 'En los hoteles.'},
    ],
  );
});

test('splitDay', () => {
  assert.deepEqual(splitDay('Día 3: Merzouga – Erg Chebbi'), {
    day: 'Día 3',
    title: 'Merzouga – Erg Chebbi',
  });
  assert.deepEqual(splitDay('Día 4-5 Fez'), {day: 'Día 4-5', title: 'Fez'});
  assert.deepEqual(splitDay('Llegada'), {day: '', title: 'Llegada'});
});

test('precios y fechas en español', () => {
  assert.equal(
    formatPrice({amount: '1140.0', currencyCode: 'EUR'}).replace(/\s/g, ' '),
    '1.140 €',
  );
  assert.equal(
    formatPrice({amount: '999.5', currencyCode: 'EUR'}).replace(/\s/g, ' '),
    '999,50 €',
  );
  assert.match(formatDate('2027-01-15'), /15 ene 2027/);
});

test('fecha de salida', () => {
  assert.equal(getMinDate(new Date('2026-12-31T10:00:00Z')), '2027-01-01');
  assert.ok(isValidDeparture('2027-01-01', '2027-01-01'));
  for (const bad of ['', '2026-12-31', '2027-02-31', '15/01/2027'])
    assert.ok(!isValidDeparture(bad, '2027-01-01'), bad);
  assert.equal(shortLineId('gid://shopify/CartLine/ab-12?cart=xyz'), 'ab-12');
});
