/**
 * Datos de marca y contacto en un solo lugar.
 * `null` = todavía no tenemos el dato real: la web lo omite en producción.
 */
export const SITE = {
  name: 'Saharador',
  contact: {
    email: null as string | null,
    phone: null as string | null,
    address: null as string[] | null,
  },
  social: [] as Array<{title: string; url: string}>,
};

/** Se usan solo si la tienda no tiene los menús `main-menu` / `footer`. */
export const FALLBACK_MENU = [
  {id: 'viajes', title: 'Viajes', url: '/collections'},
  {id: 'nosotros', title: 'Nosotros', url: '/pages/nosotros'},
];
export const FALLBACK_FOOTER_MENU = [
  {id: 'contacto', title: 'Contacto', url: '/pages/contacto'},
  {id: 'diario', title: 'Diario', url: '/blogs/diario'},
  {id: 'privacidad', title: 'Privacidad', url: '/policies/privacy-policy'},
];

export function pageTitle(title?: string | null) {
  return title ? `${title} | ${SITE.name}` : SITE.name;
}
