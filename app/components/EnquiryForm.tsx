import {useId} from 'react';
import {useFetcher} from 'react-router';
import {Icon} from '~/components/Icon';
import type {EnquiryResult} from '~/routes/api.enquiry';

function Status({result}: {result?: EnquiryResult}) {
  return (
    <p
      role="status"
      className={`mt-6 text-sm ${result?.ok ? 'text-primary' : 'text-error'}`}
    >
      {result?.message}
    </p>
  );
}

/** Campo trampa para bots: las personas no lo ven. */
function Honeypot() {
  return (
    <input
      type="text"
      name="website"
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
      className="hidden"
    />
  );
}

export function EnquiryForm({
  labels,
  wide = false,
}: {
  labels: {name: string; email: string; message: string; placeholder: string};
  wide?: boolean;
}) {
  const fetcher = useFetcher<EnquiryResult>();
  const id = useId();
  const busy = fetcher.state !== 'idle';

  return (
    <fetcher.Form method="post" action="/api/enquiry">
      <input type="hidden" name="type" value="consulta" />
      <Honeypot />
      <div className={`grid gap-12 ${wide ? 'md:grid-cols-2' : ''}`}>
        <div className="min-w-0">
          <label className="field-label" htmlFor={`${id}-name`}>
            {labels.name}
          </label>
          <input
            className="input"
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            maxLength={120}
            required
          />
        </div>
        <div className="min-w-0">
          <label className="field-label" htmlFor={`${id}-email`}>
            {labels.email}
          </label>
          <input
            className="input"
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={200}
            required
          />
        </div>
        <div className={`min-w-0 ${wide ? 'md:col-span-2' : ''}`}>
          <label className="field-label" htmlFor={`${id}-message`}>
            {labels.message}
          </label>
          <textarea
            className="input resize-none"
            id={`${id}-message`}
            name="message"
            rows={4}
            maxLength={4000}
            placeholder={labels.placeholder}
            required
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={busy}
        className={`btn btn-primary mt-12 ${wide ? 'w-full' : 'w-full md:w-auto md:px-16'}`}
      >
        {busy ? 'Enviando…' : 'Enviar consulta'}
      </button>
      <Status result={fetcher.data} />
    </fetcher.Form>
  );
}

export function NewsletterForm() {
  const fetcher = useFetcher<EnquiryResult>();
  const id = useId();
  return (
    <fetcher.Form
      method="post"
      action="/api/enquiry"
      className="mx-auto max-w-md"
    >
      <input type="hidden" name="type" value="boletin" />
      <Honeypot />
      <div className="flex items-end gap-4">
        <div className="min-w-0 flex-1 text-left">
          <label className="field-label" htmlFor={id}>
            Correo electrónico
          </label>
          <input
            className="input"
            id={id}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={200}
            required
          />
        </div>
        <button
          type="submit"
          disabled={fetcher.state !== 'idle'}
          className="label flex min-h-11 items-center gap-2 font-bold text-primary transition-opacity duration-400 hover:opacity-70"
        >
          Suscribirme
          <Icon name="arrow" className="size-4" />
        </button>
      </div>
      <Status result={fetcher.data} />
    </fetcher.Form>
  );
}
