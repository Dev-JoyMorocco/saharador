export type MenuLink = {id: string; title: string; url: string};

/** Quita el dominio de la tienda para que los enlaces internos sean rutas. */
export function toMenuLinks(
  items: Array<{id: string; title: string; url?: string | null}>,
  domains: Array<string | undefined>,
): MenuLink[] {
  const internalHosts = domains.filter(Boolean).map(hostOf);
  return items.flatMap(({id, title, url}) => {
    if (!url) return [];
    if (!/^https?:/.test(url)) return [{id, title, url}];
    const parsed = new URL(url);
    const internal =
      parsed.host.endsWith('.myshopify.com') ||
      internalHosts.includes(parsed.host);
    return [
      {
        id,
        title,
        url: internal ? parsed.pathname + parsed.search + parsed.hash : url,
      },
    ];
  });
}

function hostOf(domain?: string) {
  if (!domain) return '';
  return new URL(/^https?:/.test(domain) ? domain : `https://${domain}`).host;
}
