// Генератор посадочных страниц товаров.
// Запускается после `vite build`: читает данные из src/landings/data/*.json,
// рендерит статичный HTML через src/landings/template.mjs и пишет
// dist/landings/<slug>/index.html. CSS/JS-ссылки берутся из Vite-манифеста.
import { readFileSync, readdirSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = resolve(root, 'src/landings/data');
const spritePath = resolve(root, 'src/site/content/sprite.svg');
const distDir = resolve(root, 'dist');
const manifestPath = resolve(distDir, '.vite/manifest.json');

const { renderLanding } = await import(pathToFileURL(resolve(root, 'src/landings/template.mjs')).href);

function collectCss(key, manifest, seen) {
  if (!key || seen.has(key)) return [];
  seen.add(key);
  const m = manifest[key];
  if (!m) return [];
  let css = (m.css || []).slice();
  for (const imp of m.imports || []) css = css.concat(collectCss(imp, manifest, seen));
  return css;
}

function resolveAssets() {
  if (!existsSync(manifestPath)) {
    return { cssHrefs: ['/assets/landing.css'], jsHref: '/landings/landing.js' };
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const entryKey = Object.keys(manifest).find(
    (k) =>
      manifest[k].file === 'landings/landing.js' ||
      (manifest[k].src && manifest[k].src.endsWith('landings/landing.ts')),
  );
  if (!entryKey) return { cssHrefs: ['/assets/landing.css'], jsHref: '/landings/landing.js' };
  const jsHref = '/' + manifest[entryKey].file;
  const cssHrefs = collectCss(entryKey, manifest, new Set()).map((c) => '/' + c);
  return { cssHrefs: cssHrefs.length ? cssHrefs : ['/assets/landing.css'], jsHref };
}

function build() {
  const sprite = readFileSync(spritePath, 'utf8').trim();
  const { cssHrefs, jsHref } = resolveAssets();
  const files = readdirSync(dataDir).filter((f) => f.endsWith('.json'));

  if (!files.length) {
    console.log('[landings] нет данных в src/landings/data/ — пропускаем');
    return;
  }

  for (const file of files) {
    const product = JSON.parse(readFileSync(resolve(dataDir, file), 'utf8'));
    const slug = product.slug || file.replace(/\.json$/, '');
    const html = renderLanding(product, { sprite, cssHrefs, jsHref });
    const outDir = resolve(distDir, 'landings', slug);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(resolve(outDir, 'index.html'), html);
    console.log(`[landings] ${slug} -> dist/landings/${slug}/index.html`);
  }
  console.log(`[landings] готово: ${files.length} страниц`);
}

build();
