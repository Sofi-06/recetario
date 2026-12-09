# Cómo está armado el back

El back es un servidor local que corre en Node. Guarda las cuentas, las semanas, la despensa y el catálogo,
y entrega todo ya resuelto: el front no calcula precios ni guarda datos.

```
frontend/            React. Solo pide y pinta.
backend/local/       API local (Node + TypeScript).
  server.ts          rutas HTTP, sesión con cookie, sirve el front compilado
  auth.ts            cuentas con scrypt, sesiones y recuperación
  db.ts              base en un JSON (backend/local/.data/db.json, no se versiona)
  payload.ts         arma la semana costeada, la lista, el texto de compartir y las candidatas
  catalog.ts         lee backend/data/catalog.json
  seed.ts            exporta el catálogo del paquete de dominio a JSON
  check.ts           revisa que ninguna receta quede sin precio, pasos o foto
backend/data/
  catalog.json       productos, recetas y precios con tienda, fecha y URL
packages/domain/     la matemática: costos, generador de semana, lista del mercado
backend/amplify/     la misma app para Amplify (auth, data, lambda). Todavía sin desplegar.
```

## Correrlo

```bash
npm install
npm run build                                  # compila el front
npm --workspace recetario-backend run dev      # http://localhost:8787
```

Abre `http://localhost:8787` y entra con **modo demo**, o crea una cuenta. El servidor sirve el front y la
API en el mismo origen, así que la cookie de sesión funciona sin CORS.

Para desarrollo con recarga del front: `npm run dev` (Vite en 5173) hace proxy de `/api` a 8787.

## Rutas de la API

| Método | Ruta | Qué hace |
| --- | --- | --- |
| POST | `/api/auth/signup` | crea la cuenta y abre sesión |
| POST | `/api/auth/signin` | inicia sesión |
| POST | `/api/auth/demo` | sesión de demostración |
| POST | `/api/auth/signout` | cierra sesión |
| GET | `/api/auth/me` | quién está conectado |
| POST | `/api/auth/recover` | genera token de recuperación (en local no hay envío de correo) |
| POST | `/api/auth/reset` | cambia la contraseña con ese token |
| GET | `/api/bootstrap` | usuario, catálogo, semana, despensa y sugerencias |
| PATCH | `/api/week` | presupuesto, estilo, marcar comprado, cambiar plato, generar, reiniciar, deshacer |
| POST | `/api/week/switch` | ir a otra semana (la crea si no existe) |
| POST | `/api/pantry` | agregar ingrediente a la despensa |
| DELETE | `/api/pantry/:productId` | quitarlo |
| POST | `/api/week/ai-plan` | semana armada con IA a partir del presupuesto (si `RECETARIO_AI=on`) |
| POST | `/api/recipes/draft` | borrador de receta con IA (si `RECETARIO_AI=on`) |
| GET | `/api/catalog` | recetas con su costo |
| GET | `/api/recipes/:slug` | una receta |

Todas las rutas menos las de sesión y el catálogo necesitan sesión. Si falta, responden 401.

## Qué quedó en el servidor

- Costo de cada receta, total del menú, porcentaje del presupuesto y costo por comida.
- Lista del mercado agrupada, con lo que ya está en la despensa descontado.
- Texto de la lista para compartir por WhatsApp.
- Recetas candidatas para cada tipo de comida, ya ordenadas por precio.
- Generación de la semana, cambio de plato, reinicio y deshacer.
- Cuentas, contraseñas (scrypt), sesiones y recuperación.

El front conserva solo el formato (`formatCOP`, `formatQuantity`), las etiquetas y las fechas de la
interfaz, que son presentación. Importa `@recetario/domain/ui` y los tipos de `@recetario/domain/api`; no
arrastra el catálogo: el bundle bajó de 221 kB a 193 kB cuando se quitó.

## Cómo encaja con Amplify

La API local imita los modelos de Amplify para que el cambio sea de capa, no de lógica:

| Local | Amplify |
| --- | --- |
| `auth.ts` (scrypt + cookie) | Cognito con correo y contraseña |
| `db.ts` + `catalog.json` | Data: `Recipe`, `Product`, `PriceEntry`, `PantryItem`, `WeekPlan`, `UserSettings` |
| `payload.ts` (semana y lista) | la misma lógica dentro de la lambda `generate-week` |
| `seed.ts` | siembra de Data con el mismo `catalog.json` |

Falta, cuando haya cuenta de AWS: conectar el front con `Amplify.configure`, cambiar `api.ts` por las
llamadas de Amplify Data y subir las fotos a Storage. La lambda `generateWeekPlan` ya existe en
`backend/amplify/` y usa el mismo paquete de dominio.

## IA opcional

`backend/local/ai.ts` (borradores de recetas) y `backend/local/ai-plan.ts` (semana desde un presupuesto)
usan Gemini con la clave de `GEMINI_API_KEY` del `.env`. Están apagados por defecto (`RECETARIO_AI=off`) y
no participan en ningún cálculo de precios. Ver `docs/recetas-ia.md`.

## Lo que todavía no hace

- No envía correos: la recuperación de contraseña genera un token y lo devuelve solo en modo local.
- Los botones de Google y AWS del ingreso son avisos, no inicio de sesión real.
- Las fotos se sirven como archivos del front; en Amplify irían a Storage.
