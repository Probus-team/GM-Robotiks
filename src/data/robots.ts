// Pudu Robotics catalog offered by GM Robotics IA (figures from official Pudu specs).
export type FamilyId = 'limpieza' | 'entrega' | 'logistica' | 'exteriores';

export interface Family { id: FamilyId; name: string; short: string; where: string; }
export interface KeyFigure { value: string; unit?: string; label: string; }
export interface UseCase { title: string; detail: string; }
export interface Robot {
  id: string; family: FamilyId; name: string; role: string; summary: string;
  specs: [string, string][]; keyFigures: [KeyFigure, KeyFigure, KeyFigure];
  useCases: UseCase[]; caseId?: string; isNew?: boolean; doc?: string;
}

type Fig = [string, string] | [string, string, string];
type Extra = Pick<Robot, 'caseId' | 'isNew' | 'doc'>;

const fig = (t: Fig): KeyFigure => (t.length === 2 ? { value: t[0], label: t[1] } : { value: t[0], unit: t[1], label: t[2] });
const bot = (
  id: string, family: FamilyId, name: string, role: string, summary: string,
  specs: [string, string][], figs: [Fig, Fig, Fig], uses: [string, string][], extra?: Extra,
): Robot => ({
  id, family, name, role, summary, specs,
  keyFigures: figs.map(fig) as [KeyFigure, KeyFigure, KeyFigure],
  useCases: uses.map(([title, detail]) => ({ title, detail })),
  ...extra,
});

export const families: Family[] = [
  { id: 'limpieza', name: 'Limpieza', short: 'Barrido, fregado, aspirado y mopa', where: 'Plantas, centros comerciales, hospitales, estacionamientos y oficinas.' },
  { id: 'entrega', name: 'Entrega y servicio', short: 'Reparto, recepción y publicidad móvil', where: 'Restaurantes, hoteles, hospitales y salas de venta.' },
  { id: 'logistica', name: 'Logística', short: 'AMR para transporte de materiales', where: 'Manufactura, almacenes y flujos entre estaciones.' },
  { id: 'exteriores', name: 'Exteriores', short: 'Corte de césped comercial autónomo', where: 'Parques industriales, campus, campos deportivos y fraccionamientos.' },
];

