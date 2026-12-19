import {Image} from '@shopify/hydrogen';
import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/_index';
import heroImage from '~/assets/fotos/hero-agafay.jpg';
import courtyardImage from '~/assets/fotos/ben-youssef.jpg';
import {NewsletterForm} from '~/components/EnquiryForm';
import {Icon} from '~/components/Icon';
import {pageTitle} from '~/lib/site';
import {HIGH_PRIORITY} from '~/lib/image';

export const meta: Route.MetaFunction = () => [
  {title: pageTitle('Quietud a medida')},
  {
    name: 'description',
    content:
      'Viajes de lujo pensados para los curiosos y los serenos. Cada viaje es un relato de silencio y asombro.',
  },
];

export async function loader({context}: Route.LoaderArgs) {
  const {desert, experiences, coast, recent} =
    await context.storefront.query(HOME_QUERY);
  // Si falta alguna de las tres, la sustituye otra colección reciente.
  const featured = [desert, experiences, coast].filter((item) => item != null);
  const others = recent.nodes.filter(
    ({handle}) =>
      // `frontpage` es la colección automática de Shopify.
      handle !== 'frontpage' &&
      !featured.some((collection) => collection.handle === handle),
  );
  return {collections: [...featured, ...others].slice(0, 3)};
}

export default function Homepage() {
  const {collections} = useLoaderData<typeof loader>();

  return (
    <>
      <section className="relative flex min-h-svh items-center justify-center overflow-hidden">
        <img
          src={heroImage}
          alt=""
          width={1600}
          height={1200}
          {...HIGH_PRIORITY}
          className="absolute inset-0 h-full w-full animate-hero-image object-cover brightness-75 grayscale-[20%]"
        />
        <div className="relative z-10 max-w-6xl px-6 pt-header text-center text-white">
          <p className="mb-6 text-sm font-medium tracking-overline uppercase md:text-base">
            Una invitación a la pausa
          </p>
          <h1 className="display-lg mb-8">Quietud a medida</h1>
          <p className="mx-auto mb-12 max-w-xl text-lg leading-relaxed md:text-xl">
            Viajes de lujo pensados para los curiosos y los serenos. Cada viaje
            es un relato de silencio y asombro.
          </p>
          <div className="flex flex-col items-center justify-center gap-6 md:flex-row">
            <a href="#colecciones" className="btn btn-primary">
              Explorar viajes
            </a>
            <Link to="/pages/nosotros" className="btn btn-ghost-light">
              Nuestra historia
            </Link>
          </div>
        </div>
      </section>

      <section id="colecciones" tabIndex={-1} className="section outline-none">
        <div className="container-page">
          <div
            data-reveal
            className="mb-20 flex flex-col justify-between gap-8 md:flex-row md:items-end"
          >
            <div className="max-w-2xl">
              <h2 className="headline-lg mb-6">Colecciones de temporada</h2>
              <p className="max-w-md text-lg text-on-surface-variant">
                Elegimos a mano cada destino por la belleza de su arquitectura,
                su profundidad cultural y su soledad geográfica.
              </p>
            </div>
            <Link
              to="/collections"
              className="link-underline self-start md:self-auto"
            >
              Ver todos los destinos
            </Link>
          </div>

          <div className="grid gap-12 md:grid-cols-3 md:gap-8">
            {collections.map((collection, index) => {
              const image =
                collection.image ?? collection.products.nodes[0]?.featuredImage;
              return (
                <article
                  key={collection.id}
                  data-reveal
                  className={`group ${index % 3 === 1 ? 'md:mt-16' : ''}`}
                >
                  <Link
                    to={`/collections/${collection.handle}`}
                    prefetch="intent"
                    className="block"
                  >
                    <div className="relative mb-8 aspect-[3/4] overflow-hidden bg-surface-container">
                      {image && (
                        <Image
                          data={image}
                          alt={image.altText || collection.title}
                          loading="lazy"
                          sizes="(min-width: 48em) 30vw, 100vw"
                          className="h-full w-full object-cover transition-transform duration-700 ease-calm group-hover:scale-105"
                        />
                      )}
                      <span className="label absolute top-6 left-6 bg-surface/90 px-4 py-2 font-bold text-primary backdrop-blur-sm">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="mb-3 font-headline text-3xl">
                      {collection.title}
                    </h3>
                    <p className="mb-6 line-clamp-3 leading-relaxed text-on-surface-variant">
                      {collection.description}
                    </p>
                    <Icon
                      name="arrow"
                      className="size-6 text-primary transition-transform duration-400 group-hover:translate-x-2"
                    />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section bg-surface-container-low">
        <div className="container-page grid gap-12 md:grid-cols-12 md:gap-8">
          <div data-reveal className="min-w-0 md:col-span-6">
            <img
              src={courtyardImage}
              alt="Patio de la madrasa Ben Youssef, en Marrakech"
              width={1400}
              height={934}
              loading="lazy"
              className="aspect-square w-full object-cover brightness-110 grayscale"
            />
          </div>
          <div
            data-reveal
            className="flex min-w-0 flex-col justify-center md:col-span-5 md:col-start-8"
          >
            <p className="overline-label mb-6">Nuestra filosofía</p>
            <h2 className="headline-lg mb-8">El arte del viaje lento</h2>
            <p className="mb-8 leading-relaxed text-on-surface-variant">
              Creemos que el lujo no se define por el exceso, sino por el
              espacio que se crea para la reflexión. Cada itinerario se despoja
              del ruido del turismo de masas y deja solo la experiencia
              esencial.
            </p>
            <ul className="space-y-4">
              {[
                'Traslados privados en vehículos con carácter.',
                'Acceso a lugares patrimoniales restringidos.',
                'Conserjería local dedicada, 24 horas al día.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-4">
                  <Icon name="check" className="size-5 text-primary" />
                  <span className="text-sm font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section text-center">
        <div data-reveal className="mx-auto max-w-3xl px-gutter">
          <h2 className="headline-lg mb-12">Recibe el Diario</h2>
          <p className="mb-12 font-headline text-lg text-on-surface-variant italic">
            Dos veces al año publicamos una selección de ensayos e imágenes de
            los lugares más silenciosos del mundo.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}

const HOME_QUERY = `#graphql
  fragment HomeCollection on Collection {
    id
    handle
    title
    description
    image {
      id
      url
      altText
      width
      height
    }
    products(first: 1) {
      nodes {
        featuredImage {
          id
          url
          altText
          width
          height
        }
      }
    }
  }
  query Home($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    desert: collection(handle: "desierto") {
      ...HomeCollection
    }
    experiences: collection(handle: "experiencias") {
      ...HomeCollection
    }
    coast: collection(handle: "costa") {
      ...HomeCollection
    }
    recent: collections(first: 7, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...HomeCollection
      }
    }
  }
` as const;
