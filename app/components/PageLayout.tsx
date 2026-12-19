import {Suspense, useMemo} from 'react';
import {Await, useLocation} from 'react-router';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import {Aside} from '~/components/Aside';
import {CartMain} from '~/components/CartMain';
import {Footer} from '~/components/Footer';
import {Header, MobileMenu} from '~/components/Header';
import {SearchAside} from '~/components/SearchAside';
import {SiteMotion} from '~/components/SiteMotion';
import {toMenuLinks} from '~/lib/menu';
import {FALLBACK_MENU} from '~/lib/site';

interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
  children?: React.ReactNode;
}

export function PageLayout({
  cart,
  children = null,
  footer,
  header,
  publicStoreDomain,
}: PageLayoutProps) {
  const {pathname} = useLocation();
  const primaryDomain = header.shop.primaryDomain?.url;
  const domains = useMemo(
    () => [publicStoreDomain, primaryDomain],
    [publicStoreDomain, primaryDomain],
  );
  const menu = header.menu
    ? toMenuLinks(header.menu.items, domains)
    : FALLBACK_MENU;

  return (
    <Aside.Provider>
      <SiteMotion />
      <a
        href="#contenido"
        className="btn btn-primary fixed top-0 left-0 z-50 -translate-y-full focus:translate-y-0"
      >
        Saltar al contenido
      </a>
      <Header menu={menu} cart={cart} />
      <main
        id="contenido"
        key={pathname}
        tabIndex={-1}
        className="min-h-[70vh] animate-page-enter outline-none"
      >
        {children}
      </main>
      <Footer footer={footer} domains={domains} />

      <Aside type="cart" heading="Tu selección">
        <Suspense fallback={<p className="body-muted pt-8">Cargando…</p>}>
          <Await
            resolve={cart}
            errorElement={
              <p className="body-muted pt-8">
                No hemos podido cargar tu selección.
              </p>
            }
          >
            {(data) => <CartMain cart={data} layout="aside" />}
          </Await>
        </Suspense>
      </Aside>
      <Aside type="search" heading="Buscar">
        <SearchAside />
      </Aside>
      <Aside type="mobile" heading="Menú">
        <MobileMenu menu={menu} />
      </Aside>
    </Aside.Provider>
  );
}
