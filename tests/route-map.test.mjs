import test from 'node:test';
import assert from 'node:assert/strict';
import {routeStops} from '../app/lib/route-map.ts';

const names = (...args) => routeStops(...args).map(({name}) => name);

test('la ruta sigue el orden del itinerario', () => {
  const itinerary = [
    {title: 'Día 1 Marrakech - Ait Benhaddou - Ouarzazate', body: 'Zagora'},
    {title: 'Día 2 Ouarzazate - Erg Chebbi', body: ''},
  ];
  assert.deepEqual(names('Marrakech', 'Merzouga', itinerary), [
    'Marrakech',
    'Ait Ben Haddou',
    'Ouarzazate',
    'Merzouga',
  ]);
});

test('sin dos lugares conocidos no hay mapa', () => {
  assert.deepEqual(names('Alojamiento en Marrakech', 'El palmeral', []), []);
});
