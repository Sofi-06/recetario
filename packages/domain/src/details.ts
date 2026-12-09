/** Cómo se hace cada plato y cuánto toma. Se muestra en la ficha de la receta. */
export interface RecipeDetail {
  minutes: number;
  steps: string[];
}

export const DETAILS: Record<string, RecipeDetail> = {
  'huevos-pericos': {
    minutes: 15,
    steps: [
      'Pica el tomate y la cebolla en cuadritos y sofríelos en un poco de aceite.',
      'Bate los huevos con la leche y la sal, échalos encima y revuelve despacio.',
      'Aplana la harina con agua y sal, arma las arepas y ásalas en la sartén.',
    ],
  },
  'arroz-con-pollo': {
    minutes: 30,
    steps: [
      'Sofríe el pollo en aceite hasta que dore, con cebolla, tomate y zanahoria.',
      'Agrega el arroz, revuelve y añade el doble de agua caliente con sal.',
      'Tapa y deja a fuego bajo 20 minutos, sin revolver.',
    ],
  },
  calentado: {
    minutes: 20,
    steps: [
      'Calienta el arroz y los fríjoles del día anterior en la misma sartén.',
      'Haz un huevo frito aparte y ásale una tajada de plátano.',
      'Sirve todo junto, con el huevo encima.',
    ],
  },
  'tostadas-con-queso': {
    minutes: 8,
    steps: [
      'Tuesta el pan en la sartén con un poquito de aceite.',
      'Pon el queso encima y tapa un minuto para que se derrita.',
      'Acompaña con un vaso de leche caliente.',
    ],
  },
  'arepa-con-queso': {
    minutes: 15,
    steps: [
      'Mezcla la harina con agua tibia y sal hasta que no se pegue.',
      'Arma las arepas, ponles queso en la mitad y ciérralas.',
      'Ásalas o fríelas hasta que doren por los dos lados.',
    ],
  },
  'lentejas-con-arroz': {
    minutes: 45,
    steps: [
      'Pon las lentejas a cocinar con cebolla, zanahoria y tomate picados.',
      'Cuando estén blandas, sazona y deja secar un poco.',
      'Sirve con arroz y una tajada de plátano maduro asado.',
    ],
  },
  'tortilla-de-papa': {
    minutes: 30,
    steps: [
      'Pela y corta la papa en rodajas delgadas; sofríela con la cebolla.',
      'Bate los huevos con sal y mézclalos con la papa ya blandita.',
      'Cuaja la tortilla en la sartén, volteándola una vez.',
    ],
  },
  'avena-con-banano': {
    minutes: 10,
    steps: [
      'Calienta la leche con la avena y la panela, revolviendo.',
      'Cuando espese, apaga y añade el banano en rodajas.',
      'Deja reposar un minuto antes de servir.',
    ],
  },
  'pollo-guisado': {
    minutes: 40,
    steps: [
      'Dora el pollo en aceite con cebolla y tomate.',
      'Agrega papa y zanahoria en trozos y cubre con agua.',
      'Tapa y cocina 25 minutos hasta que la papa esté blanda.',
    ],
  },
  'ensalada-de-atun': {
    minutes: 20,
    steps: [
      'Cocina el arroz y déjalo enfriar.',
      'Mezcla el atún con tomate y cebolla picados y un huevo cocido.',
      'Une todo con el arroz, aceite y sal.',
    ],
  },
  'sopa-de-verduras': {
    minutes: 35,
    steps: [
      'Sofríe cebolla y tomate, agrega el pollo en trozos y agua.',
      'Suma papa, zanahoria y mazorca en rodajas.',
      'Cocina 25 minutos y ajusta la sal.',
    ],
  },
  'platano-con-queso': {
    minutes: 15,
    steps: [
      'Pela el plátano maduro y córtalo en tajadas gruesas.',
      'Fríelo o ásalo hasta que dore.',
      'Pon el queso encima y deja que se derrita con el calor.',
    ],
  },
  'huevo-revuelto-con-arepa': {
    minutes: 12,
    steps: [
      'Prepara la masa de arepa y ásala.',
      'Sofríe tomate y cebolla y revuelve ahí los huevos.',
      'Sirve el revuelto sobre la arepa caliente.',
    ],
  },
  'pasta-con-tomate': {
    minutes: 25,
    steps: [
      'Cocina la pasta en agua con sal.',
      'Aparte, cocina el tomate picado con aceite hasta que se deshaga.',
      'Mezcla la pasta con la salsa y termina con queso rallado.',
    ],
  },
  'sandwich-de-pollo': {
    minutes: 20,
    steps: [
      'Cocina o sofríe el pollo y desmenúzalo.',
      'Arma el sándwich con pan, tomate y el pollo.',
      'Pásalo por la sartén un minuto para que el pan dore.',
    ],
  },
  'arepa-con-huevo': {
    minutes: 12,
    steps: [
      'Prepara y asa la arepa.',
      'Fríe el huevo con poquito aceite.',
      'Pon el huevo encima de la arepa y sazona.',
    ],
  },
  'arroz-con-huevo': {
    minutes: 20,
    steps: [
      'Cocina el arroz con la cebolla larga picada.',
      'Fríe los huevos y pícalos encima del arroz.',
      'Sirve con un chorrito de leche para que quede cremoso.',
    ],
  },
  'mazorca-con-queso': {
    minutes: 20,
    steps: [
      'Cocina la mazorca en agua con sal.',
      'Escúrrela y ásala un momento en la sartén.',
      'Cubre con queso y sirve caliente.',
    ],
  },
  'frijoles-con-arroz': {
    minutes: 50,
    steps: [
      'Remoja los fríjoles desde la noche anterior.',
      'Cuécelos con cebolla y tomate hasta que ablanden.',
      'Sirve con arroz y plátano maduro.',
    ],
  },
  'sopa-de-pasta': {
    minutes: 30,
    steps: [
      'Sofríe cebolla y tomate, agrega el pollo y agua.',
      'Suma papa y zanahoria en trozos y cocina 15 minutos.',
      'Agrega la pasta y cocina hasta que esté al dente.',
    ],
  },
  'tortilla-de-verduras': {
    minutes: 18,
    steps: [
      'Ralla la zanahoria y pica el tomate.',
      'Bate los huevos con sal y mezcla las verduras.',
      'Cuaja en la sartén a fuego bajo.',
    ],
  },
  'sopa-de-lentejas': {
    minutes: 40,
    steps: [
      'Lava las lentejas y ponlas a cocinar con cebolla.',
      'Agrega papa y zanahoria en trozos.',
      'Cocina hasta que todo esté blando y ajusta la sal.',
    ],
  },
  'pan-con-huevo': {
    minutes: 10,
    steps: [
      'Fríe el huevo en un poquito de aceite.',
      'Tuesta el pan y pon el huevo encima.',
      'Sazona y sirve de una.',
    ],
  },
  'aguapanela-con-queso': {
    minutes: 10,
    steps: [
      'Disuelve la panela en agua caliente.',
      'Agrega la leche y revuelve.',
      'Acompaña con el queso en tajadas.',
    ],
  },
  'ensalada-fresca': { minutes: 10, steps: ['Pica el tomate, la cebolla y la zanahoria en tiras finas.', 'Aliña con aceite y sal justo antes de servir.'] },
  'sandwich-mixto': { minutes: 10, steps: ['Tuesta el pan en la sartén con un poquito de aceite.', 'Arma el sándwich con queso y tomate en tajadas.', 'Tapa y deja un minuto para que el queso se derrita.'] },
  'pasta-bolonesa': { minutes: 30, steps: ['Cocina la pasta en agua con sal.', 'Sofríe el pollo picado con cebolla y tomate hasta que espese.', 'Mezcla la pasta con la salsa y sirve.'] },
  sancocho: { minutes: 50, steps: ['Pon el pollo a hervir con cebolla y sal.', 'Agrega papa, mazorca, plátano y zanahoria y cocina hasta que ablanden.', 'Deja reposar cinco minutos y sirve con cilantro.'] },
  'tostadas-con-palta': { minutes: 8, steps: ['Tuesta el pan.', 'Unta la palta con un tenedor y ponle tomate en tajadas.', 'Termina con aceite y sal.'] },
  'ensalada-caprese': { minutes: 10, steps: ['Corta el tomate y el queso en tajadas.', 'Alterna las tajadas en el plato.', 'Baña con aceite y sal.'] },
  'pasta-alfredo': { minutes: 25, steps: ['Cocina la pasta en agua con sal.', 'Calienta la leche con el queso hasta que espese.', 'Mezcla con la pasta y sirve de inmediato.'] },
  'avena-con-banana': { minutes: 10, steps: ['Calienta la leche con la avena y la panela.', 'Revuelve hasta que espese.', 'Sirve con banano en rodajas.'] },
  'arroz-con-atun': {
    minutes: 20,
    steps: [
      'Cocina el arroz y sofríe tomate con cebolla.',
      'Agrega el atún y mezcla con el arroz.',
      'Sazona y sirve.',
    ],
  },
};

