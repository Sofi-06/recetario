/**
 * Precios reales tomados de las tiendas en linea, un solo dia.
 *
 * Fecha de consulta: 9 de diciembre de 2026.
 * Fuentes: paginas publicas de producto de D1 (d1.com.co) y Exito (exito.com).
 * No se uso ninguna cuenta ni sesion.
 *
 * Regla: para cada ingrediente se toma el precio por unidad base MAS BARATO
 * entre las tiendas donde se encontro precio publico verificable.
 *
 * Tiendas que no aportaron:
 * - Ara (aratiendas.com): no publica catalogo con precios en linea, solo
 *   promociones. No hay precio por producto que se pueda citar.
 * - Jumbo (jumbocolombia.com): las paginas de producto responden con un script
 *   de redireccion y no entregan el precio. No se pudo leer.
 *
 * Unidades base: g (gramos), ml (mililitros), u (unidad).
 * Cuando la tienda vende un paquete, el precio por unidad base se calcula con
 * el peso o volumen que la misma pagina declara. Cuando la tienda no declara
 * el peso (banano por unidad, pan tajado por paquete) se anota la suposicion.
 */

export interface PriceRecord {
  productId: string;
  store: 'D1' | 'Exito';
  storeProduct: string;
  packSize: string;
  packPrice: number;
  /** Precio por unidad base de la app (g, ml o u). */
  pricePerUnit: number;
  unit: 'g' | 'ml' | 'u';
  date: string;
  url: string;
  note?: string;
}

export const PRICE_DATE = '2026-12-09';

