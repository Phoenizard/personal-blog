import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import YAML from 'yaml';
import sharp from 'sharp';

const legacyRoot = '/Users/phoenizard/Documents/Blog';
const sourceRoot = join(legacyRoot, 'source');
const outputRoot = new URL('../src/content/', import.meta.url).pathname;
const publicRoot = new URL('../public/', import.meta.url).pathname;
const docsRoot = new URL('../docs/', import.meta.url).pathname;
const hiddenFiles = new Set(['hello-world.md', 'pictureTest.md', '更新日志.md', 'Test-Page.md']);

function splitFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error('Missing frontmatter');
  let frontmatter = match[1];
  try {
    return { data: YAML.parse(frontmatter) ?? {}, body: match[2] };
  } catch {
    // Some legacy posts contain multiline double-quoted descriptions that Hexo
    // accepted but strict YAML rejects, so read that field by hand.
    let description = '';
    frontmatter = frontmatter.replace(/^description:\s*"([\s\S]*?)"\s*$/m, (_, text) => { description = text; return ''; });
    return { data: { ...YAML.parse(frontmatter), description }, body: match[2] };
  }
}

function values(value) {
  if (value == null) return [];
  return (Array.isArray(value) ? value : [value]).map(String).filter(Boolean);
}

function authoredDescription(value) {
  return String(value ?? '').split(/\s*<br>\s*/).map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
}

function plainDescription(body) {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`$|~-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 150);
}

async function walk(root) {
  const results = [];
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) results.push(...await walk(path));
    else results.push(path);
  }
  return results;
}

const publishedPaths = new Map();
for (const file of await walk(join(legacyRoot, 'public'))) {
  const relative = file.slice(join(legacyRoot, 'public').length + 1);
  const match = relative.match(/^(\d{4})\/(\d{2})\/(\d{2})\/(.+)\/index\.html$/);
  if (match) publishedPaths.set(decodeURIComponent(match[4]), `/${match[1]}/${match[2]}/${match[3]}/${decodeURIComponent(match[4])}/`);
}

await rm(join(outputRoot, 'posts'), { recursive: true, force: true });
await rm(join(outputRoot, 'pages'), { recursive: true, force: true });
await rm(join(publicRoot, 'media'), { recursive: true, force: true });
await mkdir(join(outputRoot, 'posts'), { recursive: true });
await mkdir(join(outputRoot, 'pages'), { recursive: true });
await mkdir(join(publicRoot, 'media', 'phase-plane'), { recursive: true });
await mkdir(join(publicRoot, 'images'), { recursive: true });
await mkdir(docsRoot, { recursive: true });

const postFiles = (await readdir(join(sourceRoot, '_posts'))).filter((name) => name.endsWith('.md')).sort();
const manifest = [];
const remoteImages = new Set();

for (const filename of postFiles) {
  const raw = await readFile(join(sourceRoot, '_posts', filename), 'utf8');
  const { data, body: originalBody } = splitFrontmatter(raw);
  const slug = basename(filename, '.md');
  const legacyPath = publishedPaths.get(slug);
  if (!legacyPath) throw new Error(`No published legacy path found for ${filename}`);
  let body = originalBody.replace(/\r\n/g, '\n');
  body = body.replace(/^\s*!\[([^\]]*)\]\(Phase%20Plane%20Methods%201044dfc920d24d5a9caade87755c831d\/([^)]+)\)\s*$/gm, (_, alt, encodedName) => {
    const name = decodeURIComponent(encodedName);
    const stem = name.slice(0, -extname(name).length);
    const safeAlt = alt.replace(/"/g, '&quot;') || stem;
    return `<picture><source srcset="/media/phase-plane/${stem}.avif" type="image/avif"><source srcset="/media/phase-plane/${stem}.webp" type="image/webp"><img src="/media/phase-plane/${name}" alt="${safeAlt}" loading="lazy" decoding="async"></picture>\n`;
  });
  // Preserve every existing OSS URL verbatim. HTML image syntax is used only
  // so URLs containing spaces or parentheses remain unambiguous to Markdown.
  body = body.replace(/^\s*!\[([^\]]*)\]\((https?:\/\/.+)\)[ \t]*$/gm, (_, alt, url) => `<img src="${url}" alt="${alt.replace(/"/g, '&quot;')}" loading="lazy" decoding="async">\n`);
  body = body.replace(/<img\b([^>]*)>/gi, (_, originalAttributes) => {
    let attributes = originalAttributes.replace(/\s*\/\s*$/, '');
    if (!/\bloading\s*=/i.test(attributes)) attributes += ' loading="lazy"';
    if (!/\bdecoding\s*=/i.test(attributes)) attributes += ' decoding="async"';
    return `<img${attributes}>`;
  });
  for (const match of body.matchAll(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/g)) remoteImages.add(match[1]);
  const publishedAt = data.date instanceof Date
    ? data.date.toISOString().replace('T', ' ').replace(/\.000Z$/, '')
    : String(data.date);
  const frontmatter = {
    title: String(data.title ?? slug),
    description: authoredDescription(data.description) || plainDescription(body),
    publishedAt,
    categories: values(data.categories),
    tags: values(data.tags),
    math: Boolean(data.mathjax),
    hidden: hiddenFiles.has(filename),
    legacyPath,
    sourceFile: filename,
  };
  await writeFile(join(outputRoot, 'posts', filename), `---\n${YAML.stringify(frontmatter, { defaultStringType: 'QUOTE_DOUBLE' })}---\n\n${body.trim()}\n`);
  manifest.push({ sourceFile: filename, title: frontmatter.title, legacyPath, hidden: frontmatter.hidden, math: frontmatter.math });
}

