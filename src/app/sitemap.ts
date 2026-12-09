import type { MetadataRoute } from 'next';
import { SITE } from '@/data/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = [
    '',
    '/marche',
    '/vendre',
    '/messages',
    '/espace',
    '/service-client',
    '/a-propos',
    '/contact',
  ].map((path) => ({
    url: `${SITE.url}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: path === '' || path === '/marche' ? 1 : 0.8,
  }));

  return pages;
}
