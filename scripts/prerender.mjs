import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const appDir = path.join(rootDir, 'app');
const distDir = path.join(appDir, 'dist');
const ssrDir = path.join(appDir, 'dist-ssr');

const staticRoutes = [
  '/',
  '/services',
  '/contacts',
  '/careers',
  '/news',
];

async function getSeoLandingRoutes() {
  const landingsFile = path.join(appDir, 'src', 'data', 'seoLandings.ts');
  const source = await readFile(landingsFile, 'utf8');
  return [...source.matchAll(/path:\s*'([^']+)'/g)].map((m) => m[1]);
}

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceOrInsertMeta(html, attrName, attrValue, content) {
  const escapedContent = escapeHtmlAttr(content);
  const regex = new RegExp(
    `<meta\\s+[^>]*${attrName}=["']${attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`,
    'i'
  );
  const tag = `<meta ${attrName}="${attrValue}" content="${escapedContent}" />`;
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace('</head>', `  ${tag}\n</head>`);
}

function replaceOrInsertLink(html, relValue, href, extraAttr = '') {
  const escapedHref = escapeHtmlAttr(href);
  const tag = extraAttr
    ? `<link rel="${relValue}" ${extraAttr} href="${escapedHref}" />`
    : `<link rel="${relValue}" href="${escapedHref}" />`;

  let regex;
  if (extraAttr) {
    const [k, v] = extraAttr.split('=');
    const cleanV = v.replace(/["']/g, '');
    regex = new RegExp(
      `<link\\s+[^>]*rel=["']${relValue}["'][^>]*${k}=["']${cleanV}["'][^>]*>`,
      'i'
    );
  } else {
    regex = new RegExp(`<link\\s+[^>]*rel=["']${relValue}["'][^>]*>`, 'i');
  }

  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace('</head>', `  ${tag}\n</head>`);
}

function applySeoToHtml(template, routePath, appHtml, seo) {
  let out = template.replace(
    /<div id="root"><\/div>/i,
    `<div id="root" data-prerendered-path="${escapeHtmlAttr(routePath)}">${appHtml}</div>`
  );

  if (!seo) return out;

  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlText(seo.title)}</title>`);
  out = replaceOrInsertMeta(out, 'name', 'description', seo.description);
  out = replaceOrInsertMeta(out, 'name', 'robots', seo.robots);
  if (seo.keywords) {
    out = replaceOrInsertMeta(out, 'name', 'keywords', seo.keywords);
  }

  out = replaceOrInsertMeta(out, 'property', 'og:url', seo.canonicalUrl);
  out = replaceOrInsertMeta(out, 'property', 'og:title', seo.title);
  out = replaceOrInsertMeta(out, 'property', 'og:description', seo.description);
  out = replaceOrInsertMeta(out, 'property', 'og:image', seo.image);

  out = replaceOrInsertMeta(out, 'name', 'twitter:url', seo.canonicalUrl);
  out = replaceOrInsertMeta(out, 'name', 'twitter:title', seo.title);
  out = replaceOrInsertMeta(out, 'name', 'twitter:description', seo.description);
  out = replaceOrInsertMeta(out, 'name', 'twitter:image', seo.image);

  out = replaceOrInsertLink(out, 'canonical', seo.canonicalUrl);
  out = replaceOrInsertLink(out, 'alternate', seo.canonicalUrl, 'hreflang="ru-KZ"');
  out = replaceOrInsertLink(out, 'alternate', seo.canonicalUrl, 'hreflang="x-default"');

  const jsonLdString = JSON.stringify(seo.structuredData).replace(/<\/script/gi, '<\\/script');
  const scriptTag = `<script id="seo-structured-data" type="application/ld+json">${jsonLdString}</script>`;
  if (/<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/i.test(out)) {
    out = out.replace(
      /<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/i,
      scriptTag
    );
  } else {
    out = out.replace('</head>', `  ${scriptTag}\n</head>`);
  }

  return out;
}

async function main() {
  const seoRoutes = await getSeoLandingRoutes();
  const routes = [...staticRoutes, ...seoRoutes];
  const template = await readFile(path.join(distDir, 'index.html'), 'utf8');
  const ssrEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;
  const { render } = await import(ssrEntryUrl);

  for (const route of routes) {
    const { html: appHtml, seo } = await render(route);
    const fullHtml = applySeoToHtml(template, route, appHtml, seo);

    if (route === '/') {
      await writeFile(path.join(distDir, 'index.html'), fullHtml, 'utf8');
    } else {
      const targetDir = path.join(distDir, route.replace(/^\//, ''));
      await mkdir(targetDir, { recursive: true });
      await writeFile(path.join(targetDir, 'index.html'), fullHtml, 'utf8');
    }

    const wordCount = appHtml
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

    console.log(
      `[prerender] ${route.padEnd(32)} -> ${wordCount} words | canonical=${seo?.canonicalUrl ?? 'N/A'}`
    );
  }

  await rm(ssrDir, { recursive: true, force: true });
  console.log(`[prerender] Completed ${routes.length} routes successfully.`);
}

main().catch((error) => {
  console.error('[prerender] Failed:', error);
  process.exitCode = 1;
});
