import {Image} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {TourCardFragment} from 'storefrontapi.generated';
import {formatPrice} from '~/lib/format';
import {readText, tourType} from '~/lib/tour';

export function TourCard({
  tour,
  loading = 'lazy',
  size = 'large',
  className = '',
}: {
  tour: TourCardFragment;
  loading?: 'eager' | 'lazy';
  size?: 'large' | 'small';
  className?: string;
}) {
  const {minVariantPrice, maxVariantPrice} = tour.priceRange;
  // Precio «desde» del viaje; sin él, el total del grupo más barato.
  const basePrice = parseInt(
    readText(tour.basePrice).replace(/[^\d]/g, ''),
    10,
  );
  const unit =
    readText(tour.basePriceUnit) === 'group' ? 'por grupo' : 'por persona';
  const price = basePrice
    ? `Desde ${formatPrice({...minVariantPrice, amount: String(basePrice)})}`
    : `${
        minVariantPrice.amount === maxVariantPrice.amount ? '' : 'Desde '
      }${formatPrice(minVariantPrice)}`;
  const meta = [readText(tour.duration), readText(tour.destination)]
    .filter(Boolean)
    .join(' / ');
  const large = size === 'large';

  return (
    <article data-reveal className={`group ${className}`}>
      <Link to={`/products/${tour.handle}`} prefetch="intent" className="block">
        <div className="relative mb-6 aspect-[3/4] overflow-hidden bg-surface-container md:mb-8">
          {tour.featuredImage && (
            <Image
              data={tour.featuredImage}
              alt={tour.featuredImage.altText || tour.title}
              loading={loading}
              sizes={
                large
                  ? '(min-width: 64em) 30vw, (min-width: 48em) 45vw, 100vw'
                  : '(min-width: 48em) 22vw, 50vw'
              }
              className={`h-full w-full object-cover transition duration-700 ease-calm group-hover:scale-105 ${
                large ? '' : 'grayscale group-hover:grayscale-0'
              }`}
            />
          )}
          {large && (
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 bg-linear-to-t from-on-surface/40 to-transparent p-8 opacity-0 transition-opacity duration-400 group-hover:opacity-100 group-focus-within:opacity-100"
            >
              <span className="btn btn-primary w-full px-8 py-3">
                Ver itinerario
              </span>
            </div>
          )}
        </div>
        <div className={large ? 'flex items-start justify-between gap-6' : ''}>
          <div className="min-w-0">
            <h3
              className={
                large ? 'headline-sm mb-2' : 'mb-1 font-headline text-lg'
              }
            >
              {tour.title}
            </h3>
            {(meta || tour.productType) && (
              <p className="label text-secondary">
                {meta || tourType(tour.productType)}
              </p>
            )}
          </div>
          <p
            className={`font-headline text-primary ${
              large
                ? 'pt-1 text-right text-lg whitespace-nowrap'
                : 'mt-3 text-sm'
            }`}
          >
            {price}
            {basePrice > 0 && (
              <span className="label block font-body text-secondary">
                {unit}
              </span>
            )}
          </p>
        </div>
      </Link>
    </article>
  );
}

export function SectionHeading({
  title,
  aside,
}: {
  title: string;
  aside?: React.ReactNode;
}) {
  return (
    <div
      data-reveal
      className="mb-16 flex items-baseline justify-between gap-8"
    >
      <h2 className="headline-md italic">{title}</h2>
      {aside}
    </div>
  );
}

export function PrivateCollections({image}: {image: string}) {
  return (
    <section
      data-reveal
      className="flex flex-col items-center gap-16 bg-surface-container-low px-6 py-16 md:flex-row md:px-16 md:py-24"
    >
      <div className="w-full min-w-0 md:w-1/2">
        <h2 className="headline-lg mb-8 italic">
          Colecciones
          <br />
          privadas
        </h2>
        <p className="body-muted mb-12 max-w-sm">
          Los miembros acceden a rutas no publicadas y a un servicio de
          conserjería a medida.
        </p>
        <Link to="/pages/contacto" className="btn btn-primary">
          Solicitar acceso
        </Link>
      </div>
      <div className="w-full min-w-0 md:w-1/2">
        <img
          src={image}
          alt="Campamento iluminado en el desierto al anochecer"
          width={1080}
          height={810}
          loading="lazy"
          className="aspect-video w-full object-cover"
        />
      </div>
    </section>
  );
}
