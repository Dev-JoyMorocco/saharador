import type {TourEntry} from '~/lib/tour';

/**
 * Lugares que aparecen en los itinerarios, con sus coordenadas reales
 * [latitud, longitud]. Para añadir una parada al mapa, añádela aquí.
 */
const PLACES: Array<[name: string, pattern: RegExp, lat: number, lon: number]> =
  [
    ['Marrakech', /marrakech/i, 31.63, -7.99],
    ['Agafay', /agafay/i, 31.45, -8.2],
    ['Essaouira', /essaouira|mogador/i, 31.51, -9.77],
    ['Cascadas de Ouzoud', /ouzoud/i, 32.01, -6.72],
    ['Valle del Ourika', /ourika/i, 31.35, -7.76],
    ['Ait Ben Haddou', /a[iï]t ben ?haddou/i, 31.05, -7.13],
    ['Ouarzazate', /ouarzazate/i, 30.93, -6.94],
    ['Skoura', /skoura/i, 31.06, -6.56],
    ['Valle del Dades', /dades/i, 31.45, -5.97],
    ['Tinghir', /tinghir|todra|todgha/i, 31.52, -5.53],
    ['Erfoud', /erfoud/i, 31.44, -4.23],
    ['Rissani', /rissani/i, 31.28, -4.27],
    ['Merzouga', /merzouga|erg chebbi/i, 31.1, -4.01],
    ['Midelt', /midelt/i, 32.68, -4.73],
    ['Azrou', /azrou/i, 33.43, -5.22],
    ['Ifrane', /ifrane/i, 33.53, -5.11],
    ['Fez', /\bfez\b/i, 34.03, -5.0],
    ['Volubilis', /volubilis/i, 34.07, -5.55],
    ['Chefchaouen', /chefchaouen/i, 35.17, -5.26],
    ['Casablanca', /casablanca/i, 33.57, -7.59],
    ['Agdz', /agdz/i, 30.7, -6.45],
    ['Zagora', /zagora/i, 30.33, -5.84],
    ['Erg Chigaga', /ch[ei]gaga/i, 29.85, -6.25],
    ['Foum Zguid', /foum zguid/i, 30.08, -6.87],
  ];

export type Stop = {name: string; lat: number; lon: number};

/** Lugares de un texto, en el orden en que se nombran. */
function placesIn(text: string): Stop[] {
  return PLACES.flatMap(([name, pattern, lat, lon]) => {
    const at = text.search(pattern);
    return at < 0 ? [] : [{at, name, lat, lon}];
  })
    .sort((a, b) => a.at - b.at)
    .map(({name, lat, lon}) => ({name, lat, lon}));
}

/**
 * Paradas de la ruta según los títulos del itinerario. Devuelve una lista
 * vacía si hay menos de dos: una ruta de un punto no se puede dibujar.
 */
export function routeStops(
  origin: string,
  destination: string,
  itinerary: TourEntry[],
): Stop[] {
  const named = itinerary.flatMap(({title}) => placesIn(title));
  const stops = [...placesIn(origin), ...named];
  // El destino solo se añade si ningún título lo menciona.
  for (const stop of placesIn(destination))
    if (!stops.some(({name}) => name === stop.name)) stops.push(stop);
  const route = stops.filter(
    ({name}, index) => name !== stops[index - 1]?.name,
  );
  return new Set(route.map(({name}) => name)).size > 1 ? route : [];
}
