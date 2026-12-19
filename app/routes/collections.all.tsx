import {getPaginationVariables} from '@shopify/hydrogen';
import {useLoaderData} from 'react-router';
import type {Route} from './+types/collections.all';
import {TourListing} from '~/components/TourListing';
import {TOUR_CARD_FRAGMENT} from '~/lib/fragments';
import {pageTitle} from '~/lib/site';

export const meta: Route.MetaFunction = () => [
  {title: pageTitle('Todos los viajes')},
];

export async function loader({context, request}: Route.LoaderArgs) {
  const {products} = await context.storefront.query(CATALOG_QUERY, {
    variables: getPaginationVariables(request, {pageBy: 12}),
  });
  return {products};
}

export default function AllTours() {
  const {products} = useLoaderData<typeof loader>();
  return (
    <TourListing
      overline="Expediciones seleccionadas"
      title="Todos los viajes"
      tours={products}
    />
  );
}

const CATALOG_QUERY = `#graphql
  query Catalog(
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    products(
      first: $first
      last: $last
      before: $startCursor
      after: $endCursor
    ) {
      nodes {
        ...TourCard
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
      }
    }
  }
  ${TOUR_CARD_FRAGMENT}
` as const;
