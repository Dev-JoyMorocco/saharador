import {Suspense} from 'react';
import {Await, Link, NavLink, useAsyncValue} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {Icon} from '~/components/Icon';
import type {MenuLink} from '~/lib/menu';
import {SITE} from '~/lib/site';

export function Header({
  menu,
  cart,
}: {
  menu: MenuLink[];
  cart: Promise<CartApiQueryFragment | null>;
}) {
  const {open} = useAside();
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-surface/80 backdrop-blur-xl">
      <div className="container-page flex h-header items-center justify-between gap-6">
        <Wordmark />
        <div className="flex items-center gap-2 md:gap-4">
          <nav
            aria-label="Principal"
            className="mr-4 hidden items-center gap-8 md:flex lg:gap-12"
          >
            {menu.map((item) => (
              <NavLink
                key={item.id}
                to={item.url}
                prefetch="intent"
                className="nav-link"
              >
                {item.title}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            className="icon-btn"
            aria-label="Buscar"
            onClick={() => open('search')}
          >
            <Icon name="search" />
          </button>
          <Suspense fallback={<CartBadge count={0} />}>
            <Await resolve={cart} errorElement={<CartBadge count={0} />}>
              <CartToggle />
            </Await>
          </Suspense>
          <button
            type="button"
            className="icon-btn -mr-3 md:hidden"
            aria-label="Abrir menú"
            onClick={() => open('mobile')}
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>
    </header>
  );
}

export function Wordmark({className = 'text-2xl'}: {className?: string}) {
  return (
    <Link
      to="/"
      prefetch="intent"
      className={`font-headline tracking-tighter text-primary uppercase ${className}`}
    >
      {SITE.name}
    </Link>
  );
}

export function MobileMenu({menu}: {menu: MenuLink[]}) {
  const {close} = useAside();
  return (
    <nav aria-label="Menú móvil" className="flex flex-col gap-8 pt-10">
      {[{id: 'inicio', title: 'Inicio', url: '/'}, ...menu].map((item) => (
        <NavLink
          key={item.id}
          end={item.url === '/'}
          to={item.url}
          onClick={close}
          className="headline-md transition-colors duration-400 hover:text-primary aria-[current=page]:text-primary"
        >
          {item.title}
        </NavLink>
      ))}
    </nav>
  );
}

function CartToggle() {
  const cart = useOptimisticCart(
    useAsyncValue() as CartApiQueryFragment | null,
  );
  return <CartBadge count={cart?.totalQuantity ?? 0} />;
}

function CartBadge({count}: {count: number}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <a
      href="/cart"
      className="icon-btn relative"
      aria-label={`Selección: ${count} ${count === 1 ? 'viaje' : 'viajes'}`}
      onClick={(event) => {
        event.preventDefault();
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        } as CartViewPayload);
      }}
    >
      <Icon name="bag" />
      {count > 0 && (
        <span className="absolute top-1 right-0.5 grid size-4 place-items-center bg-primary text-[0.625rem] leading-none font-bold text-on-primary">
          {count}
        </span>
      )}
    </a>
  );
}
