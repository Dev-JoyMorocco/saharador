import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import {useLocation} from 'react-router';
import {Icon} from '~/components/Icon';

type AsideType = 'search' | 'cart' | 'mobile' | 'closed';
type AsideContextValue = {
  type: AsideType;
  open: (mode: AsideType) => void;
  close: () => void;
};

/** Panel lateral sobre <dialog>: foco atrapado y Escape vienen del navegador. */
export function Aside({
  children,
  heading,
  type,
}: {
  children?: ReactNode;
  type: AsideType;
  heading: ReactNode;
}) {
  const {type: activeType, close} = useAside();
  const expanded = type === activeType;
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (expanded && !dialog.open) dialog.showModal();
    if (!expanded && dialog.open) dialog.close();
  }, [expanded]);

  // Clic en el fondo: cierra. Con teclado se cierra con Escape.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onClick = (event: MouseEvent) => {
      if (event.target === dialog) close();
    };
    dialog.addEventListener('click', onClick);
    return () => dialog.removeEventListener('click', onClick);
  }, [close]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      data-lenis-prevent
      onClose={() => {
        if (expanded) close();
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md translate-x-full overflow-y-auto overscroll-contain bg-surface text-on-surface shadow-ambient transition-[translate,display,overlay] transition-discrete duration-400 ease-calm backdrop:bg-on-surface/30 open:translate-x-0 starting:open:translate-x-full"
    >
      <div className="flex min-h-full flex-col px-6 pb-8 sm:px-8">
        <div className="sticky top-0 z-10 -mx-6 flex items-center justify-between bg-surface px-6 py-4 sm:-mx-8 sm:px-8">
          <h2 id={id} className="headline-sm">
            {heading}
          </h2>
          <button
            type="button"
            className="icon-btn -mr-3"
            onClick={close}
            aria-label="Cerrar"
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

const AsideContext = createContext<AsideContextValue | null>(null);

Aside.Provider = function AsideProvider({children}: {children: ReactNode}) {
  const [type, setType] = useState<AsideType>('closed');
  const close = useCallback(() => setType('closed'), []);
  const {pathname} = useLocation();

  useEffect(() => close(), [pathname, close]);

  const value = useMemo(() => ({type, open: setType, close}), [type, close]);
  return (
    <AsideContext.Provider value={value}>{children}</AsideContext.Provider>
  );
};

export function useAside() {
  const aside = useContext(AsideContext);
  if (!aside) {
    throw new Error('useAside must be used within an AsideProvider');
  }
  return aside;
}
