import {
  Analytics,
  getAdjacentAndFirstAvailableVariants,
  getProductOptions,
  getSelectedProductOptions,
  Image,
  useOptimisticVariant,
} from '@shopify/hydrogen';
import {useLoaderData} from 'react-router';
import type {ProductQuery} from 'storefrontapi.generated';
import type {Route} from './+types/products.$handle';
import {BookingForm} from '~/components/BookingForm';
import {Icon} from '~/components/Icon';
import {RouteMap} from '~/components/RouteMap';
import {EDIT_PARAM, getDeparture, getMinDate, shortLineId} from '~/lib/booking';
import {TOUR_FIELDS_FRAGMENT} from '~/lib/fragments';
import {formatPrice} from '~/lib/format';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {routeStops, type Stop} from '~/lib/route-map';
import {pageTitle} from '~/lib/site';
import {readEntries, readList, readText, splitDay, tourType} from '~/lib/tour';
import {HIGH_PRIORITY} from '~/lib/image';

export const meta: Route.MetaFunction = ({data}) => [
  {title: pageTitle(data?.product.seo.title || data?.product.title)},
  {
    name: 'description',
    content:
      data?.product.seo.description ||
      data?.product.description.slice(0, 160) ||
      '',
  },
  {
    tagName: 'link',
    rel: 'canonical',
    href: `/products/${data?.product.handle}`,
  },
];

