import {
  ROUTE_BY_ID,
  SITE_ORIGIN,
  getBreadcrumbTrail,
  getCanonicalUrl,
  type PageId,
  type RouteSeoConfig,
} from '../data/seoRoutes';

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function buildStructuredDataJson(route: RouteSeoConfig): string {
  const canonicalUrl = getCanonicalUrl(route.id);
  const orgId = `${SITE_ORIGIN}/#organization`;
  const websiteId = `${SITE_ORIGIN}/#website`;
  const breadcrumbTrail = getBreadcrumbTrail(route.id);

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': orgId,
      name: 'GVX TECH',
      url: `${SITE_ORIGIN}/`,
      logo: `${SITE_ORIGIN}/assets/gvx-logo-dark-theme.png`,
      image: `${SITE_ORIGIN}/assets/gvx-og-share.png`,
      slogan: 'Ideas Into Digital Reality.',
      description:
        'A global digital technology and software development partner building websites, web applications, mobile apps, digital marketing, SEO, business automation, and custom software.',
      email: 'hello@gvxtech.com',
      knowsAbout: [
        'Website Development',
        'Web Application Development',
        'Mobile Application Development',
        'Digital Marketing & SEO',
        'Business Process Automation',
        'Custom Business Software',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: 'GVX TECH',
      url: `${SITE_ORIGIN}/`,
      description: 'Building Digital Experiences Without Boundaries.',
      inLanguage: 'en',
      publisher: { '@id': orgId },
    },
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: route.title,
      description: route.description,
      inLanguage: 'en',
      isPartOf: { '@id': websiteId },
      about: { '@id': orgId },
    },
  ];

  if (breadcrumbTrail.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: breadcrumbTrail.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.breadcrumbLabel,
        item: getCanonicalUrl(crumb.id),
      })),
    });
  }

  if (route.schemaKind === 'service' && route.serviceName) {
    graph.push({
      '@type': 'Service',
      '@id': `${canonicalUrl}#service`,
      name: route.serviceName,
      serviceType: route.serviceName,
      description: route.serviceDescription || route.description,
      provider: { '@id': orgId },
      areaServed: {
        '@type': 'Place',
        name: 'Worldwide',
      },
      url: canonicalUrl,
    });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  })
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function upsertStructuredData(route: RouteSeoConfig) {
  let script = document.head.querySelector<HTMLScriptElement>('script#gvx-structured-data');
  if (!script) {
    const legacy = document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
    if (legacy) {
      legacy.id = 'gvx-structured-data';
      script = legacy;
    } else {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'gvx-structured-data';
      document.head.appendChild(script);
    }
  }
  script.textContent = buildStructuredDataJson(route);
}

export function syncPageSeo(page: PageId): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const route = ROUTE_BY_ID[page] ?? ROUTE_BY_ID.home;
  const canonicalUrl = getCanonicalUrl(route.id);
  const ogImageUrl = `${SITE_ORIGIN}/assets/gvx-og-share.png`;

  document.title = route.title;
  upsertCanonical(canonicalUrl);

  upsertMetaTag('name', 'description', route.description);
  upsertMetaTag('property', 'og:title', route.title);
  upsertMetaTag('property', 'og:description', route.description);
  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertMetaTag('property', 'og:image', ogImageUrl);

  upsertMetaTag('name', 'twitter:title', route.title);
  upsertMetaTag('name', 'twitter:description', route.description);
  upsertMetaTag('name', 'twitter:image', ogImageUrl);

  upsertStructuredData(route);
}
