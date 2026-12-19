// NOTE: https://shopify.dev/docs/api/storefront/latest/queries/cart
export const CART_QUERY_FRAGMENT = `#graphql
  fragment Money on MoneyV2 {
    currencyCode
    amount
  }
  fragment CartLine on CartLine {
    id
    quantity
    attributes {
      key
      value
    }
    cost {
      totalAmount {
        ...Money
      }
      amountPerQuantity {
        ...Money
      }
      compareAtAmountPerQuantity {
        ...Money
      }
    }
    merchandise {
      ... on ProductVariant {
        id
        availableForSale
        compareAtPrice {
          ...Money
        }
        price {
          ...Money
        }
        requiresShipping
        title
        image {
          id
          url
          altText
          width
          height

        }
        product {
          handle
          title
          id
          vendor
          productType
        }
        selectedOptions {
          name
          value
        }
      }
    }
    parentRelationship {
      parent {
        id
      }
    }
  }
  fragment CartLineComponent on ComponentizableCartLine {
    id
    quantity
    attributes {
      key
      value
    }
    cost {
      totalAmount {
        ...Money
      }
      amountPerQuantity {
        ...Money
      }
      compareAtAmountPerQuantity {
        ...Money
      }
    }
    merchandise {
      ... on ProductVariant {
        id
        availableForSale
        compareAtPrice {
          ...Money
        }
        price {
          ...Money
        }
        requiresShipping
        title
        image {
          id
          url
          altText
          width
          height
        }
        product {
          handle
          title
          id
          vendor
          productType
        }
        selectedOptions {
          name
          value
        }
      }
    }
    lineComponents {
      ...CartLine
    }
  }
  fragment CartApiQuery on Cart {
    updatedAt
    id
    appliedGiftCards {
      id
      lastCharacters
      amountUsed {
        ...Money
      }
    }
    checkoutUrl
    totalQuantity
    buyerIdentity {
      countryCode
      customer {
        id
        email
        firstName
        lastName
        displayName
      }
      email
      phone
    }
    lines(first: $numCartLines) {
      nodes {
        ...CartLine
      }
      nodes {
        ...CartLineComponent
      }
    }
    cost {
      subtotalAmount {
        ...Money
      }
      totalAmount {
        ...Money
      }
      totalDutyAmount {
        ...Money
      }
      totalTaxAmount {
        ...Money
      }
    }
    note
    attributes {
      key
      value
    }
    discountCodes {
      code
      applicable
    }
  }
` as const;

/**
 * Respuesta de las mutaciones del carrito. Incluye las líneas porque
 * app/routes/cart.tsx comprueba que ninguna tenga cantidad mayor que 1.
 */
export const CART_MUTATE_FRAGMENT = `#graphql
  fragment CartApiMutation on Cart {
    id
    totalQuantity
    checkoutUrl
    lines(first: 250) {
      nodes {
        id
        quantity
      }
    }
  }
` as const;

const MENU_FRAGMENT = `#graphql
  fragment MenuItem on MenuItem {
    id
    resourceId
    tags
    title
    type
    url
  }
  fragment ChildMenuItem on MenuItem {
    ...MenuItem
  }
  fragment ParentMenuItem on MenuItem {
    ...MenuItem
    items {
      ...ChildMenuItem
    }
  }
  fragment Menu on Menu {
    id
    items {
      ...ParentMenuItem
    }
  }
` as const;

export const HEADER_QUERY = `#graphql
  fragment Shop on Shop {
    id
    name
    description
    primaryDomain {
      url
    }
    brand {
      logo {
        image {
          url
        }
      }
    }
  }
  query Header(
    $country: CountryCode
    $headerMenuHandle: String!
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    shop {
      ...Shop
    }
    menu(handle: $headerMenuHandle) {
      ...Menu
    }
  }
  ${MENU_FRAGMENT}
` as const;

export const FOOTER_QUERY = `#graphql
  query Footer(
    $country: CountryCode
    $footerMenuHandle: String!
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    menu(handle: $footerMenuHandle) {
      ...Menu
    }
  }
  ${MENU_FRAGMENT}
` as const;

/**
 * Claves de los metafields de cada viaje, tal como existen en la tienda de
 * origen. Este es el único sitio donde hay que cambiarlas.
 */
export const TOUR_CARD_FRAGMENT = `#graphql
  fragment TourCard on Product {
    id
    handle
    title
    productType
    featuredImage {
      id
      altText
      url
      width
      height
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
      maxVariantPrice {
        amount
        currencyCode
      }
    }
    duration: metafield(namespace: "details", key: "duration") {
      type
      value
    }
    destination: metafield(namespace: "details", key: "to_") {
      type
      value
    }
    basePrice: metafield(namespace: "details", key: "base_price") {
      type
      value
    }
    basePriceUnit: metafield(namespace: "details", key: "base_price_person") {
      type
      value
    }
  }
` as const;

export const TOUR_FIELDS_FRAGMENT = `#graphql
  fragment TourFields on Product {
    duration: metafield(namespace: "details", key: "duration") {
      type
      value
    }
    origin: metafield(namespace: "details", key: "from") {
      type
      value
    }
    destination: metafield(namespace: "details", key: "to_") {
      type
      value
    }
    board: metafield(namespace: "details", key: "regimen") {
      type
      value
    }
    highlights: metafield(namespace: "description", key: "Highlights") {
      type
      value
    }
    itinerary: metafield(namespace: "description", key: "Itinerary") {
      type
      value
    }
    included: metafield(namespace: "description", key: "Included") {
      type
      value
    }
    notIncluded: metafield(namespace: "description", key: "Not_Included") {
      type
      value
    }
    goodToKnow: metafield(namespace: "description", key: "Things_to_know") {
      type
      value
    }
    faqs: metafield(namespace: "custom", key: "faqs") {
      type
      value
      reference {
        ... on Metaobject {
          fields {
            key
            type
            value
            references(first: 50) {
              nodes {
                ... on Metaobject {
                  fields {
                    key
                    type
                    value
                  }
                }
              }
            }
          }
        }
      }
    }
  }
` as const;
