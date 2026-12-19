/**
 * Marca contenido inventado por el diseño. Úsalo siempre detrás de
 * `import.meta.env.DEV &&`: así el compilador elimina también el texto y las
 * imágenes de los archivos de producción.
 */
export function Provisional({children}: {children: React.ReactNode}) {
  return (
    <div className="relative">
      <span className="label absolute top-0 right-0 z-20 bg-error px-3 py-1 text-white">
        Provisional
      </span>
      {children}
    </div>
  );
}
