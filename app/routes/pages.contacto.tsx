import type {Route} from './+types/pages.contacto';
import dunesImage from '~/assets/stitch/contacto-dunas.jpg';
import {EnquiryForm} from '~/components/EnquiryForm';
import {Icon} from '~/components/Icon';
import {Provisional} from '~/components/Provisional';
import {pageTitle, SITE} from '~/lib/site';
import {HIGH_PRIORITY} from '~/lib/image';

export const meta: Route.MetaFunction = () => [
  {title: pageTitle('Contacto')},
  {
    name: 'description',
    content: 'Cuéntanos tus deseos y empezaremos a diseñar tu itinerario.',
  },
];

export default function Contact() {
  const {email, phone, address} = SITE.contact;
  const hasContact = Boolean(email || phone || address);

  return (
    <>
      <section className="grid pt-header md:grid-cols-2">
        <div className="relative flex min-h-[31rem] min-w-0 flex-col justify-end overflow-hidden bg-inverse-surface p-6 sm:p-12 xl:p-20">
          <img
            src={dunesImage}
            alt=""
            width={512}
            height={512}
            {...HIGH_PRIORITY}
            className="absolute inset-0 h-full w-full animate-hero-image object-cover brightness-[0.75] grayscale-[20%]"
          />
          <div className="relative text-surface">
            <p className="overline-label mb-4 text-inherit">Escríbenos</p>
            <h1 className="display-md">
              Busca lo
              <br />
              extraordinario
            </h1>
            {hasContact ? (
              <ContactDetails email={email} phone={phone} address={address} />
            ) : import.meta.env.DEV ? (
              <Provisional>
                <ContactDetails
                  email="concierge@thevoyager.co"
                  address={['12 Berkeley Square, Mayfair', 'London, W1J 6BD']}
                  phone="+44 (0) 20 7946 0128"
                />
              </Provisional>
            ) : null}
          </div>
        </div>

        <div className="flex min-w-0 items-center justify-center px-6 py-20 md:px-12 lg:px-24 lg:py-32">
          <div className="w-full max-w-lg">
            <h2 className="headline-md mb-6 lg:text-5xl">
              El comienzo de un viaje.
            </h2>
            <p className="mb-16 max-w-sm leading-relaxed text-on-surface-variant">
              Comparte tus deseos con nosotros. Nuestros curadores te
              responderán para empezar a diseñar tu itinerario a medida.
            </p>
            <EnquiryForm
              labels={{
                name: 'Tu nombre completo',
                email: 'Correo electrónico',
                message: 'Háblanos del viaje de tus sueños',
                placeholder: 'Busco una expedición por…',
              }}
            />
          </div>
        </div>
      </section>

      <section className="section bg-surface-container-low px-gutter text-center">
        <div data-reveal className="mx-auto max-w-4xl">
          <Icon name="globe" className="mx-auto size-10 text-primary" />
          <blockquote className="headline-lg my-12 italic">
            «Viajar de verdad no es ver lugares nuevos, sino tener ojos nuevos.»
          </blockquote>
          <div className="mx-auto h-px w-16 bg-primary" />
        </div>
      </section>
    </>
  );
}

function ContactDetails({
  email,
  phone,
  address,
}: {
  email: string | null;
  phone: string | null;
  address: string[] | null;
}) {
  return (
    <dl className="space-y-8 pt-12">
      {email && (
        <div>
          <dt className="label opacity-80">Consultas generales</dt>
          <dd className="font-headline text-lg break-words italic">
            <a href={`mailto:${email}`}>{email}</a>
          </dd>
        </div>
      )}
      {address && (
        <div>
          <dt className="label opacity-80">Dónde estamos</dt>
          <dd className="text-sm leading-relaxed">
            {address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </dd>
        </div>
      )}
      {phone && (
        <div>
          <dt className="label opacity-80">Teléfono directo</dt>
          <dd className="text-sm tracking-widest">
            <a href={`tel:${phone.replace(/\(0\)|[^\d+]/g, '')}`}>{phone}</a>
          </dd>
        </div>
      )}
    </dl>
  );
}