export const PRICE_RECORDS: PriceRecord[] = [
  { productId: 'papa', store: 'D1', storeProduct: 'Papa criolla 1000 g', packSize: '1000 g', packPrice: 7100, pricePerUnit: 7.1, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/papa-criolla-1000g-12007453/p' },
  { productId: 'tomate', store: 'D1', storeProduct: 'Tomate chonto x 1000 g', packSize: '1000 g', packPrice: 4800, pricePerUnit: 4.8, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/tomate-chonto-x-1000g-12005556/p' },
  { productId: 'cebolla', store: 'D1', storeProduct: 'Cebolla cabezona x 1000 g', packSize: '1000 g', packPrice: 3700, pricePerUnit: 3.7, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/cebolla-cabezona-x-1000g-12005767/p' },
  { productId: 'cebolla-larga', store: 'D1', storeProduct: 'Cebolla larga 500 g', packSize: '500 g', packPrice: 2990, pricePerUnit: 5.98, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/cebolla-larga-500g-12003363/p' },
  { productId: 'zanahoria', store: 'D1', storeProduct: 'Zanahoria x 1000 g', packSize: '1000 g', packPrice: 3700, pricePerUnit: 3.7, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/zanahoria-x-1000g-12002258/p' },
  { productId: 'banano', store: 'D1', storeProduct: 'Banano (1 unidad)', packSize: '1 u', packPrice: 550, pricePerUnit: 4.58, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/banano-12005468/p', note: 'Se vende por unidad a $550. Se asume un banano de 120 g para pasar a gramos.' },
  { productId: 'mazorca', store: 'D1', storeProduct: 'Mazorca unidad (400 g)', packSize: '1 u', packPrice: 3800, pricePerUnit: 3800, unit: 'u', date: PRICE_DATE, url: 'https://www.d1.com.co/mazorca-unidad-1200898/p' },
  { productId: 'arroz', store: 'D1', storeProduct: 'Arroz Premium Albar 1000 g', packSize: '1000 g', packPrice: 4100, pricePerUnit: 4.1, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/arroz-premium-albar-1000-grs-12000083/p' },
  { productId: 'lentejas', store: 'D1', storeProduct: 'Lenteja El Estio 500 g', packSize: '500 g', packPrice: 1590, pricePerUnit: 3.18, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/lenteja-el-estio-500g-12000042/p' },
  { productId: 'frijoles', store: 'D1', storeProduct: 'Frijol cargamanto rojo El Estio 500 g', packSize: '500 g', packPrice: 6200, pricePerUnit: 12.4, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/frijol-cargamanto-rojo-el-estio-500g-12000041/p' },
  { productId: 'pasta', store: 'D1', storeProduct: 'Spaguetti Caprissima 1000 g', packSize: '1000 g', packPrice: 3850, pricePerUnit: 3.85, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/spaguetti-caprissima-1000-g-12007741/p' },
  { productId: 'harina-maiz', store: 'D1', storeProduct: 'Harina de maiz blanco Quicksy 1 kg', packSize: '1000 g', packPrice: 2550, pricePerUnit: 2.55, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/harina-maiz-blanco-quicksy-1kg-12001208/p' },
  { productId: 'avena', store: 'D1', storeProduct: 'Avena en hojuelas Quaker 400 g', packSize: '400 g', packPrice: 4952, pricePerUnit: 12.38, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/avena-hojuelas-quaker-400g-12007684/p' },
  { productId: 'aceite', store: 'D1', storeProduct: 'Aceite vegetal Imata 900 ml', packSize: '900 ml', packPrice: 6750, pricePerUnit: 7.5, unit: 'ml', date: PRICE_DATE, url: 'https://www.d1.com.co/aceite-vegetal-imata-12004358/p' },
  { productId: 'panela', store: 'D1', storeProduct: 'Panela pulverizada El Refugio 500 g', packSize: '500 g', packPrice: 3990, pricePerUnit: 3990, unit: 'u', date: PRICE_DATE, url: 'https://www.d1.com.co/panela-pulverizada-el-refugio-500g-12002415/p', note: 'La app cuenta la panela por unidad; se toma el paquete de 500 g como una unidad.' },
  { productId: 'sal', store: 'D1', storeProduct: 'Sal Refisal 1000 g', packSize: '1000 g', packPrice: 2900, pricePerUnit: 29, unit: 'u', date: PRICE_DATE, url: 'https://www.d1.com.co/sal-refisal-1000g-12002874/p', note: 'La app cuenta la sal por porciones; se toma una porcion de 10 g ($29).' },
  { productId: 'huevos', store: 'D1', storeProduct: 'Huevo AA x 30 libres de jaula', packSize: '30 u', packPrice: 19990, pricePerUnit: 666.33, unit: 'u', date: PRICE_DATE, url: 'https://www.d1.com.co/huevo-aa-x-30-libres-de-jaula-sol-naciente-12008604/p' },
  { productId: 'pollo', store: 'D1', storeProduct: 'Pechugas de pollo Brasset 1100 g', packSize: '1100 g', packPrice: 15950, pricePerUnit: 14.5, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/pechugas-pollo-brasset-1100g-12001287/p' },
  { productId: 'atun', store: 'D1', storeProduct: 'Atun en agua Carlo Forte 170 g', packSize: '1 u', packPrice: 4450, pricePerUnit: 4450, unit: 'u', date: PRICE_DATE, url: 'https://www.d1.com.co/atun-en-agua-carlo-forte-170g-12004370/p' },
  { productId: 'queso', store: 'D1', storeProduct: 'Queso campesino en bloque Latti 350 g', packSize: '350 g', packPrice: 9490, pricePerUnit: 27.11, unit: 'g', date: PRICE_DATE, url: 'https://www.d1.com.co/queso-campesino-bloque-latti-x350g-12006219/p' },
  { productId: 'leche', store: 'D1', storeProduct: 'Leche entera UHT Latti 900 ml', packSize: '900 ml', packPrice: 3546, pricePerUnit: 3.94, unit: 'ml', date: PRICE_DATE, url: 'https://www.d1.com.co/leche-entera-tetrapak-uht-latti-900ml-12000543/p' },
  { productId: 'pan', store: 'D1', storeProduct: 'Pan tajado blanco Horneaditos 450 g', packSize: '1 u', packPrice: 2988, pricePerUnit: 2988, unit: 'u', date: PRICE_DATE, url: 'https://www.d1.com.co/pan-tajado-blanco-horneaditos-450g-12000050/p', note: 'La app cuenta el pan por unidad; se toma el paquete de 450 g como una unidad.' },

  // Exito: solo se pudo leer precio publico de algunos productos, y ninguno
  // salio mas barato que D1. Se dejan registrados como contraste.
  { productId: 'arroz', store: 'Exito', storeProduct: 'Arroz Diana blanco vitamor 1000 g', packSize: '1000 g', packPrice: 6120, pricePerUnit: 6.12, unit: 'g', date: PRICE_DATE, url: 'https://www.exito.com/arroz-diana-1000-gr-624332/p' },
  { productId: 'lentejas', store: 'Exito', storeProduct: 'Lenteja (500 g)', packSize: '500 g', packPrice: 1590, pricePerUnit: 3.18, unit: 'g', date: PRICE_DATE, url: 'https://www.exito.com/lenteja-837337/p' },
  { productId: 'sal', store: 'Exito', storeProduct: 'Sal marina Refisal 800 g', packSize: '800 g', packPrice: 4790, pricePerUnit: 5.99, unit: 'g', date: PRICE_DATE, url: 'https://www.exito.com/sal-marin-refisal-800-gramo-439009/p' },
  { productId: 'pollo', store: 'Exito', storeProduct: 'Pechuga de pollo Campesina', packSize: '1000 g', packPrice: 15120, pricePerUnit: 15.12, unit: 'g', date: PRICE_DATE, url: 'https://www.exito.com/pechuga-pollo-campesina-836282/p' },
  { productId: 'queso', store: 'Exito', storeProduct: 'Queso campesino empacado al vacio', packSize: '240 g', packPrice: 9630, pricePerUnit: 40.13, unit: 'g', date: PRICE_DATE, url: 'https://www.exito.com/qso-campesino-emp-al-vaci-589373/p' },
  { productId: 'leche', store: 'Exito', storeProduct: 'Leche entera en bolsa 1100 ml', packSize: '1100 ml', packPrice: 8070, pricePerUnit: 7.34, unit: 'ml', date: PRICE_DATE, url: 'https://www.exito.com/leche-entera-en-bolsa-x-1100-ml-211916/p' },
  { productId: 'pan', store: 'Exito', storeProduct: 'Pan tajado integral 650 g', packSize: '650 g', packPrice: 9900, pricePerUnit: 15.23, unit: 'g', date: PRICE_DATE, url: 'https://www.exito.com/pan-tajado-integral-x650-gramos-917968/p' },
  { productId: 'panela', store: 'Exito', storeProduct: 'Panela pulverizada natural 500 g', packSize: '500 g', packPrice: 10850, pricePerUnit: 21.7, unit: 'g', date: PRICE_DATE, url: 'https://www.exito.com/panela-pulverizada-natural-autor-500-gr-3061680/p' },
  { productId: 'atun', store: 'Exito', storeProduct: 'Lomitos de atun en agua La Soberana 140 g', packSize: '1 u', packPrice: 7520, pricePerUnit: 7520, unit: 'u', date: PRICE_DATE, url: 'https://www.exito.com/lomitos-de-atun-en-agua-la-soberana-140-gr-754708/p' },
];

/** Ingredientes sin precio publico verificado en ninguna de las cuatro tiendas. */
export const NO_PRICE_FOUND: Record<string, string> = {
  platano:
    'Platano maduro: D1 solo publica platano harton por kilo ($3.650/kg), que es otro producto, y Ara y Jumbo no entregan precio en linea. Se deja el valor anterior marcado como estimacion.',
};

/** Precio por unidad base que usa la app, ya con la regla del mas barato. */
export const REAL_PRICES: Record<string, number> = {
  papa: 7.1,
  tomate: 4.8,
  cebolla: 3.7,
  'cebolla-larga': 5.98,
  zanahoria: 3.7,
  platano: 656.21, // sin precio verificado (ver NO_PRICE_FOUND)
  banano: 4.58,
  mazorca: 3800,
  arroz: 4.1,
  lentejas: 3.18,
  frijoles: 12.4,
  pasta: 3.85,
  'harina-maiz': 2.55,
  avena: 12.38,
  aceite: 7.5,
  panela: 3990,
  sal: 29,
  huevos: 666.33,
  pollo: 14.5,
  atun: 4450,
  queso: 27.11,
  leche: 3.94,
  pan: 2988,
};
