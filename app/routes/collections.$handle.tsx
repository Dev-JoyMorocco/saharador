import {Analytics, getPaginationVariables} from '@shopify/hydrogen';
import {redirect, useLoaderData} from 'react-router';
import type {Route} from './+types/collections.$handle';
import {TourListing} from '~/components/TourListing';
import {TOUR_CARD_FRAGMENT} from '~/lib/fragments';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {pageTitle} from '~/lib/site';

export const meta: Route.MetaFunction = ({data}) => [
  {title: pageTitle(data?.collection.seo.title || data?.collection.title)},
  {
    name: 'description',
    content:
      data?.collection.seo.description || data?.collection.description || '',
  },
];

export async function loader({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  if (!handle) throw redirect('/collections');

  const {collection} = await context.storefront.query(COLLECTION_QUERY, {
    variables: {handle, ...getPaginationVariables(request, {pageBy: 12})},
  });
  if (!collection) throw new Response(null, {status: 404});

  redirectIfHandleIsLocalized(request, {handle, data: collection});
  return {collection};
}

export default function Collection() {
  const {collection} = useLoaderData<typeof loader>();
  return (
    <>
      <TourListing
        overline="Colección"
        title={collection.title}
        description={collection.description}
        tours={collection.products}
      />
      <Analytics.CollectionView
        data={{collection: {id: collection.id, handle: collection.handle}}}
      />
    </>
  );
}

const COLLECTION_QUERY = `#graphql
  query Collection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      seo {
        title
        description
      }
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
  }
  ${TOUR_CARD_FRAGMENT}
` as const;
