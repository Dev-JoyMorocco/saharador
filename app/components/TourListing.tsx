import type {CatalogQuery, TourCardFragment} from 'storefrontapi.generated';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {TourCard} from '~/components/TourCard';

type Connection = {
  nodes: TourCardFragment[];
  pageInfo: CatalogQuery['products']['pageInfo'];
};

export function TourListing({
  overline,
  title,
  description,
  tours,
}: {
  overline: string;
  title: string;
  description?: string;
  tours: Connection;
}) {
  return (
    <div className="container-page page-top pb-section">
      <header className="mb-24 items-end justify-between gap-12 md:flex">
        <div className="max-w-2xl min-w-0">
          <p className="overline-label mb-4">{overline}</p>
          <h1 className="display-md">{title}</h1>
        </div>
        {description && (
          <p className="body-muted mt-8 max-w-sm text-sm md:mt-0 md:text-right">
            {description}
          </p>
        )}
      </header>
      {tours.nodes.length ? (
        <PaginatedResourceSection<TourCardFragment>
          connection={tours}
          ariaLabel="Viajes"
          resourcesClassName="grid gap-x-12 gap-y-20 md:grid-cols-2 lg:grid-cols-3"
        >
          {({node, index}) => (
            <TourCard
              key={node.id}
              tour={node}
              loading={index < 2 ? 'eager' : 'lazy'}
              className={index === 1 ? 'md:mt-16' : ''}
            />
          )}
        </PaginatedResourceSection>
      ) : (
        <p className="body-muted">
          Todavía no hay viajes publicados en esta colección.
        </p>
      )}
    </div>
  );
}