/** Descripcion y foto de cada plato, por slug. */
export const MEDIA: Record<string, { description: string; photo: string }> = {
  calentado: {
    description: 'El desayuno de sobras que sabe a domingo: arroz, fríjoles, huevo y plátano.',
    photo: '/fotos/calentado.jpg',
  },
  'huevos-pericos': { description: 'Huevos revueltos con tomate y cebolla, el desayuno de siempre.', photo: '/fotos/huevos-pericos.jpg' },
  'arroz-con-pollo': { description: 'El clasico de los domingos, en version de una sola olla.', photo: '/fotos/arroz-con-pollo.jpg' },
  'tostadas-con-queso': { description: 'Pan tostado con queso derretido, listo en minutos.', photo: '/fotos/tostadas-con-queso.jpg' },
  'arepa-con-queso': { description: 'Arepa caliente con queso campesino.', photo: '/fotos/arepa-con-queso.jpg' },
  'lentejas-con-arroz': { description: 'Lentejas guisadas con papa y zanahoria, con arroz al lado.', photo: '/fotos/lentejas-con-arroz.jpg' },
  'tortilla-de-papa': { description: 'Tortilla de papa y huevo, jugosa por dentro.', photo: '/fotos/tortilla-de-papa.jpg' },
  'avena-con-banano': { description: 'Avena cremosa con banano y panela.', photo: '/fotos/avena-con-banano.jpg' },
  'pollo-guisado': { description: 'Pollo guisado con tomate, cebolla y zanahoria.', photo: '/fotos/pollo-guisado.jpg' },
  'ensalada-de-atun': { description: 'Atun con verduras frescas, sin prender el fogon.', photo: '/fotos/ensalada-de-atun.jpg' },
  'sopa-de-verduras': { description: 'Sopa de verduras para un dia frio en Tunja.', photo: '/fotos/sopa-de-verduras.jpg' },
  'platano-con-queso': { description: 'Platano maduro con queso, dulce y salado.', photo: '/fotos/platano-con-queso.jpg' },
  'huevo-revuelto-con-arepa': { description: 'Huevos revueltos con arepa recien hecha.', photo: '/fotos/huevo-revuelto-con-arepa.jpg' },
  'pasta-con-tomate': { description: 'Pasta con salsa de tomate, rapida y barata.', photo: '/fotos/pasta-con-tomate.jpg' },
  'sandwich-de-pollo': { description: 'Sandwich de pollo con lechuga y tomate.', photo: '/fotos/sandwich-de-pollo.jpg' },
  'arepa-con-huevo': { description: 'Arepa de huevo, crocante por fuera.', photo: '/fotos/arepa-con-huevo.jpg' },
  'arroz-con-huevo': { description: 'Arroz blanco con huevo frito, el salvavidas.', photo: '/fotos/arroz-con-huevo.jpg' },
  'mazorca-con-queso': { description: 'Mazorca cocida con queso y mantequilla.', photo: '/fotos/mazorca-con-queso.jpg' },
  'frijoles-con-arroz': { description: 'Frijoles cargamanto con arroz y platano.', photo: '/fotos/frijoles-con-arroz.jpg' },
  'sopa-de-pasta': { description: 'Sopa de pasta con verduras, para llenar.', photo: '/fotos/sopa-de-pasta.jpg' },
  'tortilla-de-verduras': { description: 'Tortilla con las verduras que haya en la nevera.', photo: '/fotos/tortilla-de-verduras.jpg' },
  'sopa-de-lentejas': { description: 'Sopa de lentejas espesa, con papa y zanahoria.', photo: '/fotos/sopa-de-lentejas.jpg' },
  'pan-con-huevo': { description: 'Pan con huevo frito, desayuno de cinco minutos.', photo: '/fotos/pan-con-huevo.jpg' },
  'aguapanela-con-queso': { description: 'Aguapanela caliente con queso, como en la casa.', photo: '/fotos/aguapanela-con-queso.jpg' },
  'ensalada-fresca': { description: 'Verdura fresca con aceite y sal, lista en diez minutos.', photo: '/fotos/ensalada-fresca.jpg' },
  'sandwich-mixto': { description: 'Pan tostado con queso derretido y tomate.', photo: '/fotos/sandwich-mixto.jpg' },
  'pasta-bolonesa': { description: 'Pasta con salsa de pollo y tomate, el gusto de un domingo.', photo: '/fotos/pasta-bolonesa.jpg' },
  sancocho: { description: 'Sopa de pollo con papa, mazorca y plátano.', photo: '/fotos/sancocho.jpg' },
  'tostadas-con-palta': { description: 'Pan tostado con palta y tomate, desayuno de cinco minutos.', photo: '/fotos/tostadas-con-palta.jpg' },
  'ensalada-caprese': { description: 'Tomate y queso en tajadas con aceite de oliva.', photo: '/fotos/ensalada-caprese.jpg' },
  'pasta-alfredo': { description: 'Pasta en salsa cremosa de leche y queso.', photo: '/fotos/pasta-alfredo.jpg' },
  'avena-con-banana': { description: 'Avena cremosa con banano y panela.', photo: '/fotos/avena-con-banano.jpg' },
  'arroz-con-atun': { description: 'Arroz con atun y tomate, listo en veinte minutos.', photo: '/fotos/arroz-con-atun.jpg' },
};
