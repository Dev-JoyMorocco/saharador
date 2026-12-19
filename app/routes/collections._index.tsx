import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/collections._index';
import privateImage from '~/assets/fotos/campamento-noche.jpg';
import {
  PrivateCollections,
  SectionHeading,
  TourCard,
} from '~/components/TourCard';
import {TOUR_CARD_FRAGMENT} from '~/lib/fragments';
import {pageTitle} from '~/lib/site';

export const meta: Route.MetaFunction = () => [
  {title: pageTitle('La antología del viaje')},
  {
    name: 'description',
    content:
      'Una colección definitiva de viajes diseñados para el explorador exigente.',
  },
];

export async function loader({context}: Route.LoaderArgs) {
  const {popular, recent} = await context.storefront.query(ANTHOLOGY_QUERY);
  return {popular: popular.nodes, recent: recent.nodes};
}

export default function Anthology() {
  const {popular, recent} = useLoaderData<typeof loader>();

  return (
    <div className="container-page page-top space-y-section pb-section">
      <header className="items-end justify-between gap-12 md:flex">
        <div className="max-w-2xl">
          <p className="overline-label mb-4">Expediciones seleccionadas</p>
          <h1 className="display-md">La antología del viaje</h1>
        </div>
        <p className="body-muted mt-8 max-w-xs text-sm md:mt-0 md:text-right">
          Una colección definitiva de viajes diseñados para el explorador
          exigente.
        </p>
      </header>

      <section>
        <SectionHeading
          title="Los más solicitados"
          aside={
            <Link to="/collections/all" className="link-underline">
              Ver todos
            </Link>
          }
        />
        <div className="grid gap-x-12 gap-y-20 md:grid-cols-2 lg:grid-cols-3">
          {popular.map((tour, index) => (
            <TourCard
              key={tour.id}
              tour={tour}
              loading={index === 0 ? 'eager' : 'lazy'}
              className={index === 1 ? 'md:mt-16' : ''}
            />
          ))}
        </div>
      </section>

      <PrivateCollections image={privateImage} />

      <section>
        <SectionHeading
          title="Recién añadidos"
          aside={<span className="label text-secondary">Novedades</span>}
        />
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
          {recent.map((tour) => (
            <TourCard key={tour.id} tour={tour} size="small" />
          ))}
        </div>
      </section>
    </div>
  );
}

const ANTHOLOGY_QUERY = `#graphql
  query Anthology($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    popular: products(first: 3, sortKey: BEST_SELLING) {
      nodes {
        ...TourCard
      }
    }
    recent: products(first: 4, sortKey: CREATED_AT, reverse: true) {
      nodes {
        ...TourCard
      }
    }
  }
  ${TOUR_CARD_FRAGMENT}
` as const;