export async function loader({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  if (!handle) throw new Response(null, {status: 404});

  const lineId = new URL(request.url).searchParams.get(EDIT_PARAM);
  const selectedOptions = getSelectedProductOptions(request).filter(
    ({name}) => name !== EDIT_PARAM,
  );

  const [{product, camps}, cart] = await Promise.all([
    context.storefront.query(PRODUCT_QUERY, {
      variables: {handle, selectedOptions},
    }),
    lineId ? context.cart.get() : null,
  ]);
  if (!product?.id) throw new Response(null, {status: 404});

  redirectIfHandleIsLocalized(request, {handle, data: product});

  const line = cart?.lines.nodes.find(
    (node) =>
      shortLineId(node.id) === lineId &&
      node.merchandise.product.id === product.id,
  );

  return {
    product,
    camps: camps.nodes,
    minDate: getMinDate(),
    editing: line ? {id: line.id, date: getDeparture(line.attributes)} : null,
  };
}

export default function Product() {
  const {product, camps, minDate, editing} = useLoaderData<typeof loader>();

  const variant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );
  const options = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: variant,
  });

  const [hero, ...gallery] = product.images.nodes;
  const origin = readText(product.origin);
  const destination = readText(product.destination);
  const facts = [
    {label: 'Duración', value: readText(product.duration)},
    {
      label: 'Ruta',
      value: [origin, destination].filter(Boolean).join(' → '),
    },
    {label: 'Régimen', value: readText(product.board)},
  ].filter(({value}) => value);
  const allHighlights = readList(product.highlights);
  // El diseño abre la experiencia con un titular: usa el primer punto
  // destacado que sea breve, sin repetirlo después en la lista.
  const headline = allHighlights.find(({length}) => length <= 80);
  const highlights = allHighlights.filter((item) => item !== headline);
  const itinerary = readEntries(product.itinerary);
  const included = readList(product.included);
  const notIncluded = readList(product.notIncluded);
  const stops = routeStops(origin, destination, itinerary);
  const camp = findCamp(camps, variant?.selectedOptions, stops);
  const goodToKnow = readList(product.goodToKnow);
  const faqs = readEntries(product.faqs);

  // Solo se numeran y enlazan las secciones que tienen contenido.
  const sections = [
    {
      id: 'experiencia',
      title: 'La experiencia',
      visible: Boolean(product.descriptionHtml),
    },
    {
      id: 'itinerario',
      title: 'El itinerario',
      visible: itinerary.length > 0,
    },
    {
      id: 'alojamiento',
      title: 'El alojamiento',
      visible: Boolean(camp),
    },
    {
      id: 'detalles',
      title: 'Los detalles',
      visible: gallery.length > 0 || highlights.length > 0,
    },
    {
      id: 'incluye',
      title: 'Qué incluye',
      visible: included.length + notIncluded.length > 0,
    },
    {
      id: 'antes-de-viajar',
      title: 'Antes de viajar',
      visible: goodToKnow.length > 0,
    },
    {id: 'preguntas', title: 'Preguntas frecuentes', visible: faqs.length > 0},
  ].filter(({visible}) => visible);

  const sectionProps = (id: string) => {
    const index = sections.findIndex((section) => section.id === id);
    if (index < 0) return null;
    return {
      id,
      overline: `${String(index + 1).padStart(2, '0')} — ${sections[index].title}`,
    };
  };

  return (
    <>
      <section className="relative flex min-h-[min(100svh,58rem)] items-end overflow-hidden bg-inverse-surface">
        {hero && (
          <Image
            data={hero}
            alt={hero.altText || product.title}
            loading="eager"
            {...HIGH_PRIORITY}
            sizes="100vw"
            className="absolute inset-0 h-full w-full animate-hero-image object-cover grayscale-[20%]"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/30 to-black/20" />
        <div className="container-page relative pt-40 pb-28 text-white md:pb-24 lg:px-24">
          {product.productType && (
            <p className="label mb-4 tracking-[0.3em]">
              {tourType(product.productType)}
            </p>
          )}
          <h1
            className={`max-w-5xl italic ${
              product.title.length > 40
                ? 'font-headline text-4xl leading-tight text-balance md:text-6xl'
                : 'display-lg'
            }`}
          >
            {product.title}
          </h1>
          {facts.length > 0 && (
            <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-4">
              {facts.map(({label, value}) => (
                <div key={label}>
                  <dt className="label opacity-80">{label}</dt>
                  <dd className="font-headline text-xl">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <div className="container-page section grid gap-16 lg:grid-cols-12">
        <div className="min-w-0 space-y-24 lg:col-span-7">
          {sections.length > 1 && (
            <nav
              aria-label="Secciones del viaje"
              className="flex flex-wrap gap-x-8 gap-y-4"
            >
              {sections.map(({id, title}) => (
                <a key={id} href={`#${id}`} className="nav-link">
                  {title}
                </a>
              ))}
            </nav>
          )}

          <TourSection {...sectionProps('experiencia')}>
            {headline && <h2 className="headline-lg mb-10">{headline}</h2>}
            <div
              className="rich-text body-muted gap-12 text-lg md:columns-2"
              dangerouslySetInnerHTML={{__html: product.descriptionHtml}}
            />
          </TourSection>

          <TourSection {...sectionProps('itinerario')}>
            <ol>
              {itinerary.map(({title, body}, index) => {
                const {day, title: name} = splitDay(title);
                return (
                  <li
                    // eslint-disable-next-line react/no-array-index-key
                    key={index}
                    className="-mx-4 flex flex-col gap-4 px-4 py-10 transition-colors duration-400 odd:bg-surface-container-low hover:bg-surface-container md:flex-row md:items-baseline md:gap-8"
                  >
                    {day && (
                      <span className="w-28 shrink-0 font-headline text-2xl text-primary italic">
                        {day}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      {name && <h3 className="headline-sm mb-4">{name}</h3>}
                      <div className="body-muted max-w-xl space-y-4">
                        {body.split('\n').map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </TourSection>

          {camp && (
            <TourSection {...sectionProps('alojamiento')}>
              <div className="grid gap-4 md:grid-cols-2">
                {camp.photos.map((photo, index) => (
                  <Image
                    key={photo.id}
                    data={photo}
                    alt={photo.altText || camp.name}
                    loading="lazy"
                    sizes="(min-width: 64em) 28vw, (min-width: 48em) 45vw, 100vw"
                    aspectRatio={index === 0 ? '3/4' : '1/1'}
                    className={`w-full object-cover ${
                      index === 0 ? 'md:row-span-2' : ''
                    }`}
                  />
                ))}
                <div className="bg-surface-container-low p-10">
                  <h3 className="headline-sm mb-4">{camp.name}</h3>
                  <p className="flex gap-3 text-sm">
                    <Icon name="check" className="size-5 text-primary" />
                    {camp.detail}
                  </p>
                </div>
              </div>
            </TourSection>
          )}

          <TourSection {...sectionProps('detalles')}>
            <div className="grid gap-4 md:grid-cols-2">
              {gallery.map((image) => (
                <Image
                  key={image.id}
                  data={image}
                  alt={image.altText || product.title}
                  loading="lazy"
                  sizes="(min-width: 64em) 28vw, (min-width: 48em) 45vw, 100vw"
                  aspectRatio="3/4"
                  className="w-full object-cover"
                />
              ))}
              {highlights.length > 0 && (
                <ul className="flex flex-col justify-center gap-4 bg-surface-container-low p-10 md:odd:col-span-2">
                  {highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-3 text-sm">
                      <Icon name="check" className="size-5 text-primary" />
                      {highlight}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </TourSection>

          <TourSection {...sectionProps('incluye')}>
            <div className="grid gap-16 md:grid-cols-2">
              <InclusionList title="Incluido" mark="+" items={included} />
              <InclusionList title="No incluido" mark="—" items={notIncluded} />
            </div>
          </TourSection>

          <TourSection {...sectionProps('antes-de-viajar')}>
            <InclusionList mark="—" items={goodToKnow} />
          </TourSection>

          <TourSection {...sectionProps('preguntas')}>
            <div className="space-y-2">
              {faqs.map(({title, body}, index) => (
                <details
                  // eslint-disable-next-line react/no-array-index-key
                  key={index}
                  className="accordion bg-surface-container-low"
                >
                  <summary className="flex items-center justify-between gap-6 p-6 font-headline text-lg">
                    {title || body}
                    <Icon
                      name="plus"
                      className="accordion-icon size-5 text-primary"
                    />
                  </summary>
                  {title && (
                    <p className="body-muted px-6 pb-8 whitespace-pre-line">
                      {body}
                    </p>
                  )}
                </details>
              ))}
            </div>
          </TourSection>
        </div>

        <aside
          id="reserva"
          tabIndex={-1}
          aria-label="Reserva"
          className="min-w-0 outline-none lg:col-span-5"
        >
          <div className="lg:sticky lg:top-28">
            <BookingForm
              key={editing?.id ?? 'nueva'}
              options={options}
              variant={variant}
              minDate={minDate}
              editing={editing}
            />
          </div>
        </aside>
      </div>

      {stops.length > 0 && <RouteMap stops={stops} />}

      {variant && (
        <div className="sticky bottom-0 z-30 flex items-center justify-between gap-4 bg-surface/90 px-gutter py-3 backdrop-blur-xl lg:hidden">
          <p className="font-headline text-xl">{formatPrice(variant.price)}</p>
          <a href="#reserva" className="btn btn-primary px-8 py-4">
            Reservar
          </a>
        </div>
      )}

      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: variant?.price.amount || '0',
              vendor: product.vendor,
              variantId: variant?.id || '',
              variantTitle: variant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </>
  );
}

/**
 * Campamento de la categoría elegida. Las fotos son de los campamentos de
 * Merzouga, así que solo se muestran en los viajes que duermen allí.
 */
function findCamp(
  camps: ProductQuery['camps']['nodes'],
  options: Array<{name: string; value: string}> | undefined,
  stops: Stop[],
) {
  if (!stops.some(({name}) => name === 'Merzouga')) return null;
  const category = options?.find(({name}) => /campamento/i.test(name))?.value;
  for (const {name, gallery} of camps) {
    // «Campamento Confort - Jaimas privadas con baños compartidos»
    const [title, detail = ''] = (name?.value ?? '').split(/\s+-\s+/);
    const photos = (gallery?.references?.nodes ?? []).flatMap((node) =>
      'image' in node && node.image ? [{...node.image, id: node.id}] : [],
    );
    if (title && photos.length && category?.startsWith(title))
      return {name: title, detail: detail.trim(), photos: photos.slice(0, 2)};
  }
  return null;
}

function TourSection({
  id,
  overline,
  children,
}: {
  id?: string;
  overline?: string;
  children: React.ReactNode;
}) {
  if (!id) return null;
  return (
    <section id={id} tabIndex={-1} data-reveal className="outline-none">
      <p className="overline-label mb-8">{overline}</p>
      {children}
    </section>
  );
}

function InclusionList({
  title,
  mark,
  items,
}: {
  title?: string;
  mark: string;
  items: string[];
}) {
  if (!items.length) return null;
  return (
    <div className="min-w-0">
      {title && <h3 className="label mb-6 font-bold">{title}</h3>}
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item} className="flex gap-4 text-sm text-secondary">
            <span aria-hidden="true" className="text-primary">
              {mark}
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
` as const;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      id
      title
      vendor
      handle
      productType
      descriptionHtml
      description
      images(first: 12) {
        nodes {
          id
          url
          altText
          width
          height
        }
      }
      encodedVariantExistence
      encodedVariantAvailability
      options {
        name
        optionValues {
          name
          firstSelectableVariant {
            ...ProductVariant
          }
          swatch {
            color
            image {
              previewImage {
                url
              }
            }
          }
        }
      }
      selectedOrFirstAvailableVariant(
        selectedOptions: $selectedOptions
        ignoreUnknownOptions: true
        caseInsensitiveMatch: true
      ) {
        ...ProductVariant
      }
      adjacentVariants(selectedOptions: $selectedOptions) {
        ...ProductVariant
      }
      seo {
        description
        title
      }
      ...TourFields
    }
    camps: metaobjects(type: "camp_type", first: 10) {
      nodes {
        name: field(key: "name") {
          value
        }
        gallery: field(key: "gallery") {
          references(first: 2) {
            nodes {
              ... on MediaImage {
                id
                image {
                  url
                  altText
                  width
                  height
                }
              }
            }
          }
        }
      }
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
  ${TOUR_FIELDS_FRAGMENT}
` as const;
