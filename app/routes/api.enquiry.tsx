import {data} from 'react-router';
import type {Route} from './+types/api.enquiry';

export type EnquiryResult = {ok: boolean; message: string};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function reply(status: number, message: string) {
  return data<EnquiryResult>({ok: status === 200, message}, {status});
}

/**
 * Consultas y altas del boletín. Se reenvían a ENQUIRY_WEBHOOK_URL; si no está
 * configurado lo decimos, en lugar de fingir que el mensaje ha llegado.
 */
export async function action({request, context}: Route.ActionArgs) {
  const form = await request.formData();
  const field = (name: string, max: number) => {
    const value = form.get(name);
    return typeof value === 'string' ? value.trim().slice(0, max) : '';
  };

  const success = 'Gracias. Hemos recibido tu mensaje.';
  if (field('website', 10)) return reply(200, success);

  const type = field('type', 20) === 'boletin' ? 'boletin' : 'consulta';
  const email = field('email', 200);
  const name = field('name', 120);
  const message = field('message', 4000);

  if (!EMAIL.test(email)) {
    return reply(400, 'Revisa tu correo electrónico.');
  }
  if (type === 'consulta' && (!name || !message)) {
    return reply(400, 'Completa tu nombre y tu mensaje.');
  }

  const endpoint = context.env.ENQUIRY_WEBHOOK_URL;
  if (!endpoint) {
    return reply(
      503,
      'El formulario todavía no está conectado: tu mensaje no se ha enviado.',
    );
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(
        type === 'boletin' ? {type, email} : {type, email, name, message},
      ),
    });
    if (!response.ok) throw new Error(`Webhook: ${response.status}`);
  } catch (error) {
    console.error(error);
    return reply(502, 'No hemos podido enviar tu mensaje. Inténtalo de nuevo.');
  }
  return reply(200, success);
}
