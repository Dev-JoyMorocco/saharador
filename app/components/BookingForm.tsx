import {CartForm, type MappedProductOptions} from '@shopify/hydrogen';
import {useEffect, useId, useRef, useState} from 'react';
import {Link, useNavigate, type FetcherWithComponents} from 'react-router';
import type {ProductVariantFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {Icon} from '~/components/Icon';
import {DATE_ATTRIBUTE, EDIT_PARAM, shortLineId} from '~/lib/booking';
import {formatDate, formatPrice} from '~/lib/format';

type CartActionData = {errors?: Array<{message: string}> | null};

const GROUP_OPTION = /persona|viajero|participante|grupo|pax|group|travell?er/i;

export function BookingForm({
  options,
  variant,
  minDate,
  editing,
}: {
  options: MappedProductOptions[];
  variant: ProductVariantFragment | null | undefined;
  minDate: string;
  /** Línea del carrito que se está modificando, si la hay. */
  editing: {id: string; date: string} | null;
}) {
  const [date, setDate] = useState(editing?.date ?? '');
  const dateId = useId();
  const navigate = useNavigate();

  const selectValue = (query: string) => {
    const params = new URLSearchParams(query);
    if (editing) params.set(EDIT_PARAM, shortLineId(editing.id));
    void navigate(`?${params}`, {replace: true, preventScrollReset: true});
  };

  // Shopify añade una opción «Title» ficticia a los productos sin variantes.
  const visibleOptions = options.filter(
    ({name, optionValues}) =>
      !(name === 'Title' && optionValues.length === 1) &&
      (optionValues.length > 1 || GROUP_OPTION.test(name)),
  );
  const group = variant?.selectedOptions.find(({name}) =>
    GROUP_OPTION.test(name),
  )?.value;
  // El precio de la variante es el total del grupo; arriba se muestra por
  // persona solo si el grupo es un número exacto de viajeros.
  const people = /^\d+$/.test(group ?? '') ? Number(group) : 0;
  const perPerson = (price: {amount: string; currencyCode: string}) =>
    formatPrice({
      ...price,
      amount: String(Number(price.amount) / (people || 1)),
    } as Parameters<typeof formatPrice>[0]);
  const available = Boolean(variant?.availableForSale);

  const attributes = [{key: DATE_ATTRIBUTE, value: date}];
  const form = variant
    ? editing
      ? {
          action: CartForm.ACTIONS.LinesUpdate,
          inputs: {
            lines: [
              {
                id: editing.id,
                merchandiseId: variant.id,
                quantity: 1,
                attributes,
              },
            ],
          },
        }
      : {
          action: CartForm.ACTIONS.LinesAdd,
          inputs: {
            lines: [
              {
                merchandiseId: variant.id,
                quantity: 1,
                attributes,
                selectedVariant: variant,
              },
            ],
          },
        }
    : null;

  return (
    <div className="space-y-8 bg-surface-container-lowest p-6 shadow-ambient sm:p-10 xl:p-12">
      <div>
        <p className="overline-label">Inversión</p>
        {variant ? (
          <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
            <span className="font-headline text-4xl xl:text-5xl">
              {perPerson(variant.price)}
            </span>
            {variant.compareAtPrice && (
              <s className="text-secondary">
                {perPerson(variant.compareAtPrice)}
              </s>
            )}
            <span className="label text-secondary">
              {people ? '/ por persona' : '/ total del grupo'}
            </span>
          </p>
        ) : (
          <p className="mt-2 font-headline text-2xl">No disponible</p>
        )}
      </div>

      {visibleOptions.map((option) => (
        <OptionField key={option.name} option={option} onSelect={selectValue} />
      ))}

      {form && (
        <CartForm route="/cart" {...(form as Parameters<typeof CartForm>[0])}>
          {(fetcher: FetcherWithComponents<CartActionData>) => (
            <BookingFields fetcher={fetcher} editing={Boolean(editing)}>
              <div>
                <label htmlFor={dateId} className="field-label">
                  Elige la salida
                </label>
                <input
                  id={dateId}
                  className="input"
                  type="date"
                  required
                  min={minDate}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              </div>

              {variant && (
                <dl className="space-y-3 bg-surface-container-low p-6">
                  <SummaryRow
                    label="Salida"
                    value={date ? formatDate(date) : 'Por elegir'}
                  />
                  {group && <SummaryRow label="Viajeros" value={group} />}
                  <div className="flex flex-wrap items-center justify-between gap-x-4 pt-3">
                    <dt className="text-sm font-bold tracking-label uppercase">
                      Total del viaje
                    </dt>
                    <dd className="font-headline text-2xl text-primary">
                      {formatPrice(variant.price)}
                    </dd>
                  </div>
                </dl>
              )}

              <button
                type="submit"
                disabled={!available || fetcher.state !== 'idle'}
                className="btn btn-primary w-full px-6 py-6"
              >
                {!available
                  ? 'No disponible'
                  : fetcher.state !== 'idle'
                    ? 'Un momento…'
                    : editing
                      ? 'Guardar cambios'
                      : 'Asegura tu reserva'}
              </button>
              {editing && (
                <Link
                  to="/cart"
                  className="label block text-center text-secondary hover:text-primary"
                >
                  Cancelar y volver a la selección
                </Link>
              )}
            </BookingFields>
          )}
        </CartForm>
      )}
      <p className="label text-center text-secondary">Pago seguro</p>
    </div>
  );
}

function BookingFields({
  fetcher,
  editing,
  children,
}: {
  fetcher: FetcherWithComponents<CartActionData>;
  editing: boolean;
  children: React.ReactNode;
}) {
  const {open} = useAside();
  const navigate = useNavigate();
  const submitted = useRef(false);
  const errors = fetcher.data?.errors;

  // Solo al terminar un envío correcto: abre la selección o vuelve a ella.
  useEffect(() => {
    if (fetcher.state === 'submitting') submitted.current = true;
    if (fetcher.state !== 'idle' || !submitted.current) return;
    submitted.current = false;
    if (errors?.length) return;
    if (editing) void navigate('/cart');
    else open('cart');
  }, [fetcher.state, errors, editing, navigate, open]);

  return (
    <div className="space-y-8">
      {children}
      {fetcher.state === 'idle' && Boolean(errors?.length) && (
        <p role="alert" className="text-sm text-error">
          {errors?.map(({message}) => message).join(' ')}
        </p>
      )}
    </div>
  );
}

function SummaryRow({label, value}: {label: string; value: string}) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="label text-secondary">{label}</dt>
      <dd className="text-right text-sm">{value}</dd>
    </div>
  );
}

