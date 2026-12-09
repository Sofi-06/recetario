# Recetario

Planificador de comidas para una persona que vive sola y compra en la plaza. Arma el menú de la semana,
calcula cuánto cuesta cada plato y convierte el menú en la lista del mercado, descontando lo que ya hay en
la nevera.

Proyecto para el hackathon **AWS Amplify Your Ideas**, categoría **#daily-life-enhancement**.

![Menú de la semana](docs/capturas/menu-web.png)

## El problema

Planear qué comer toda la semana y que además alcance la plata es trabajo de oficina: uno termina yendo a
la tienda tres veces, comprando de más y botando comida. Las apps de recetas asumen que uno tiene tiempo y
presupuesto de sobra. Esta hace lo contrario: parte del presupuesto y termina en una lista de mercado que
suma exactamente lo mismo que el menú.

## Qué hace hoy

- **Cuenta propia**: registro e inicio de sesión con correo y contraseña. Cada persona ve su semana, guardada
  en el navegador. También hay un botón **Entrar en modo demo** para probar sin crear cuenta.
- **Menú semanal de 21 comidas** (desayuno, almuerzo y cena), con el costo de cada plato y el total del día.
- **Tres formas de armar el menú**: económico (lo más barato primero), variado (de todo un poco) y rápido
  (platos de pocos minutos).
- **Presupuesto editable**: si el menú se pasa, se regenera con platos más económicos hasta caber.
- **Cambiar un plato** y ver en el momento cuánto sube o baja la semana y cómo cambia la lista.
- **Receta de cada plato**: ingredientes con cantidades y pasos de cocina, con enlace propio
  (`#receta/pollo-guisado`) para compartirla.
- **Lista del mercado** agrupada por sección (verduras y frutas, granos y despensa, proteínas, lácteos y pan),
  con cantidades y precios.
- **Modo mercado**: pantalla completa para ir marcando lo que se echa al canasto, con el total pendiente abajo.
- **"Ya tienes 4 cosas en la nevera"**: marca lo que ya tienes y descuenta ese dinero de lo que falta comprar.
- **Semanas**: se puede mirar la semana pasada o planear la siguiente, cada una con su propio menú y lista.
- **Compartir la lista** como texto para pegarla en WhatsApp.
- **Vista de celular** con lo que toca comer hoy, los próximos días y el resumen de la lista.

## Capturas

| Ingreso | Menú de la semana |
| --- | --- |
| ![Ingreso](docs/capturas/ingreso.png) | ![Menú](docs/capturas/menu-web.png) |

| Receta | Modo mercado |
| --- | --- |
| ![Receta](docs/capturas/receta.png) | ![Modo mercado](docs/capturas/modo-mercado.png) |

| Lista del mercado | Nevera |
| --- | --- |
| ![Lista](docs/capturas/lista-mercado.png) | ![Nevera](docs/capturas/nevera.png) |

| Recetario | Celular |
| --- | --- |
| ![Recetario](docs/capturas/recetas.png) | ![Celular](docs/capturas/menu-celular.png) |

## Cómo entrar

La versión local guarda las cuentas en el navegador: el correo y la contraseña quedan como hash PBKDF2
(SHA-256, 120.000 iteraciones) en `localStorage`, nunca en texto plano. Al conectar el backend de Amplify
esto se cambia por el auth de Cognito y la interfaz no cambia.

- `http://localhost:5173/` muestra el ingreso (registro o inicio de sesión).
- `http://localhost:5173/?demo=1` entra con la cuenta de demostración, sin escribir nada.

Los precios son de referencia en Tunja y viven en un solo archivo de datos (`packages/domain/src/catalog.ts`),
así que se pueden ajustar sin tocar la lógica.

## Cómo correrlo

```bash
npm install          # instala los tres paquetes del monorepo
npm run dev          # abre la app en http://localhost:5173
npm test             # pruebas de la lógica de menú, costos y lista del mercado
npm run build        # compila el front para producción
```

Requiere Node 20 o superior.

## Estructura

