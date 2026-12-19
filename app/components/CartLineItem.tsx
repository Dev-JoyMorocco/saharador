import {CartForm, Image, type OptimisticCartLine} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLayout} from '~/components/CartMain';
import {Icon} from '~/components/Icon';
import {EDIT_PARAM, getDeparture, shortLineId} from '~/lib/booking';
import {tourType} from '~/lib/tour';
import {formatDate, formatPrice} from '~/lib/format';

export type CartLine = OptimisticCartLine<CartApiQueryFragment>;

export function CartLineItem({
  layout,
  line,
}: {
  layout: CartLayout;
  line: CartLine;
}) {
  const {id, merchandise, attributes, isOptimistic} = line;
  const {product, image, selectedOptions} = merchandise;
  const page = layout === 'page';
  const date = getDeparture(attributes);
  const price = line.cost?.totalAmount ?? merchandise.price;

  const params = new URLSearchParams(
    selectedOptions.map(({name, value}) => [name, value]),
  );
  const tourUrl = `/products/${product.handle}?${params}`;
  params.set(EDIT_PARAM, shortLineId(id));
  const editUrl = `/products/${product.handle}?${params}#reserva`;

  const details = [
    {label: 'Salida', value: date ? formatDate(date) : 'Sin fecha'},
    ...selectedOptions
      .filter(({name}) => name !== 'Title')
      .map(({name, value}) => ({label: name, value})),
  ];

  return (
    <li
      className={`grid items-start ${
        page
          ? 'gap-8 md:grid-cols-10'
          : 'grid-cols-[5.5rem_minmax(0,1fr)] gap-5'
      }`}
    >
      <div
        className={`aspect-[3/4] overflow-hidden bg-surface-container ${page ? 'md:col-span-4' : ''}`}
      >
        {image && (
          <Image
            data={image}
            alt={image.altText || product.title}
            loading="lazy"
            sizes={page ? '(min-width: 48em) 25vw, 100vw' : '88px'}
            className="h-full w-full object-cover grayscale transition duration-700 ease-calm hover:grayscale-0"
          />
        )}
      </div>

      <div
        className={`flex h-full min-w-0 flex-col justify-between ${page ? 'md:col-span-6 md:py-4' : ''}`}
      >
        <div>
          <div className="flex items-start justify-between gap-4">
            <h2 className={page ? 'headline-md' : 'font-headline text-lg'}>
              <Link to={tourUrl}>{product.title}</Link>
            </h2>
            <CartForm
              route="/cart"
              fetcherKey={`quitar-${id}`}
              action={CartForm.ACTIONS.LinesRemove}
              inputs={{lineIds: [id]}}
            >
              <button
                type="submit"
                disabled={Boolean(isOptimistic)}
                aria-label={`Quitar ${product.title}`}
                className="icon-btn -mt-1 -mr-3 text-outline hover:text-error"
              >
                <Icon name="close" className="size-5" />
              </button>
            </CartForm>
          </div>
          {product.productType && (
            <p className={`label text-primary ${page ? 'mt-4' : 'mt-1'}`}>
              {tourType(product.productType)}
            </p>
          )}
          <dl className={page ? 'mt-12 space-y-6' : 'mt-4 space-y-1'}>
            {details.map(({label, value}) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="label pt-1 text-on-surface-variant">{label}</dt>
                <dd
                  className={`text-right font-headline italic ${page ? 'text-lg' : 'text-sm'}`}
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          {!isOptimistic && (
            <Link
              to={editUrl}
              className={`link-underline ${page ? 'mt-8' : 'mt-4 pb-1'}`}
            >
              Editar
            </Link>
          )}
        </div>

        <div
          className={`flex items-end justify-between gap-4 ${page ? 'mt-12' : 'mt-4'}`}
        >
          <p className="label text-on-surface-variant">Inversión</p>
          <p className={`font-headline ${page ? 'text-2xl' : 'text-lg'}`}>
            {formatPrice(price)}
          </p>
        </div>
      </div>
    </li>
  );
}
