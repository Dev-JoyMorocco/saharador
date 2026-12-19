import {Link} from 'react-router';

export function NotFound({status}: {status: number}) {
  const missing = status === 404;
  return (
    <section className="container-page page-top flex min-h-[80vh] flex-col justify-center pb-section">
      <p className="overline-label mb-6">
        {missing ? 'Error 404' : `Error ${status}`}
      </p>
      <h1 className="display-md max-w-4xl italic">
        {missing
          ? 'Este camino se pierde entre las dunas.'
          : 'Algo no ha salido bien.'}
      </h1>
      <p className="body-muted mt-8 max-w-md text-lg">
        {missing
          ? 'La página que buscas no existe o ha cambiado de lugar.'
          : 'Vuelve a intentarlo en unos minutos.'}
      </p>
      <div className="mt-12 flex flex-wrap gap-6">
        <Link to="/collections" className="btn btn-primary">
          Explorar viajes
        </Link>
        <Link to="/" className="btn btn-secondary">
          Volver al inicio
        </Link>
      </div>
    </section>
  );
}
