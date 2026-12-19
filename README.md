# saharador

Tienda de viajes en Shopify Hydrogen 2026.4 (React Router, Tailwind v4, Oxygen).

```bash
npm install
cp .env.example .env   # y rellena los valores
npm run dev
```

Comprobaciones: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

- Diseño y tokens: [DESIGN.md](DESIGN.md)
- Marca, contacto y menús de reserva: `app/lib/site.ts`
- Claves de los metafields de viaje: `app/lib/fragments.ts`
- Reglas de reserva (precio total del grupo, cantidad 1, fecha): `app/lib/booking.ts` y `app/routes/cart.tsx`
