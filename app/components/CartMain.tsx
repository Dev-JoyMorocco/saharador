import {useOptimisticCart} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {CartLineItem} from '~/components/CartLineItem';
import {formatPrice} from '~/lib/format';

export type CartLayout = 'page' | 'aside';

/** Selección: la usan /cart y el panel lateral. */
export function CartMain({
  layout,
  cart: originalCart,
}: {
  cart: CartApiQueryFragment | null;
  layout: CartLayout;
}) {
  const cart = useOptimisticCart(originalCart);
  const {close} = useAside();
  const lines = cart?.lines?.nodes ?? [];
  const page = layout === 'page';

  if (!lines.length) {
    return (
      <div className={page ? '' : 'pt-10'}>
        <p className="body-muted mb-10">Todavía no has elegido ningún viaje.</p>
        <Link to="/collections" onClick={close} className="btn btn-primary">
          Explorar viajes
        </Link>
      </div>
    );
  }

  const subtotal = cart?.cost?.subtotalAmount;
  const total = cart?.cost?.totalAmount;
  const heading = `resumen-${layout}`;

  return (
    <div
      className={
        page ? 'grid gap-20 lg:grid-cols-12' : 'flex flex-1 flex-col pt-6'
      }
    >
      <ul
        aria-label="Viajes elegidos"
        className={
          page ? 'min-w-0 space-y-24 lg:col-span-8' : 'flex-1 space-y-10'
        }
      >
        {lines.map((line) => (
          <CartLineItem key={line.id} line={line} layout={layout} />
        ))}
      </ul>

      <section
        aria-labelledby={heading}
        className={page ? 'min-w-0 lg:col-span-4' : 'mt-10'}
      >
        <div
          className={`bg-surface-container-low ${
            page
              ? 'space-y-12 p-8 lg:sticky lg:top-32 xl:p-10'
              : 'space-y-6 p-6'
          }`}
        >
          <h2 id={heading} className="headline-sm">
            Resumen de la reserva
          </h2>
          <dl className="space-y-6">
            {subtotal?.amount && (
              <div className="flex items-center justify-between gap-4">
                <dt className="label text-on-surface-variant">Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
            )}
            {total?.amount && (
              <div>
                <dt className="label mb-1 text-on-surface-variant">
                  Importe total
                </dt>
                <dd className="font-headline text-3xl tracking-tighter">
                  {formatPrice(total)}
                </dd>
              </div>
            )}
          </dl>
          <div>
            {cart?.checkoutUrl && (
              <a
                href={cart.checkoutUrl}
                className="btn btn-primary w-full px-6 py-6"
              >
                Asegura tu reserva
              </a>
            )}
            <p className="label mt-6 text-center text-on-surface-variant">
              Pago seguro
            </p>
            {!page && (
              <Link
                to="/cart"
                onClick={close}
                className="label mt-4 block text-center text-primary"
              >
                Ver la selección completa
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
