# De dónde salen más recetas

Hoy hay 33 recetas y 23 productos en `backend/data/catalog.json`. Para llegar a un recetario que no se
sienta genérico hacen falta dos cosas: más platos colombianos de casa y precios reales para cada
ingrediente nuevo. Los precios nunca se inventan: cada uno lleva tienda, fecha y URL.

## Opción A · Recetario curado a mano (recomendada, sin costo)

Escribo las recetas una por una, en nuestras palabras, con 5 a 8 ingredientes ligados a productos del
catálogo, pasos, tiempo, porciones y foto libre con crédito.

- **Qué necesito:** nada de ella; tiempo mío.
- **Costo:** $0 (ni servicios ni AWS).
- **Tiempo:** unos 3 días para llegar a ~80 recetas, más el tiempo de conseguir precios nuevos.
- **Precios:** páginas públicas de D1 y Éxito, y Olímpica cuando publica. Ara y Jumbo no entregan precio
  legible por ahora.
- **Riesgo:** es manual; cada receta nueva necesita su foto y sus precios antes de entrar. El script
  `npm --workspace recetario-backend run data:check` no deja pasar una receta sin precio, pasos o foto.
- **Platos propuestos:** changua, tamal tolimense, ajiaco, bandeja paisa, sudado de pollo, mojarra frita,
  carne en polvo, arroz atollado, sopa de costilla, arepas rellenas, envueltos, mute, cuchuco, sancocho
  de gallina, lentejas con carne, fríjoles con pezuña, tortilla de plátano, patacón con queso, buñuelos,
  masato y aguapanela con limón.

## Opción B · Generación con IA (opcional, necesita cuenta pagada)

Un modelo escribe el borrador de la receta a partir de la lista de productos y precios que ya tenemos.

- **Qué necesito:** una clave de API de un proveedor (OpenAI o Anthropic) en su cuenta.
- **Costo estimado:** entre 1 y 3 dólares por 100 recetas con un modelo económico; entre 10 y 30 dólares
  con un modelo grande. Se paga por uso, no hay suscripción obligatoria.
- **Tiempo:** unas horas, más revisión.
- **Riesgo:** el modelo inventa cantidades y pasos plausibles; hay que revisar cada receta. Los precios
  nunca los escribe el modelo: se toman del catálogo.
- **Cómo quedaría:** un botón "Sugerir receta" detrás de una bandera, apagado por defecto, para que la app
  funcione igual sin la clave.

## Opción C · Datasets abiertos de recetas

RecipeNLG y Recipe1M son gratuitos, pero están en inglés, son de cocina estadounidense y las licencias no
son parejas. Habría que traducir, cambiar ingredientes y volver a calcular precios: el trabajo es casi el
mismo que escribir las recetas, con peor sabor local. **No la recomiendo.**

## Opción D · Reescribir recetas de sitios colombianos

Los textos de esos sitios tienen derechos de autor: se pueden leer como referencia y escribir la receta de
nuevo, pero no copiar. Sirve como inspiración para la lista de platos de la opción A. **Costo $0.**

## Opción E · Recetas de las personas que usen la app

Más adelante: cada quien agrega su receta y la app calcula el costo con los precios del catálogo. Necesita
moderación y permisos, y tiene sentido cuando haya usuarios reales.

## Qué haría primero

1. Opción A hasta ~80 recetas, con `data:check` como filtro de calidad.
2. En paralelo, ampliar la tabla de productos a ~70 con precios con fuente y fecha.
3. Si ella quiere el toque de IA, sumar la opción B detrás de una bandera y con su clave, revisando cada
   receta antes de publicarla.