export const robots: Robot[] = [
  // Limpieza
  bot('et1', 'limpieza', 'PUDU ET1', 'Fregadora-secadora compacta con IA',
    'Barre, friega, aspira y pasa la mopa en una sola pasada. Su estación 8 en 1 carga, lava el rodillo y rellena agua sin intervención diaria.',
    [['Área ideal', '100–800 m²'], ['Rodillo', '800 rpm'], ['Agua caliente', '85 °C'], ['Paso mínimo', '50 cm']],
    [['100–800', 'm²', 'de área ideal por equipo'], ['85', '°C', 'de agua caliente para fregar'], ['50', 'cm', 'de paso mínimo entre anaqueles']],
    [
      ['Tiendas y farmacias', 'Friega pasillos angostos entre góndolas antes de abrir o después de cerrar.'],
      ['Oficinas y recepciones', 'Barre, friega y aspira pisos duros y alfombra en áreas comunes.'],
      ['Restaurantes y cafeterías', 'Quita grasa del salón con fregado de agua caliente y vuelve sola a su estación.'],
    ], { caseId: 'et1', isNew: true }),
  bot('cc1', 'limpieza', 'PUDU CC1', 'Limpieza comercial 4 en 1',
    'Barre, friega, aspira y pasa mopa en pisos duros o alfombra. Estación de agua opcional para operar sin cambios de plomería.',
    [['Cobertura', '700–1,000 m²/h'], ['Autonomía', '5–9 h'], ['Tanques', '15 L + 15 L'], ['Paso mínimo', '70 cm']],
    [['700–1,000', 'm²/h', 'de cobertura'], ['5–9', 'h', 'de autonomía por carga'], ['15 + 15', 'L', 'de tanque limpio y sucio']],
    [
      ['Plantas de manufactura', 'Friega pasillos de producción entre maquinaria y personal, como en el video de la planta electrónica.'],
      ['Centros comerciales', 'Pisos duros en áreas comunes y alfombra en zonas de descanso, con la misma máquina.'],
      ['Hospitales y clínicas', 'Pasillos y salas de espera en turnos nocturnos, con estación de agua opcional.'],
    ], { caseId: 'cc1-factory' }),
  bot('cc1-pro', 'limpieza', 'PUDU CC1 Pro', 'Limpieza con verificación por IA',
    'El CC1 con limpieza puntual guiada por IA, cámara trasera que verifica el resultado y mapas de calor de suciedad.',
    [['Cobertura', '700–1,000 m²/h'], ['Modo puntual', '1,500–3,000 m²/h'], ['Batería', '50 Ah'], ['Protección', 'IPX4']],
    [['700–1,000', 'm²/h', 'de cobertura'], ['1,500–3,000', 'm²/h', 'en modo puntual'], ['50', 'Ah', 'de batería']],
    [
      ['Retail con auditoría de limpieza', 'La cámara trasera verifica cada pasada y el mapa de calor muestra dónde se ensucia más.'],
      ['Edificios corporativos', 'Limpieza puntual guiada por IA en vestíbulos y elevadores de mucho tránsito.'],
      ['Hospitales', 'Fregado verificable en pasillos donde la evidencia de limpieza importa.'],
    ]),
  bot('mt1', 'limpieza', 'PUDU MT1', 'Barrido inteligente de interiores',
    'Barredora con reconocimiento de residuos que concentra el trabajo donde hay suciedad en lugar de recorrer una ruta fija.',
    [['Cobertura', '1,800 m²/h'], ['Modo puntual', '6,000 m²/h'], ['Autonomía', '4–8 h'], ['Depósito', '35 L']],
    [['1,800', 'm²/h', 'de cobertura'], ['4–8', 'h', 'de autonomía'], ['35', 'L', 'de depósito']],
    [
      ['Almacenes y centros de distribución', 'Barre polvo, plástico y cartón en pasillos largos sin recorrer una ruta fija.'],
      ['Naves industriales', 'Concentra el barrido donde detecta residuos y deja limpias las zonas de paso.'],
      ['Centros comerciales', 'Barrido de explanadas interiores antes de la apertura.'],
    ]),
  bot('mt1-max', 'limpieza', 'PUDU MT1 Max', 'Barrido de gran escala y semi-exterior',
    'Percepción 3D para techos altos, tráfico mixto y zonas parcialmente exteriores. Cede el paso a vehículos y peatones.',
    [['Cobertura', '2,200 m²/h'], ['Modo puntual', '7,000 m²/h'], ['Autonomía', '6.5–10 h'], ['Protección', 'IP54']],
    [['2,200', 'm²/h', 'de cobertura'], ['6.5–10', 'h', 'de autonomía'], ['IP54', 'de protección para semi-exterior']],
    [
      ['Estacionamientos', 'Cede el paso a vehículos y peatones mientras barre cajones y rampas.'],
      ['Plazas y explanadas', 'Zonas parcialmente exteriores con hojas, polvo y basura ligera.'],
      ['Naves de techo alto', 'Percepción 3D pensada para espacios amplios de techo alto.'],
    ], { caseId: 'mt1max' }),
  bot('mt1-vac', 'limpieza', 'PUDU MT1 Vac', 'Barrido, aspirado y mopa seca',
    'Para polvo fino, alfombras y zonas bajo estantería. Filtración H11 con H13 opcional y cambio de mopa en un segundo.',
    [['Cobertura', '1,400 m²/h'], ['Aspirado', '55 cm'], ['Autonomía', '3–6.5 h'], ['Bolsa', '14 L']],
    [['1,400', 'm²/h', 'de cobertura'], ['3–6.5', 'h', 'de autonomía'], ['14', 'L', 'de bolsa']],
    [
      ['Oficinas con alfombra', 'Barre, aspira y pasa mopa seca en una sola ruta.'],
      ['Bodegas con estantería', 'Llega al polvo fino bajo anaqueles con su aspirado de 55 cm.'],
      ['Áreas sensibles al polvo', 'Filtración H11, con H13 opcional, para espacios que no toleran polvo suspendido.'],
    ]),
  bot('bg1', 'limpieza', 'PUDU BG1', 'Fregado-secado de gran formato',
    'Barre y friega en una pasada con dosificación automática de detergente. Pensada para naves, andenes y pasillos anchos.',
    [['Cobertura', '2,000 m²/h'], ['Autonomía', 'hasta 7.5 h'], ['Agua', '75 L + 60 L'], ['Paso mínimo', '85 cm']],
    [['2,000', 'm²/h', 'de cobertura'], ['7.5', 'h', 'de autonomía, como máximo'], ['75 + 60', 'L', 'de agua limpia y sucia']],
    [
      ['Naves y andenes', 'Barre y friega en una pasada los pasillos anchos de carga y descarga.'],
      ['Centros de distribución', 'Dosifica el detergente sola en recorridos largos.'],
      ['Supermercados de gran formato', 'Fregado de pasillos amplios fuera del horario de venta.'],
    ]),
  bot('bg1-pro', 'limpieza', 'PUDU BG1 Pro', 'Fregado industrial con percepción 3D',
    'La BG1 con LiDAR 3D y VSLAM para rutas que cambian y limpieza adaptativa según el nivel de suciedad detectado.',
    [['Ancho de fregado', '550 mm'], ['Autonomía', '7.5 h'], ['Navegación', '3D LiDAR + VSLAM'], ['Carga', '≈3 h']],
    [['550', 'mm', 'de ancho de fregado'], ['7.5', 'h', 'de autonomía'], ['≈3', 'h', 'de carga']],
    [
      ['Plantas con rutas cambiantes', 'LiDAR 3D y VSLAM para pisos donde cambian tarimas, carros y estaciones.'],
      ['Retail de gran formato', 'Ajusta la intensidad de limpieza según la suciedad que detecta.'],
      ['Terminales y vestíbulos', 'Fregado industrial en espacios abiertos con tránsito constante.'],
    ], { doc: '/media/docs/pudu-bg1-pro-ficha-tecnica.pdf' }),
  bot('sh1', 'limpieza', 'PUDU SH1', 'Fregadora vertical asistida',
    'Para manchas difíciles, bordes, escaleras y superficies verticales que un robot autónomo no alcanza. Guiada por el operador.',
    [['Productividad', '1,100–1,600 m²/h'], ['Presión', '27 kg'], ['Succión', '20 kPa'], ['Autonomía', '70–100 min']],
    [['1,100–1,600', 'm²/h', 'de productividad'], ['27', 'kg', 'de presión de fregado'], ['70–100', 'min', 'de autonomía']],
    [
      ['Orillas y esquinas', 'El trabajo que un robot autónomo no alcanza, sin cambiar de máquina.'],
      ['Escaleras y desniveles', 'Fregado asistido donde no puede entrar una fregadora grande.'],
      ['Manchas difíciles', 'Cocinas, accesos y zonas de derrame que piden presión.'],
    ]),

  // Entrega y servicio
  bot('bellabot-pro', 'entrega', 'BellaBot Pro', 'Reparto, recepción y publicidad',
    'Cuatro bandejas, pantalla de 18.5" e interacción por voz. Reparte, recibe clientes y proyecta promociones mientras circula.',
    [['Carga', '40 kg'], ['Autonomía', '11 h'], ['Pantalla', '18.5"'], ['Paso mínimo', '65 cm']],
    [['4', 'bandejas'], ['40', 'kg', 'de carga'], ['11', 'h', 'de autonomía']],
    [
      ['Restaurantes', 'Lleva platos a la mesa y regresa la loza, para que el mesero se quede con el cliente.'],
      ['Hoteles', 'Recibe huéspedes en recepción y los acompaña con voz y pantalla.'],
      ['Salas de venta', 'Muestra promociones en su pantalla de 18.5" mientras circula.'],
    ]),
  bot('bellabot', 'entrega', 'BellaBot', 'Entrega biónica de cuatro bandejas',
    'El robot de servicio más conocido de Pudu: doble SLAM, evitación de obstáculos 3D y expresiones que los comensales reconocen.',
    [['Carga', '40 kg'], ['Autonomía', '13 h'], ['Bandejas', '4'], ['Paso mínimo', '70 cm']],
    [['4', 'bandejas'], ['40', 'kg', 'de carga'], ['13', 'h', 'de autonomía']],
    [
      ['Restaurantes', 'Reparte comida y recoge loza en salones con mesas cercanas.'],
      ['Banquetes y eventos', 'Sirve en ciclos repetidos durante todo el servicio.'],
      ['Comedores corporativos', 'Mueve charolas entre cocina y salón en horas pico.'],
    ]),
  bot('pudubot-2', 'entrega', 'PuduBot 2', 'Plataforma universal de entrega',
    'Tres bandejas, doble LiDAR y coordinación multi-robot. Sirve igual en un comedor industrial que en un laboratorio.',
    [['Carga', '40 kg'], ['Autonomía', '15 h'], ['Bandejas', '3'], ['Peso', '39 kg']],
    [['3', 'bandejas'], ['40', 'kg', 'de carga'], ['15', 'h', 'de autonomía']],
    [
      ['Comedores industriales', 'Lleva y trae charolas entre cocina y salón en cada turno.'],
      ['Laboratorios', 'Mueve muestras y modelos entre estaciones, como en Shaw Lab Group.'],
      ['Hospitales', 'Reparte insumos entre áreas sin que el personal deje su puesto.'],
    ], { caseId: 'pudubot2', doc: '/media/docs/pudu-pudubot-2-ficha-tecnica.pdf' }),
  bot('kettybot-pro', 'entrega', 'KettyBot Pro', 'Entrega y guía en espacios compactos',
    'Pasa por 52 cm. Entrega, guía a clientes a su mesa y muestra publicidad en su pantalla vertical de 18.5".',
    [['Carga', '30 kg'], ['Autonomía', '11 h'], ['Paso mínimo', '52 cm'], ['Velocidad', '0.2–1.2 m/s']],
    [['30', 'kg', 'de carga'], ['11', 'h', 'de autonomía'], ['52', 'cm', 'de paso mínimo']],
    [
      ['Cafeterías y restaurantes compactos', 'Pasa entre mesas a 52 cm y entrega en cada una.'],
      ['Recepción', 'Recibe a los clientes y los guía a su mesa.'],
      ['Retail', 'Muestra publicidad en su pantalla vertical mientras recorre el piso.'],
    ]),
  bot('flashbot-max', 'entrega', 'FlashBot Max', 'Entrega cerrada entre pisos',
    'Compartimento con llave digital e integración con elevadores y controles de acceso. Para hoteles, hospitales y oficinas.',
    [['Carga', '20 kg'], ['Compartimentos', '1–2'], ['Autonomía', '9 h'], ['Paso mínimo', '70 cm']],
    [['20', 'kg', 'de carga'], ['1–2', 'compartimentos con llave digital'], ['9', 'h', 'de autonomía']],
    [
      ['Hoteles', 'Servicio a cuartos entre pisos, con elevador y llave digital.'],
      ['Hospitales', 'Medicamentos y muestras en compartimento cerrado.'],
      ['Oficinas', 'Paquetería interna entre pisos y áreas de acceso controlado.'],
    ]),

  // Logística
  bot('t300', 'logistica', 'PUDU T300', 'AMR modular industrial',
    'Transporta 300 kg con módulos de bandejas, elevación, remolque o transportador. Certificado ISO 3691-4.',
    [['Carga', '300 kg'], ['Velocidad', '1.2 m/s'], ['Autonomía', '8 h a plena carga'], ['Paso mínimo', '60 cm']],
    [['300', 'kg', 'de carga'], ['1.2', 'm/s', 'de velocidad'], ['8', 'h', 'de autonomía a plena carga']],
    [
      ['Abasto de línea', 'Lleva material a cada estación sin que el operador deje la línea.'],
      ['Producto terminado', 'Retira cajas de la línea al almacén en ciclos programados.'],
      ['Almacenes', 'Módulos de bandejas, elevación, remolque o transportador según la carga.'],
    ], { caseId: 't300' }),
  bot('t600', 'logistica', 'PUDU T600', 'AMR de carga pesada',
    'Versión alta y plataforma baja Underride para 600 kg. Habla VDA5050 para integrarse con tu sistema de gestión de flota.',
    [['Carga', '600 kg'], ['Autonomía', '12 h'], ['Carga de batería', '2 h (0–90 %)'], ['Protocolo', 'VDA5050']],
    [['600', 'kg', 'de carga'], ['12', 'h', 'de autonomía'], ['2', 'h', 'de carga de 0 a 90 %']],
    [
      ['Carga pesada entre estaciones', 'Versión alta para carros y racks de hasta 600 kg.'],
      ['Bajo carros (Underride)', 'La plataforma baja entra bajo el carro y lo levanta.'],
      ['Integración con tu flota', 'Habla VDA5050 con tu sistema de gestión de flota.'],
    ]),
  bot('mp2000', 'logistica', 'PUDU MP2000', 'Montacargas autónomo',
    'Mueve tarimas de hasta dos toneladas con horquillas, LiDAR 3D y VSLAM. Se coordina con la flota sin servidor central.',
    [['Carga', '2,000 kg'], ['Autonomía', '6 h cargado'], ['Velocidad', '1.2–1.6 m/s'], ['Pasillo', '2.0 m']],
    [['2,000', 'kg', 'por tarima'], ['6', 'h', 'de autonomía cargado'], ['2.0', 'm', 'de pasillo mínimo']],
    [
      ['Almacenes', 'Mueve tarimas entre racks y piso sin operador de montacargas.'],
      ['Recepción y embarque', 'Lleva tarimas del andén a su ubicación.'],
      ['Pasillos angostos', 'Toma tarimas en ángulo recto en pasillos de 2 m.'],
    ]),

  // Exteriores
  bot('gt3', 'exteriores', 'PUDU GT3', 'Cortacésped compacto comercial',
    'Corta y recoge en una pasada, vacía la tolva solo y retoma la tarea. Mapea por sí mismo y reconoce bordes.',
    [['Modo', 'Corte y recolección'], ['Vaciado', 'Automático'], ['Mapeo', 'Automático'], ['Carga rápida', '2 h con cargador de 6 kW']],
    [['1', 'pasada', 'para cortar y recoger'], ['2', 'h', 'de carga con cargador de 6 kW'], ['Auto', 'vaciado de tolva y mapeo']],
    [
      ['Jardines corporativos', 'Corta y recoge el pasto en una sola pasada.'],
      ['Fraccionamientos', 'Corte programado de áreas verdes comunes.'],
      ['Escuelas', 'Corte fuera del horario de clases, con vaciado automático.'],
    ], { isNew: true }),
  bot('gt5', 'exteriores', 'PUDU GT5', 'Cortacésped comercial de gran superficie',
    'Hasta 10 horas y 16 acres por carga, con percepción 360° y tránsito autónomo entre zonas.',
    [['Autonomía', 'hasta 10 h'], ['Cobertura por carga', '16 acres'], ['Velocidad', 'hasta 11 km/h'], ['Bordes', 'a 5 cm']],
    [['10', 'h', 'de autonomía'], ['16', 'acres', 'por carga'], ['11', 'km/h', 'de velocidad máxima']],
    [
      ['Parques industriales', 'Grandes superficies con tránsito autónomo entre zonas.'],
      ['Campus', 'Corte antes de que llegue la gente, con percepción 360°.'],
      ['Áreas verdes comerciales', 'Corta hasta 5 cm del borde.'],
    ], { caseId: 'gt5', isNew: true }),
  bot('gt7', 'exteriores', 'PUDU GT7', 'Cortacésped helicoidal de precisión',
    'Tracción 4x4, cabezales flotantes que siguen el terreno y control de patrones de corte para campos deportivos y campus.',
    [['Autonomía', '10–12 h'], ['Pendiente máx.', '30°'], ['Tracción', '4WD'], ['Velocidad', 'hasta 11 km/h']],
    [['10–12', 'h', 'de autonomía'], ['30', '°', 'de pendiente máxima'], ['4WD', 'de tracción']],
    [
      ['Campos deportivos', 'Cabezales helicoidales y control de patrones de corte.'],
      ['Campus', 'Terreno irregular con cabezales flotantes que siguen el suelo.'],
      ['Taludes', 'Tracción 4x4 en pendientes de hasta 30°.'],
    ], { isNew: true }),
];

