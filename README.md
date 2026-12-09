# Recetario

Planificador de comidas para una persona que vive sola y compra en la plaza. Arma el menú de la semana,
calcula cuánto cuesta cada plato y convierte el menú en la lista del mercado, descontando lo que ya hay en
la nevera.

Proyecto para el hackathon **AWS Amplify Your Ideas**, categoría **#daily-life-enhancement**.

![Inicio](docs/capturas/inicio.png)

## El problema

Planear qué comer toda la semana y que además alcance la plata es trabajo de oficina: uno termina yendo a
la tienda tres veces, comprando de más y botando comida. Las apps de recetas asumen que uno tiene tiempo y
presupuesto de sobra. Esta hace lo contrario: parte del presupuesto y termina en una lista de mercado que
suma exactamente lo mismo que el menú.

## Qué hace hoy

- **Cuenta propia**: registro e inicio de sesión con correo y contraseña, guardados en el back local (el
  servidor de `backend/local`). También hay un botón **Entrar en modo demo** para probar sin crear cuenta.
- **Menú semanal de 21 comidas** (desayuno, almuerzo y cena), con el costo de cada plato y el total del día.
- **Tres formas de armar el menú**: económico (lo más barato primero), variado (de todo un poco) y rápido
  (platos de pocos minutos).
- **Presupuesto editable**: si el menú se pasa, se regenera con platos más económicos hasta caber.
- **Cambiar un plato** y ver en el momento cuánto sube o baja la semana y cómo cambia la lista.
- **Agregar un plato** a cualquier día y comida desde un solo diálogo.
- **Receta de cada plato**: ingredientes con cantidades y pasos de cocina, con enlace propio
  (`#receta/pollo-guisado`) para compartirla.
- **Lista del mercado** agrupada por sección (verduras y frutas, granos y despensa, proteínas, lácteos y
  pan), con cantidades y precios. Los precios salen de páginas públicas de D1 y Éxito consultadas el 9 de
  diciembre de 2026, con la regla del más barato por unidad; el detalle por ingrediente está en
  `packages/domain/src/prices.ts` y el resumen en `docs/precios.md`.
- **Mi despensa**: lo que ya hay en la nevera, editable; eso se descuenta de la lista del mercado.
- **Compartir la lista** como texto para pegarla en WhatsApp.
- **Vista de celular**: barra inferior de navegación y las mismas pantallas en una columna.

## Diseño

- Fondo crema `#f3efe0`, tarjetas `#fbf9f1`, verde salvia `#6f7f4c` y durazno para los acentos.
- Títulos en **Fraunces**, texto en **Inter**.
- Barra lateral con el logo de hoja, las cinco secciones y "Tunja, Boyacá" al pie.
- Barra superior con el nombre, el lema *Planifica. Cocina. Disfruta.*, la campana y el avatar.
- En celular la barra lateral se convierte en una barra inferior con íconos.

## Capturas

| Inicio | Mi menú semanal |
| --- | --- |
| ![Inicio](docs/capturas/inicio.png) | ![Menú](docs/capturas/menu.png) |

| Receta | Lista del mercado |
| --- | --- |
| ![Receta](docs/capturas/receta.png) | ![Lista](docs/capturas/lista.png) |

| Mi despensa | Ingreso |
| --- | --- |
| ![Despensa](docs/capturas/despensa.png) | ![Ingreso](docs/capturas/ingreso.png) |

## Cómo correrlo

```bash
npm install
npm run build                                  # compila el front
npm --workspace recetario-backend run dev      # http://localhost:8787
npm test                                       # pruebas del dominio
npm --workspace recetario-backend run data:check   # revisa recetas y precios
```

El front vive en `frontend/`, la API en `backend/local/`, el catálogo y los precios en
`backend/data/catalog.json`, y la matemática (costos, semana, lista) en `packages/domain/`.

El front solo pide y pinta: la semana, la lista y los costos los calcula el servidor. Todo corre local, sin
AWS y sin costo.

Para redactar recetas o armar una semana con IA (Gemini, opcional y apagado por defecto): copia
`.env.example` como `.env`, pega tu `GEMINI_API_KEY` y pon `RECETARIO_AI=on`. Sin clave la app funciona
igual. Detalle en `docs/recetas-ia.md`. El detalle está en `docs/backend.md` y las opciones para sumar recetas en
`docs/recetas-fuentes.md`.

## Fotos

Las fotos de los platos están en `frontend/public/fotos/`, recortadas a 900×675. Son imágenes libres
(Wikimedia Commons y Openverse, licencias CC0 y dominio público) y la atribución de cada una está en
`frontend/public/fotos/CREDITOS.md`. Son fotos de referencia: algunas no son exactamente el plato
colombiano que nombran y se irán reemplazando por fotos propias.

## Pendientes

- Iniciar sesión con Google y con AWS Cognito (hoy los botones están en la pantalla de ingreso pero todavía
  no están conectados).
- Enviar el correo de recuperación de contraseña: la API ya genera el token, falta el envío y la pantalla
  para escribir la contraseña nueva.
- Más recetas y más productos con precio real (ver `docs/recetas-fuentes.md`).
- El botón de la app para armar la semana con IA: el back ya lo hace, falta la pantalla.
- Reemplazar las fotos de referencia por fotos propias.
- Desplegar en Amplify cuando el diseño quede cerrado; la estructura ya está en `backend/amplify/`.
