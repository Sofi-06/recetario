# Precios de los ingredientes

Fecha de consulta: **9 de diciembre de 2026**. Solo paginas publicas de producto, sin cuenta ni sesion.

## De donde salen

| Tienda | Que se pudo leer | Resultado |
| --- | --- | --- |
| D1 (d1.com.co) | Pagina de producto con precio y precio por gramo, mililitro o unidad | Es la base: se encontro precio para 22 de los 23 ingredientes |
| Exito (exito.com) | Pagina de producto con precio y precio por unidad | Se leyeron 9 productos; ninguno quedo mas barato que D1 |
| Ara (aratiendas.com) | No publica catalogo con precios, solo promociones | Sin precio por producto citable |
| Jumbo (jumbocolombia.com) | La pagina responde con un script de redireccion y no entrega precio | No se pudo leer |

## Regla

Para cada ingrediente se toma el **precio por unidad base mas barato** entre las tiendas donde se encontro precio publico verificable. Cuando la tienda vende un paquete, el precio por unidad base se calcula con el peso o el volumen que la misma pagina declara.

## Datos

El detalle por ingrediente (tienda, producto, tamano del paquete, precio del paquete, precio por unidad base, fecha y enlace) esta en `packages/domain/src/prices.ts`, en `PRICE_RECORDS`. La app lee los precios de ahi.

## Lo que no se encontro

- **Platano maduro**: D1 solo publica platano harton por kilo ($3.650/kg), que es otro producto; Ara y Jumbo no entregan precio en linea. Queda el valor anterior, marcado como estimacion.
- **Banano**: D1 lo vende por unidad a $550; para pasarlo a gramos se asume un banano de 120 g.
- **Panela, pan tajado y sal**: la app los cuenta por unidad o por porcion; se convirtio el paquete con la equivalencia anotada en cada registro.

## Totales con estos precios

- Presupuesto semanal: $125.000 (se mantiene).
- Mercado de la semana de ejemplo: **$124.277**.
- Porcentaje del presupuesto: **99%**.
- Queda: **$723**.
- Ya en la despensa (arroz, aceite, huevos, leche): $21.012.
- A comprar: **$103.265**.
