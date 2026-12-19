import {useLoaderData, data, Link, type HeadersFunction} from 'react-router';
import type {Route} from './+types/cart';
import type {CartQueryDataReturn} from '@shopify/hydrogen';
import {CartForm} from '@shopify/hydrogen';
import compassImage from '~/assets/stitch/carrito-brujula.jpg';
import {CartMain} from '~/components/CartMain';
import {getDeparture, isValidDeparture} from '~/lib/booking';
import {pageTitle} from '~/lib/site';

export const meta: Route.MetaFunction = () => {
  return [{title: pageTitle('Tu selección')}];
};

export const headers: HeadersFunction = ({actionHeaders}) => actionHeaders;

export async function action({request, context}: Route.ActionArgs) {
  const {cart} = context;

  const formData = await request.formData();

  const {action, inputs} = CartForm.getFormInput(formData);

  if (!action) {
    throw new Error('No action provided');
  }

  if (
    (action === CartForm.ACTIONS.LinesAdd ||
      action === CartForm.ACTIONS.LinesUpdate) &&
    !inputs.lines.every((line) =>
      isValidDeparture(getDeparture(line.attributes)),
    )
  ) {
    return data(
      {
        cart: null,
        errors: [{message: 'Elige una fecha de salida a partir de mañana.'}],
        warnings: [],
        analytics: {cartId: undefined},
      },
      {status: 400},
    );
  }

  let status = 200;
  let result: CartQueryDataReturn;

  switch (action) {
    case CartForm.ACTIONS.LinesAdd:
      result = await cart.addLines(inputs.lines);
      break;
    case CartForm.ACTIONS.LinesUpdate:
      result = await cart.updateLines(inputs.lines);
      break;
    case CartForm.ACTIONS.LinesRemove:
      result = await cart.removeLines(inputs.lineIds);
      break;
    case CartForm.ACTIONS.DiscountCodesUpdate: {
      const formDiscountCode = inputs.discountCode;

      // User inputted discount code
      const discountCodes = (
        formDiscountCode ? [formDiscountCode] : []
      ) as string[];

      // Combine discount codes already applied on cart
      discountCodes.push(...inputs.discountCodes);

      result = await cart.updateDiscountCodes(discountCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesAdd: {
      const formGiftCardCode = inputs.giftCardCode;

      const giftCardCodes = (
        formGiftCardCode ? [formGiftCardCode] : []
      ) as string[];

      result = await cart.addGiftCardCodes(giftCardCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesRemove: {
      const appliedGiftCardIds = inputs.giftCardCodes as string[];
      result = await cart.removeGiftCardCodes(appliedGiftCardIds);
      break;
    }
    case CartForm.ACTIONS.BuyerIdentityUpdate: {
      result = await cart.updateBuyerIdentity({
        ...inputs.buyerIdentity,
      });
      break;
    }
    default:
      throw new Error(`${action} cart action is not defined`);
  }

  // El precio de la variante es el total del grupo: la cantidad siempre es 1.
  // Shopify suma cantidades cuando dos líneas quedan idénticas.
  const multiplied = result?.cart?.lines?.nodes.filter(
    ({quantity}) => quantity > 1,
  );
  if (multiplied?.length) {
    result = await cart.updateLines(
      multiplied.map(({id}) => ({id, quantity: 1})),
    );
  }

  const cartId = result?.cart?.id;
  const headers = cartId ? cart.setCartId(result.cart.id) : new Headers();
  const {cart: cartResult, errors, warnings} = result;

  const redirectTo = formData.get('redirectTo') ?? null;
  if (typeof redirectTo === 'string') {
    status = 303;
    headers.set('Location', redirectTo);
  }

  return data(
    {
      cart: cartResult,
      errors,
      warnings,
      analytics: {
        cartId,
      },
    },
    {status, headers},
  );
}

export async function loader({context}: Route.LoaderArgs) {
  const {cart} = context;
  return await cart.get();
}

export default function Cart() {
  const cart = useLoaderData<typeof loader>();

  return (
    <div className="container-page page-top pb-section lg:px-20">
      <header className="mb-20">
        <p className="overline-label mb-4">Tu selección</p>
        <h1 className="display-md">La selección</h1>
        <p className="mt-6 max-w-md leading-relaxed text-on-surface-variant">
          Perfila tu viaje hacia lo extraordinario. Revisa los destinos elegidos
          antes de la confirmación final.
        </p>
      </header>

      <CartMain layout="page" cart={cart} />

      <section
        data-reveal
        className="mt-32 grid items-center gap-12 md:mt-48 md:grid-cols-2 md:gap-20"
      >
        <img
          src={compassImage}
          alt="Brújula y cuaderno de viaje sobre un mapa"
          width={512}
          height={512}
          loading="lazy"
          className="order-2 aspect-[4/5] w-full object-cover grayscale md:order-1"
        />
        <div className="order-1 space-y-8 md:order-2">
          <p className="overline-label">Un complemento elegido</p>
          <h2 className="headline-lg">
            Completa
            <br />
            el viaje
          </h2>
          <p className="max-w-sm text-lg leading-relaxed text-on-surface-variant">
            Añade otra experiencia a tu expedición.
          </p>
          <Link to="/collections" className="link-underline">
            Descubrir más viajes
          </Link>
        </div>
      </section>
    </div>
  );
}
