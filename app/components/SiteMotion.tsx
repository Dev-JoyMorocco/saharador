import Lenis from 'lenis';
import {useEffect, useRef} from 'react';
import {useLocation} from 'react-router';
import {useAside} from '~/components/Aside';

/** Posición en la página sin contar el desplazamiento de los revelados. */
function documentTop(element: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

/** Scroll suave (Lenis), revelados y enlaces a secciones. No pinta nada. */
export function SiteMotion() {
  const lenisRef = useRef<Lenis | null>(null);
  const {pathname} = useLocation();
  const {type} = useAside();

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // `syncTouch` queda desactivado: en pantallas táctiles el scroll es nativo.
    const lenis = new Lenis({autoRaf: true, duration: 1.1});
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (type === 'closed') lenisRef.current?.start();
    else lenisRef.current?.stop();
  }, [type]);

  // Al cambiar de página, descarta la inercia de la anterior.
  useEffect(() => {
    const lenis = lenisRef.current;
    lenis?.resize();
    lenis?.scrollTo(window.scrollY, {immediate: true, force: true});
  }, [pathname]);

  /**
   * Enlaces #sección de la misma página. Los gestionamos aquí porque la
   * restauración de scroll de React Router ignora el segundo clic.
   */
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link = (event.target as Element).closest?.('a[href*="#"]');
      if (!(link instanceof HTMLAnchorElement)) return;
      if (
        link.origin !== location.origin ||
        link.pathname !== location.pathname ||
        !link.hash
      )
        return;
      const target = document.getElementById(
        decodeURIComponent(link.hash.slice(1)),
      );
      if (!target) return;

      event.preventDefault();
      // replaceState conserva el estado interno de React Router.
      history.replaceState(history.state, '', link.hash);
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const top = documentTop(target) - margin;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(top, {
          onComplete: () => target.focus({preventScroll: true}),
        });
      } else {
        window.scrollTo({top});
        target.focus({preventScroll: true});
      }
    }
    // En captura, antes de que React Router vea el clic.
    document.addEventListener('click', onClick, {capture: true});
    return () =>
      document.removeEventListener('click', onClick, {capture: true});
  }, []);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const {isIntersecting, target} of entries) {
          if (!isIntersecting) continue;
          (target as HTMLElement).dataset.reveal = 'visible';
          observer.unobserve(target);
        }
      },
      {rootMargin: '0px 0px -10% 0px'},
    );
    const scan = () => {
      for (const element of document.querySelectorAll<HTMLElement>(
        '[data-reveal]',
      )) {
        if (seen.has(element)) continue;
        seen.add(element);
        // Lo que ya está en pantalla no se oculta: evita parpadeos.
        if (element.getBoundingClientRect().top < window.innerHeight) continue;
        element.dataset.reveal = 'pending';
        observer.observe(element);
      }
    };
    scan();
    const mutations = new MutationObserver(scan);
    mutations.observe(document.body, {childList: true, subtree: true});
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}
