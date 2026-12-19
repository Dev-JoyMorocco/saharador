import {Suspense} from 'react';
import {Await, Link} from 'react-router';
import type {FooterQuery} from 'storefrontapi.generated';
import {Wordmark} from '~/components/Header';
import {toMenuLinks} from '~/lib/menu';
import {FALLBACK_FOOTER_MENU, SITE} from '~/lib/site';

export function Footer({
  footer,
  domains,
}: {
  footer: Promise<FooterQuery | null>;
  domains: Array<string | undefined>;
}) {
  return (
    <footer className="bg-surface-container-low">
      <div className="container-page grid gap-12 py-24 md:grid-cols-3">
        <div>
          <Wordmark className="text-lg" />
          <p className="label mt-6 max-w-xs leading-loose text-secondary">
            Seleccionamos la quietud.
            <br />
            Viajes con cita previa.
          </p>
        </div>

        <nav aria-label="Pie de página" className="flex flex-col gap-4">
          <p className="label font-bold text-secondary">Navegación</p>
          <Suspense>
            <Await resolve={footer} errorElement={null}>
              {(data) =>
                (data?.menu
                  ? toMenuLinks(data.menu.items, domains)
                  : FALLBACK_FOOTER_MENU
                ).map((item) => (
                  <Link key={item.id} to={item.url} className="footer-link">
                    {item.title}
                  </Link>
                ))
              }
            </Await>
          </Suspense>
        </nav>

        <div className="flex flex-col justify-between gap-12">
          {SITE.social.length > 0 && (
            <div>
              <p className="label font-bold text-secondary">Redes</p>
              <div className="mt-4 flex gap-6">
                {SITE.social.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    className="text-primary transition-opacity duration-400 hover:opacity-70"
                  >
                    {link.title}
                  </a>
                ))}
              </div>
            </div>
          )}
          <p className="label mt-auto text-secondary">
            © {new Date().getFullYear()} {SITE.name}. Todos los derechos
            reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
