import { content } from '../../content';
import { pageMeta } from '../routing/meta';
import type { PageMeta } from '../routing/meta';

type Content = typeof content;
type Node = Record<string, unknown>;

const SCHEMA = 'https://schema.org';

const absolute = (c: Content, path: string): string => {
  const siteUrl = new URL(c.brand.domain);
  const basePath = siteUrl.pathname.replace(/\/+$/, '');
  const routePath = path === '/' ? '/' : `/${path.replace(/^\/+/, '')}`;
  return new URL(`${basePath}${routePath}`, siteUrl.origin).toString();
};
const businessId = (c: Content): string => `${absolute(c, '/')}#business`;

function business(c: Content): Node {
  const { site } = c;
  return {
    '@context': SCHEMA,
    '@type': 'ProfessionalService',
    '@id': businessId(c),
    name: c.brand.name,
    url: absolute(c, '/'),
    description: site.seo.description,
    email: site.email,
    knowsAbout: site.focus,
    founder: { '@type': 'Person', name: site.name, sameAs: Object.values(site.social) },
    sameAs: Object.values(site.social),
  };
}

function service(c: Content, name: string, description: string, url: string): Node {
  return {
    '@context': SCHEMA,
    '@type': 'Service',
    name,
    description,
    url,
    provider: { '@id': businessId(c) },
  };
}

/** Home, then every ancestor path that is itself a page, then this page. */
function breadcrumbs(c: Content, meta: PageMeta): Node | null {
  const basePath = new URL(c.brand.domain).pathname.replace(/\/+$/, '');
  const pathname = new URL(meta.canonical).pathname.slice(basePath.length).replace(/\/$/, '');
  if (!pathname) return null;
  const segments = pathname.split('/').filter(Boolean);
  const crumbs: { name: string; url: string }[] = [{ name: 'Home', url: absolute(c, '/') }];
  segments.forEach((_, i) => {
    const path = `/${segments.slice(0, i + 1).join('/')}`;
    const m = pageMeta(path);
    if (m.route) crumbs.push({ name: m.name, url: m.canonical });
  });
  if (crumbs.length < 2) return null;
  return {
    '@context': SCHEMA,
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, name: crumb.name, item: crumb.url })),
  };
}

/**
 * Structured data for one URL. Nodes describe only public capabilities and visible page content.
 */
export function jsonLdFor(meta: PageMeta, c: Content = content): Node[] {
  const nodes: Node[] = [business(c)];
  const page = meta.route?.page;

  if (page === 'home') {
    nodes.push({ '@context': SCHEMA, '@type': 'WebSite', name: c.brand.name, url: absolute(c, '/'), publisher: { '@id': businessId(c) } });
  }

  if (page === 'track') {
    const track = c.trackById(meta.params.track);
    if (track) nodes.push(service(c, track.label, track.summary, meta.canonical));
  }

  if (page === 'practice') {
    const practice = c.practice(meta.params.practice as 'consulting' | 'coaching');
    nodes.push(service(c, practice.label, practice.summary, meta.canonical));
  }

  if (page === 'article') {
    const article = c.articleById(meta.params.slug);
    if (article) {
      nodes.push({
        '@context': SCHEMA,
        '@type': 'Article',
        headline: article.title,
        description: article.summary,
        datePublished: article.date,
        keywords: article.tags,
        mainEntityOfPage: meta.canonical,
        author: { '@type': 'Person', name: c.site.name },
        publisher: { '@id': businessId(c) },
      });
    }
  }

  if (page === 'trust') {
    nodes.push({
      '@context': SCHEMA,
      '@type': 'FAQPage',
      mainEntity: c.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  }

  const crumbs = breadcrumbs(c, meta);
  if (crumbs) nodes.push(crumbs);
  return nodes;
}
