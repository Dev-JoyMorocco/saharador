import {Form} from 'react-router';
import {useAside} from '~/components/Aside';
import {Icon} from '~/components/Icon';

export function SearchAside() {
  const {close} = useAside();
  return (
    <Form action="/search" role="search" onSubmit={close} className="pt-10">
      <label htmlFor="aside-search" className="field-label">
        ¿Qué viaje buscas?
      </label>
      <div className="flex items-center gap-2">
        <input
          id="aside-search"
          className="input"
          name="q"
          type="search"
          required
        />
        <button type="submit" className="icon-btn" aria-label="Buscar">
          <Icon name="arrow" />
        </button>
      </div>
    </Form>
  );
}
