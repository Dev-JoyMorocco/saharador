import type {Stop} from '~/lib/route-map';

const WIDTH = 600;
const HEIGHT = 360;
const PADDING = 48;
/** Grados mínimos visibles, para que una ruta corta conserve contexto. */
const MIN_SPAN = 2.2;

/** Litoral simplificado [latitud, longitud]: atlántico y mediterráneo. */
const COAST: Array<[number, number]> = [
  [27.95, -12.9],
  [28.5, -11.3],
  [29.38, -10.17],
  [30.42, -9.62],
  [30.63, -9.89],
  [31.51, -9.77],
  [32.3, -9.25],
  [32.75, -9.0],
  [33.26, -8.5],
  [33.61, -7.62],
  [34.03, -6.84],
  [34.8, -6.3],
  [35.19, -6.15],
  [35.79, -5.92],
  [35.88, -5.4],
  [35.6, -5.27],
  [35.22, -4.65],
  [35.25, -3.93],
  [35.22, -3.2],
  [35.4, -2.95],
  [35.08, -2.2],
];

export function RouteMap({stops}: {stops: Stop[]}) {
  // Una parada repetida (ida y vuelta) conserva un solo punto numerado.
  const points = stops.filter(
    ({name}, index) => stops.findIndex((stop) => stop.name === name) === index,
  );
  const lats = points.map(({lat}) => lat);
  const lons = points.map(({lon}) => lon);
  const midLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const midLon = (Math.min(...lons) + Math.max(...lons)) / 2;
  const shrink = Math.cos((midLat * Math.PI) / 180);
  const scale = Math.min(
    (HEIGHT - 2 * PADDING) /
      Math.max(Math.max(...lats) - Math.min(...lats), MIN_SPAN / 2),
    (WIDTH - 2 * PADDING) /
      (Math.max(Math.max(...lons) - Math.min(...lons), MIN_SPAN) * shrink),
  );
  const project = (lat: number, lon: number) => ({
    x: +(WIDTH / 2 + (lon - midLon) * shrink * scale).toFixed(1),
    y: +(HEIGHT / 2 - (lat - midLat) * scale).toFixed(1),
  });
  const line = (coordinates: Array<{x: number; y: number}>) =>
    coordinates.map(({x, y}) => `${x},${y}`).join(' ');

  return (
    <section
      id="mapa"
      tabIndex={-1}
      className="section bg-surface-container-low outline-none"
    >
      <div
        data-reveal
        className="container-page grid items-center gap-12 md:grid-cols-12"
      >
        <div className="min-w-0 md:col-span-4">
          <h2 className="headline-md mb-6">El mapa del silencio</h2>
          <p className="body-muted mb-8 text-sm">
            Cada punto representa una parada de la ruta. Trazado orientativo.
          </p>
          <ol className="grid grid-cols-2 gap-x-6 gap-y-3">
            {points.map(({name}, index) => (
              <li key={name} className="flex gap-3 text-sm">
                <span className="font-headline text-primary italic">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {name}
              </li>
            ))}
          </ol>
        </div>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Mapa de la ruta: ${stops.map(({name}) => name).join(', ')}`}
          className="w-full min-w-0 bg-surface-container-high md:col-span-8"
        >
          <polyline
            points={line(COAST.map(([lat, lon]) => project(lat, lon)))}
            className="fill-none stroke-outline"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polyline
            points={line(stops.map(({lat, lon}) => project(lat, lon)))}
            className="fill-none stroke-on-surface"
            strokeWidth="3"
            strokeDasharray="2 9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {points.map(({name, lat, lon}, index) => {
            const {x, y} = project(lat, lon);
            return (
              <g key={name} transform={`translate(${x} ${y})`}>
                <circle r="14" className="fill-on-surface" />
                <text
                  textAnchor="middle"
                  dy="5.5"
                  className="fill-surface font-body text-[16px] font-bold"
                >
                  {index + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
