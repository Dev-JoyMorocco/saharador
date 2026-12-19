import {useLoaderData} from 'react-router';
import type {Route} from './+types/pages.nosotros';
import heroImage from '~/assets/stitch/nosotros-hero.jpg';
import philosophyImage from '~/assets/stitch/nosotros-filosofia.jpg';
import impactImage from '~/assets/stitch/nosotros-impacto.jpg';
import curator1 from '~/assets/stitch/equipo-1.jpg';
import curator2 from '~/assets/stitch/equipo-2.jpg';
import curator3 from '~/assets/stitch/equipo-3.jpg';
import {EnquiryForm} from '~/components/EnquiryForm';
import {Provisional} from '~/components/Provisional';
import {pageTitle} from '~/lib/site';
import {HIGH_PRIORITY} from '~/lib/image';

const GRAYSCALE =
  'h-full w-full object-cover grayscale transition duration-700 ease-calm hover:grayscale-0';

export const meta: Route.MetaFunction = ({data}) => [
  {title: pageTitle(data?.page?.seo?.title || 'Nosotros')},
  {name: 'description', content: data?.page?.seo?.description || ''},
];

/** Si la página `nosotros` existe en Shopify, su texto sustituye al del diseño. */
export async function loader({context}: Route.LoaderArgs) {
  const {page} = await context.storefront.query(ABOUT_QUERY);
  return {page};
}

export default function About() {
  const {page} = useLoaderData<typeof loader>();

  return (
    <>
      <section className="container-page page-top mb-32">
        <div className="grid items-end gap-12 md:grid-cols-12">
          <div className="min-w-0 md:col-span-7">
            <p className="overline-label mb-6">Introducción</p>
            <h1 className="headline-lg font-bold italic">
              Cuidamos el silencio entre destinos.
            </h1>
          </div>
          <p className="body-muted max-w-md pb-2 md:col-span-5">
            Saharador reúne a personas dedicadas al arte del viaje lento.
          </p>
        </div>
        <img
          src={heroImage}
          alt="Paisaje minimalista de montañas"
          width={512}
          height={512}
          {...HIGH_PRIORITY}
          className={`mt-16 aspect-[4/3] md:aspect-[21/9] ${GRAYSCALE}`}
        />
      </section>

      <section className="section bg-surface-container-low">
        <div className="container-page grid items-center gap-12 md:grid-cols-2 md:gap-24">
          <div
            data-reveal
            className="order-2 aspect-[3/4] min-w-0 overflow-hidden md:order-1"
          >
            <img
              src={philosophyImage}
              alt="Máquina de escribir antigua"
              width={512}
              height={512}
              loading="lazy"
              className={GRAYSCALE}
            />
          </div>
          <div data-reveal className="order-1 min-w-0 md:order-2">
            <p className="overline-label mb-6">Nuestra filosofía</p>
            <h2 className="headline-md mb-8">El lujo de estar presente.</h2>
            {page?.body ? (
              <div
                className="rich-text body-muted text-lg"
                dangerouslySetInnerHTML={{__html: page.body}}
              />
            ) : (
              <div className="body-muted space-y-6 text-lg">
                <p>
                  Creemos que viajar no tiene que ver con la distancia
                  recorrida, sino con la profundidad del encuentro. El lujo no
                  es el número de hilos de una sábana: es el privilegio de la
                  atención plena.
                </p>
                <p>
                  Diseñamos nuestros itinerarios con pausas intencionadas,
                  espacios en blanco para que el alma respire. Preferimos
                  detenernos con sentido antes que tachar una lista.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {import.meta.env.DEV && (
        <>
          <Provisional>
            <Curators />
          </Provisional>
          <Provisional>
            <Impact />
          </Provisional>
        </>
      )}

      <section className="section mx-auto max-w-3xl px-gutter">
        <div data-reveal className="mb-16 text-center">
          <p className="overline-label mb-4">Consulta</p>
          <h2 className="headline-md">Comienza tu relato.</h2>
        </div>
        <EnquiryForm
          wide
          labels={{
            name: 'Nombre',
            email: 'Correo electrónico',
            message: '¿Cómo podemos ayudarte con tu viaje?',
            placeholder: 'Cuéntanos qué te interesa…',
          }}
        />
      </section>
    </>
  );
}

/** Personas inventadas por el diseño: sustituir por el equipo real. */
function Curators() {
  const people = [
    {image: curator1, name: 'Julian Thorne', role: 'Antropólogo principal'},
    {image: curator2, name: 'Elena Moretti', role: 'Historiadora culinaria'},
    {image: curator3, name: 'Anders Holm', role: 'Especialista en naturaleza'},
  ];
  return (
    <section className="container-page section">
      <p className="overline-label mb-4">El colectivo</p>
      <h2 className="headline-md mb-20">Conoce a los curadores</h2>
      <div className="grid gap-1 md:grid-cols-3 md:pb-24">
        {people.map(({image, name, role}, index) => (
          <figure
            key={name}
            className={`group relative h-[600px] overflow-hidden ${['md:translate-y-12', '', 'md:translate-y-24'][index]}`}
          >
            <img
              src={image}
              alt={name}
              width={512}
              height={512}
              loading="lazy"
              className={GRAYSCALE}
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-on-surface/40 p-8 text-white backdrop-blur-md transition-opacity duration-400 md:opacity-0 md:group-hover:opacity-100">
              <p className="label mb-1 font-bold">{name}</p>
              <p className="text-xs italic">{role}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/** Cifras y compromisos inventados por el diseño. */
function Impact() {
  return (
    <section className="section bg-inverse-surface text-inverse-on-surface">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <p className="overline-label mb-6 text-primary-container">
            Sostenibilidad
          </p>
          <h2 className="headline-md mb-8">Nuestro impacto</h2>
          <p className="mb-12 leading-relaxed opacity-80">
            No solo visitamos comunidades: invertimos en su continuidad. El 15 %
            de los ingresos de cada viaje financia directamente la conservación
            del patrimonio local y la recuperación de la artesanía.
          </p>
          <ol className="space-y-8">
            {[
              [
                'Expediciones sin plástico',
                'Viajamos sin plásticos desde 2018.',
              ],
              [
                'Restauración del patrimonio',
                'Colaboramos con enclaves de la UNESCO en su conservación activa.',
              ],
            ].map(([title, body], index) => (
              <li key={title} className="flex items-start gap-6">
                <span className="font-headline text-4xl text-primary-container">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="mb-2 font-bold">{title}</h3>
                  <p className="text-sm opacity-70">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex min-w-0 items-center lg:col-span-7">
          <img
            src={impactImage}
            alt=""
            width={512}
            height={512}
            loading="lazy"
            className="aspect-video w-full object-cover opacity-60 grayscale"
          />
        </div>
      </div>
    </section>
  );
}

const ABOUT_QUERY = `#graphql
  query AboutPage($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    page(handle: "nosotros") {
      id
      body
      seo {
        title
        description
      }
    }
  }
` as const;
