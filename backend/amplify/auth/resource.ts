import { defineAuth } from '@aws-amplify/backend';

/** Ingreso con correo y contraseña: lo mínimo para que cada persona guarde su semana. */
export const auth = defineAuth({
  loginWith: {
    email: true,
  },
});