for (const id of ['about', 'rthymgs']) {
  const raw = await readFile(join(sourceRoot, id, 'index.md'), 'utf8');
  const { data, body } = splitFrontmatter(raw);
  const frontmatter = { title: String(data.title), description: id === 'about' ? '关于 Phoenizard：应用数学、科学计算、建模与二次元。' : 'Phoenizard 的音游记录。' };
  await writeFile(join(outputRoot, 'pages', `${id}.md`), `---\n${YAML.stringify(frontmatter, { defaultStringType: 'QUOTE_DOUBLE' })}---\n\n${body.trim()}\n`);
}

const phaseSource = join(sourceRoot, '_posts', 'Phase Plane Methods 1044dfc920d24d5a9caade87755c831d');
for (const file of await readdir(phaseSource)) {
  if (file.startsWith('.')) continue;
  const source = join(phaseSource, file); const extension = extname(file); const stem = file.slice(0, -extension.length);
  await sharp(source).png({ compressionLevel: 9 }).toFile(join(publicRoot, 'media', 'phase-plane', file));
  await sharp(source).webp({ quality: 82 }).toFile(join(publicRoot, 'media', 'phase-plane', `${stem}.webp`));
  await sharp(source).avif({ quality: 52 }).toFile(join(publicRoot, 'media', 'phase-plane', `${stem}.avif`));
}

const avatarSource = '/Users/phoenizard/Pictures/Gemini_Generated_Image_djpuv0djpuv0djpu.png';
await sharp(avatarSource).resize(640, 640, { fit: 'cover' }).webp({ quality: 86 }).toFile(join(publicRoot, 'images', 'avatar.webp'));
await sharp(avatarSource).resize(1200, 630, { fit: 'cover', position: 'attention' }).webp({ quality: 82 }).toFile(join(publicRoot, 'images', 'social-card.webp'));

await writeFile(join(docsRoot, 'legacy-urls.json'), `${JSON.stringify(manifest, null, 2)}\n`);
await writeFile(join(docsRoot, 'legacy-urls.csv'), `source_file,title,legacy_path,hidden,math\n${manifest.map((item) => [item.sourceFile, item.title, item.legacyPath, item.hidden, item.math].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n')}\n`);
await writeFile(join(docsRoot, 'external-media.json'), `${JSON.stringify([...remoteImages].sort().map((url) => ({ url, status: 'source-preserved' })), null, 2)}\n`);
const mediaBytes = (await Promise.all((await walk(join(publicRoot, 'media'))).map(async (file) => (await stat(file)).size))).reduce((a, b) => a + b, 0);
console.log(`Migrated ${manifest.length} posts (${manifest.filter((item) => !item.hidden).length} visible, ${manifest.filter((item) => item.hidden).length} hidden).`);
console.log(`Math enabled on ${manifest.filter((item) => item.math).length} posts. External image URLs: ${remoteImages.size}. Optimized local media: ${(mediaBytes / 1024 / 1024).toFixed(1)} MB.`);