```
recetario/
├── frontend/            # React + Vite + TypeScript (la app que se ve)
│   └── src/
│       ├── App.tsx      # navegación, modales y cuenta
│       ├── LoginPage.tsx
│       ├── pages.tsx    # menú, lista, presupuesto, recetas, vista de hoy
│       ├── components.tsx
│       ├── auth/        # cuentas locales (PBKDF2) y contexto de sesión
│       ├── store.tsx    # estado, semanas y guardado por cuenta
│       └── ui.tsx
├── backend/             # AWS Amplify Gen 3
│   └── amplify/
│       ├── auth/        # ingreso con correo y contraseña
│       ├── data/        # esquema: Recipe, WeekPlan, UserSettings + consulta generateWeekPlan
│       └── functions/generate-week/   # arma la semana dentro del presupuesto
├── packages/domain/     # la lógica compartida, en TypeScript puro
│   └── src/
│       ├── catalog.ts   # 23 productos del mercado y 24 recetas
│       ├── details.ts   # minutos y pasos de cada receta
│       ├── planner.ts   # costos, precios de la semana, generar menú, cambiar un plato
│       ├── market.ts    # lista del mercado y descuento de la nevera
│       └── seed.ts      # la semana con la que abre la app
└── docs/capturas/
```

`packages/domain` es el mismo código en los dos lados: el front lo usa para calcular todo sin conexión y la
función del backend lo usa para generar la semana. Una sola fuente de verdad para precios y porciones.

## Por qué los números cuadran

Cada receta guarda los gramos (o unidades) que usa de cada producto del mercado. El costo de un plato es la
suma de esas líneas al precio del producto, y la lista del mercado es la suma de esas mismas líneas
agrupadas por producto. Por eso:

> total del menú semanal = total de la lista del mercado

al peso, sin redondeos raros. Hay una prueba (`test/domain.test.ts`) que lo verifica, y otra que comprueba
que marcar cosas en la nevera baja lo que falta comprar sin cambiar el costo del menú.

## Estado del proyecto

| Parte | Estado |
| --- | --- |
| Front (menú, lista, presupuesto, recetas, celular) | Funcionando, con datos en el navegador |
| Lógica de menú, costos y lista | Completa y con pruebas |
| Backend Amplify (auth, datos, función) | Definido y tipado, **sin desplegar** |
| Conexión front ↔ backend | Pendiente: falta el backend desplegado para probarla |
| Video, artículo, README | README listo; video y artículo pendientes |

El front guarda la semana en `localStorage`, así que hoy funciona sin cuenta ni servidor. El siguiente paso
es desplegar el backend y cambiar `frontend/src/store.tsx` para que lea y escriba en Amplify Data en vez de
en el navegador; el esquema y la función ya están listos para eso.

## Cómo desplegar en AWS Amplify

El hackathon pide el Amplify nuevo (Gen 3), no el Gen 2 de la mayoría de tutoriales.

```bash
# 1. Credenciales de AWS (cuenta personal, plan Basic que es gratis)
aws configure

# 2. Backend: crea el sandbox en tu cuenta y escribe amplify_outputs.json
cd backend
npx ampx sandbox
```

Para publicarlo en Amplify Hosting:

1. En la consola de Amplify, *Hosting* → conectar el repositorio `Sofi-06/recetario`, rama `main`.
2. Amplify detecta `amplify.yml` en la raíz, que compila `frontend/` y publica `frontend/dist`.
3. Poner el backend en producción con `npx ampx pipeline-deploy --branch main --app-id <APP_ID>`.

El plan Basic de Amplify incluye 1 GB de base de datos por backend, 1 millón de peticiones y 100 GB de
transferencia al mes, que para esta app sobra.

## Pruebas

```bash
npm test
```

Cubren: que toda receta use productos que existen en el mercado, que la semana tenga 21 comidas, que el
total del menú sea la suma de los platos, que la lista del mercado cuadre al peso con el menú, el descuento
de la nevera, que cambiar un plato recalcule todo, y que el menú generado quepa en el presupuesto.

## Licencia

MIT. Ver [LICENSE](LICENSE).
