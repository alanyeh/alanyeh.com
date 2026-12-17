import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';

const content = file => readFileSync('content/' + file, 'utf8');
const projects = JSON.parse(content('projects.json'));
const images = JSON.parse(content('images.json'));
const links = JSON.parse(content('links.json'));
const local = projects.filter(project => project.slug);
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
cpSync('assets', 'dist/assets', {recursive:true});
writeFileSync('dist/.nojekyll', '');

function embed(key, title) {
  const figma = links[key];
  if (!figma && !/^[\w-]{11}$/.test(key)) throw Error('Unknown embed ' + key);
  const url = figma || 'https://www.youtube.com/watch?v=' + key;
  const src = figma ? 'https://www.figma.com/embed?embed_host=share&url=' + encodeURIComponent(url)
    : 'https://www.youtube-nocookie.com/embed/' + key;
  return `<figure class="embed">
    <iframe src="${escape(src)}" loading="lazy" title="${escape(title)}" allowfullscreen></iframe>
    <figcaption><a href="${escape(url)}">${escape(title)} ↗</a></figcaption>
  </figure>`;
}

function build(slug, title, layout, project) {
  const home = slug === 'index';
  const base = home ? './' : '../';
  const asset = base + 'assets/';
  let count = 0;
  function image(name, alt) {
    const [extension, width, height] = images[name];
    const path = 'images/' + name + '.' + extension;
    if (!existsSync('assets/' + path)) throw Error('Missing image ' + path);
    return `<img src="${asset}${path}" width="${width}" height="${height}" alt="${escape(alt)}" loading="${count++ < 3 ? 'eager' : 'lazy'}">`;
  }

  const body = content(slug + '.html')
    .replace(/{{(image|embed) ([\w-]+) \|([^}]*)}}/g, (_, type, key, label) =>
      (type === 'image' ? image : embed)(key, label.trim()))
    .replace('{{projects}}', () => projects.map(p => {
      const url = p.slug ? base + p.slug + '/' : links[p.link];
      return `<a href="${escape(url)}"><div>${image(p.cover, '')}</div>${escape(p.name)}</a>`;
    }).join('\n'));
  if (body.includes('{{')) throw Error('Unresolved content in ' + slug);
  const next = local[local.indexOf(project) + 1];
  const more = project ? `<nav class="more" aria-label="More work">
    ${project.deck === false ? `<a href="${base}">← All work</a>` :
    `<a href="${escape(links[project.deck || 'deck'])}">Presentation deck ↗</a>`}
    <a href="${next ? base + next.slug + '/' : base}">${escape(project.next || 'All work')} →</a>
  </nav>` : '';
  const dir = home ? 'dist' : 'dist/' + slug;
  mkdirSync(dir, {recursive:true});
  writeFileSync(dir + '/index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)} · Alan Yeh</title>
  <meta name="description" content="${escape(title)} — Alan Yeh, product designer based in New York.">
  <link rel="icon" href="${asset}images/favicon.png">
  <link rel="apple-touch-icon" href="${asset}images/touch.png">
  <link rel="stylesheet" href="${asset}site.css">
  ${slug === 'bloomberg' ? `<link rel="stylesheet" href="${asset}overview.css">
  <script src="${asset}overview.js" defer></script>` : ''}
  <script src="${asset}site.js" defer></script>
</head>
<body>
  <nav class="top" aria-label="Main">
    <a href="${base}">ALAN YEH</a>
    <a href="${escape(links.deck)}">Portfolio Deck</a>
    <a href="${base}photography/"${slug==='photography'?' aria-current="page"':''}>About me</a>
    <a href="${links.linkedin}">LinkedIn</a>
  </nav>
  <main class="${layout}">
    ${body}
    ${more}
  </main>
  <footer><a href="${links.linkedin}">${image('linkedin-icon','Alan Yeh on LinkedIn')}</a></footer>
</body>
</html>\n`);
}

build('index', 'Product design', 'home');
build('photography', 'Photography and artwork', 'photos');
for (const project of local) build(project.slug, project.name, 'case', project);
mkdirSync('dist/facebook-giving-tueday');
writeFileSync('dist/facebook-giving-tueday/index.html', '<!doctype html><meta charset="utf-8"><title>GivingTuesday</title><meta http-equiv="refresh" content="0;url=../facebook-giving-tuesday/"><a href="../facebook-giving-tuesday/">GivingTuesday</a>');
