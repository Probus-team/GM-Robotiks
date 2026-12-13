import { site } from './site';
import { robots } from './robots';
import { midSentence } from '../lib/text';
import { legalPages } from './legal';

export const robotPath = (id: string) => `/robots/${id}/`;
export const robotTitle = (r: { name: string; role: string }) => `${r.name}: ${midSentence(r.role)} · ${site.shortName}`;
export const canonicalPath = (path: string) => `${path.replace(/\/+$/, '')}/`;

export const publicPages = [
  { path: '/', title: `${site.name} · ${site.tagline}` },
  { path: '/robots/', title: `Catálogo de robots Pudu · ${site.name}` },
  ...robots.map((r) => ({ path: robotPath(r.id), title: robotTitle(r) })),
  ...legalPages.map(({ path, title }) => ({ path, title })),
];

export const breadcrumbs = (origin: URL, trail: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: new URL(path, origin).href })),
});
