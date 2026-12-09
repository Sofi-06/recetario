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
    minutes: 40,
    steps: [
      'Sofríe el pollo en aceite hasta que dore, con cebolla, tomate y zanahoria.',
      'Agrega el arroz, revuelve y añade el doble de agua caliente con sal.',
      'Tapa y deja a fuego bajo 20 minutos, sin revolver.',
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
  'arroz-con-atun': {
    minutes: 20,
    steps: [
      'Cocina el arroz y sofríe tomate con cebolla.',
      'Agrega el atún y mezcla con el arroz.',
      'Sazona y sirve.',
    ],
  },
};
