import { defineFunction } from '@aws-amplify/backend';

/** Arma una semana de comidas que quepa en el presupuesto de la persona. */
export const generateWeek = defineFunction({
  name: 'generate-week',
  entry: './handler.ts',
  resourceGroupName: 'data',
  timeoutSeconds: 20,
  memoryMB: 512,
});
