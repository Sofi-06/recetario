import { defineBackend } from '@aws-amplify/backend';

import { auth } from './auth/resource';
import { data } from './data/resource';
import { generateWeek } from './functions/generate-week/resource';

/**
 * Backend de Recetario sobre AWS Amplify (Gen 3):
 * - auth: correo y contraseña, sin costo extra en el plan gratis.
 * - data: recetas, semanas planeadas y ajustes de la persona.
 * - generateWeek: función que arma la semana dentro del presupuesto.
 */
defineBackend({
  auth,
  data,
  generateWeek,
});
