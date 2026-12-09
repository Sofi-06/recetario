import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

import { generateWeek } from '../functions/generate-week/resource';

/** Una línea de ingredientes de una receta. */
const IngredientLine = a.customType({
  productId: a.string().required(),
  name: a.string().required(),
  quantity: a.float().required(),
  unit: a.string().required(),
  cost: a.integer().required(),
});

/** Una comida dentro de un día del plan. */
const MealSlot = a.customType({
  mealType: a.string().required(),
  recipeSlug: a.string().required(),
  name: a.string().required(),
  cost: a.integer().required(),
});

/** Un día del plan con sus tres comidas. */
const PlannedDay = a.customType({
  date: a.string().required(),
  meals: a.ref('MealSlot').array().required(),
  total: a.integer().required(),
});

/** Lo que devuelve la función que arma la semana. */
const GeneratedWeek = a.customType({
  weekStart: a.string().required(),
  budget: a.integer().required(),
  total: a.integer().required(),
  days: a.ref('PlannedDay').array().required(),
});

const schema = a.schema({
  Recipe: a
    .model({
      slug: a.string().required(),
      name: a.string().required(),
      mealTypes: a.string().array().required(),
      tags: a.string().array(),
      icon: a.string(),
      cost: a.integer().required(),
      ingredients: a.ref('IngredientLine').array(),
    })
    .authorization((allow) => [allow.guest().to(['read']), allow.owner()]),

  WeekPlan: a
    .model({
      weekStart: a.string().required(),
      budget: a.integer().required(),
      days: a.ref('PlannedDay').array().required(),
      fridge: a.string().array(),
      checked: a.string().array(),
    })
    .authorization((allow) => [allow.owner()]),

  UserSettings: a
    .model({
      weeklyBudget: a.integer().required(),
      householdSize: a.integer(),
      city: a.string(),
    })
    .authorization((allow) => [allow.owner()]),

  generateWeekPlan: a
    .query()
    .arguments({
      weekStart: a.string().required(),
      budget: a.integer().required(),
      seed: a.integer(),
    })
    .returns(a.ref('GeneratedWeek'))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(generateWeek)),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});
