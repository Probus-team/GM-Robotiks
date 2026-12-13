// Verified client deployments in Mexico. Empty until client-approved sites are published.
import type { ImageMetadata } from 'astro';

export interface Deployment {
  client: string; logo?: ImageMetadata; city: string; sector: string;
  robots: string[]; since: string; photo: ImageMetadata; photoAlt: string;
  metric?: { value: string; label: string };
  quote?: { text: string; person: string; role: string };
}

export const deployments: Deployment[] = [];

export const slotChecklist = [
  'Foto del robot trabajando en el sitio (horizontal, 2000 px o más)',
  'Nombre del cliente, ciudad y giro, con permiso por escrito',
  'Robots y mes en que empezaron a trabajar',
  'Un número medido en el piloto (m² por turno, viajes, horas liberadas)',
  'Opcional: una cita con nombre y puesto, y el logo',
];