// 1080p AV1/HEVC films live in R2 (media.gmrobotiks.com); smaller H.264 copies stay in public/.
export const mediaOrigin = 'https://media.gmrobotiks.com';

export interface CaseVideo {
  id: string; title: string; where: string; kind: 'deployment' | 'promo';
  src: string; av1: string; hevc: string; poster: string;
  robots: string[]; minutes: string; featured?: boolean;
}

const clip = (
  id: string, title: string, where: string, kind: 'deployment' | 'promo',
  bots: string[], minutes: string, featured?: boolean,
): CaseVideo => ({
  id, title, where, kind,
  src: `/media/cases/${id}.mp4`,
  av1: `${mediaOrigin}/cases/${id}-1080p-av1.mp4`,
  hevc: `${mediaOrigin}/cases/${id}-1080p-hevc.mp4`,
  poster: `/media/cases/${id}-poster.webp`,
  robots: bots, minutes, ...(featured ? { featured } : {}),
});

export const cases: CaseVideo[] = [
  clip('cc1-factory', 'Planta electrónica con CC1', 'Planta de manufactura · China', 'deployment', ['CC1'], '0:43', true),
  clip('et1', 'ET1: presentación oficial', 'Video de producto', 'promo', ['ET1'], '1:52', true),
  clip('mt1max', 'MT1 Max en estacionamiento', 'Video de producto · semi-exterior', 'promo', ['MT1 Max'], '0:36'),
  clip('t300', 'PuduBot 2, CC1 y T300 en una misma planta', 'Planta de manufactura · China', 'deployment', ['T300', 'CC1', 'PuduBot 2'], '1:24'),
  clip('pudubot2', 'PuduBot 2 en laboratorio', 'Shaw Lab Group · Canadá', 'deployment', ['PuduBot 2'], '0:28'),
  clip('gt5', 'GT5: corte y recolección', 'Video de producto', 'promo', ['GT5'], '1:20'),
];

export interface Doc { title: string; detail: string; href: string; size: string; }

export const docs: Doc[] = [
  { title: 'Catálogo Pudu Robotics 2025', detail: 'Toda la línea de entrega, servicio y logística.', href: '/media/docs/pudu-catalogo-productos-2025.pdf', size: '3.3 MB' },
  { title: 'Robots de limpieza comercial 2026', detail: 'CC1, MT1, BG1, SH1 y accesorios, con especificaciones.', href: '/media/docs/pudu-robots-de-limpieza-2026.pdf', size: '8.5 MB' },
  { title: 'Ficha técnica BG1 Pro', detail: 'Fregadora-secadora con percepción 3D.', href: '/media/docs/pudu-bg1-pro-ficha-tecnica.pdf', size: '3.4 MB' },
  { title: 'Ficha técnica PuduBot 2', detail: 'Plataforma universal de entrega.', href: '/media/docs/pudu-pudubot-2-ficha-tecnica.pdf', size: '4.6 MB' },
];
