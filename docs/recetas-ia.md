# Recetas y semanas con IA (Gemini, apagado por defecto)

La IA es opcional. Sin clave la app funciona igual: el menú lo arma el generador propio y las recetas se
siguen escribiendo a mano. Cuando se prende, Gemini propone y el servidor decide: **los precios nunca salen
del modelo**, se calculan con `backend/data/catalog.json`.

## Qué hace

1. **Borrador de una receta** (`recipe:draft`): le pides un plato y Gemini devuelve nombre, tipos de comida,
   tiempo, porciones, pasos e ingredientes con cantidades, usando solo los productos del catálogo. El
   servidor revisa el borrador, calcula el costo con los precios reales y lo deja en `backend/data/drafts/`
   para revisarlo. No entra al recetario solo.
2. **Semana a partir de un presupuesto** (`POST /api/week/ai-plan`): le das un monto (y si quieres, gustos
   como "sin pollo" o "comidas rápidas"), Gemini elige platos del recetario que ya existe para las 21
   comidas, y el servidor:
   - revisa que cada plato exista y sirva para esa comida,
   - completa las casillas que falten con la opción más económica,
   - calcula el costo y la lista del mercado con el catálogo,
   - si se pasa del presupuesto, cambia los platos más caros por otros más baratos hasta que quepa,
   - y si Gemini falla o se acaba la cuota, arma la semana con el generador propio y lo dice.

## Lo que tienes que hacer tú (una vez)

1. Consigue una clave de Gemini en Google AI Studio (plan gratis, sin tarjeta).
2. En la carpeta del proyecto, copia el archivo de ejemplo:
   ```bash
   cp .env.example .env
   ```
3. Abre `.env` y pega tu clave en `GEMINI_API_KEY=`, y cambia `RECETARIO_AI=off` por `RECETARIO_AI=on`.
4. Reinicia el servidor:
   ```bash
   npm --workspace recetario-backend run dev
   ```

El archivo `.env` está en `.gitignore`: no se sube al repositorio. La clave nunca se escribe en el chat ni
en el código; solo vive en tu compu.

## Comandos

```bash
# borrador de una receta (queda en backend/data/drafts/)
npm --workspace recetario-backend run recipe:draft -- "changua bogotana" --tipo=desayuno

# pasar al recetario los borradores que ya tienen foto
npm --workspace recetario-backend run recipe:promote

# revisar que nada quede sin precio, pasos, tiempo o foto
npm --workspace recetario-backend run data:check

# pruebas del back
npm --workspace recetario-backend run test
```

Un borrador no entra al catálogo si le falta la foto: se le agrega a mano el campo `"photo"` (por ejemplo
`/fotos/arroz-con-pollo.jpg`) y se vuelve a correr `recipe:promote`. Después, `data:check` es el filtro
final: si una receta no tiene precio con fuente, no pasa.

## Reglas que no se negocian

- **Precios solo del catálogo.** El prompt le prohíbe al modelo escribir precios y, si los escribe, se
  descartan con un aviso. El costo siempre lo calcula el servidor.
- **Solo productos conocidos.** Un ingrediente que no está en la tabla se descarta; una cantidad fuera de
  rango (por ejemplo 2 kg de sal) también.
- **Todo pasa por `data:check`.** Ni las recetas de la IA ni las escritas a mano se saltan la revisión.
- **La IA no guarda nada sola.** Un borrador es un archivo aparte hasta que se promueve a mano.

## Costo

El plan gratis de Gemini Flash cubre el uso normal de esta app (borradores sueltos y alguna semana). Tiene
límites de peticiones por minuto y por día que Google cambia de vez en cuando; si se agotan, el servidor
responde con el motivo y la semana se arma con el generador propio. Fuera del plan gratis se paga por uso,
con la cuenta de Google de cada persona.

## Lo que falta para que se vea en la app

El endpoint de la semana con IA ya devuelve lo mismo que las demás acciones, así que el front lo puede
consumir sin cambios. Falta el botón (por ejemplo "Armar con IA" junto al presupuesto) y la pantalla para
pedir gustos: eso es diseño, y no se toca sin que ella lo apruebe.
