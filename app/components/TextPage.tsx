/** Plantilla editorial para páginas, políticas y artículos. */
export function TextPage({
  overline,
  title,
  html,
  children,
}: {
  overline?: React.ReactNode;
  title: string;
  html?: string;
  children?: React.ReactNode;
}) {
  return (
    <article className="container-page page-top pb-section">
      <header className="mb-16 max-w-4xl">
        {overline && <div className="overline-label mb-4">{overline}</div>}
        <h1 className="display-md">{title}</h1>
      </header>
      <div className="grid md:grid-cols-12">
        <div className="min-w-0 md:col-span-8 md:col-start-5 lg:col-span-7 lg:col-start-6">
          {html && (
            <div
              className="rich-text text-on-surface-variant"
              dangerouslySetInnerHTML={{__html: html}}
            />
          )}
          {children}
        </div>
      </div>
    </article>
  );
}