function OptionField({
  option,
  onSelect,
}: {
  option: MappedProductOptions;
  onSelect: (variantUriQuery: string) => void;
}) {
  const id = useId();
  const values = option.optionValues;
  const index = values.findIndex(({selected}) => selected);

  if (!GROUP_OPTION.test(option.name)) {
    return (
      <div>
        <label htmlFor={id} className="field-label">
          {option.name}
        </label>
        <select
          id={id}
          className="input"
          value={values[index]?.variantUriQuery ?? ''}
          onChange={(event) => onSelect(event.target.value)}
        >
          {values.map((value) => (
            <option
              key={value.name}
              value={value.variantUriQuery}
              disabled={!value.exists}
            >
              {value.name}
              {value.exists && !value.available ? ' (agotado)' : ''}
            </option>
          ))}
        </select>
      </div>
    );
  }

  // Tamaño de grupo: − / + recorre las variantes, nunca cambia la cantidad.
  const previous = values.slice(0, Math.max(index, 0)).reverse();
  const next = values.slice(index + 1);
  const step = (candidates: typeof values) => {
    const target = candidates.find(({exists}) => exists);
    return {
      disabled: !target,
      onClick: () => target && onSelect(target.variantUriQuery),
    };
  };

  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="field-label">
        Número de viajeros
      </p>
      <div className="flex items-center justify-between border-b border-outline-variant py-1">
        <button
          type="button"
          className="icon-btn"
          aria-label="Grupo más pequeño"
          {...step(previous)}
        >
          <Icon name="minus" />
        </button>
        <output
          aria-live="polite"
          className="text-center font-headline text-xl"
        >
          {values[index]?.name}
        </output>
        <button
          type="button"
          className="icon-btn"
          aria-label="Grupo más grande"
          {...step(next)}
        >
          <Icon name="plus" />
        </button>
      </div>
    </div>
  );
}
