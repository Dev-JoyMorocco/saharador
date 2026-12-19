import {Pagination} from '@shopify/hydrogen';
import * as React from 'react';

/** Listado paginado con botones «anterior» / «más». */
export function PaginatedResourceSection<NodesType>({
  connection,
  children,
  ariaLabel,
  resourcesClassName,
}: {
  connection: React.ComponentProps<typeof Pagination<NodesType>>['connection'];
  children: React.FunctionComponent<{node: NodesType; index: number}>;
  ariaLabel?: string;
  resourcesClassName?: string;
}) {
  return (
    <Pagination connection={connection}>
      {({nodes, isLoading, PreviousLink, NextLink}) => (
        <div>
          <div className="text-center">
            <PreviousLink className="btn btn-secondary mb-16">
              {isLoading ? 'Cargando…' : 'Cargar anteriores'}
            </PreviousLink>
          </div>
          <div
            className={resourcesClassName}
            aria-label={ariaLabel}
            role={ariaLabel ? 'region' : undefined}
          >
            {nodes.map((node, index) => children({node, index}))}
          </div>
          <div className="text-center">
            <NextLink className="btn btn-secondary mt-20">
              {isLoading ? 'Cargando…' : 'Cargar más'}
            </NextLink>
          </div>
        </div>
      )}
    </Pagination>
  );
}
