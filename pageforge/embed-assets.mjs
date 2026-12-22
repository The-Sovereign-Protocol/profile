// Rewrites the <script id="assets"> block in ../builder.html. Run: npm install && npm run build
import {readFileSync as read, writeFileSync as write, existsSync} from 'node:fs';
const mod = p => new URL('./node_modules/' + p, import.meta.url);

const FONTS = {'Inter':'sans-serif','Poppins':'sans-serif','Montserrat':'sans-serif','Space Grotesk':'sans-serif',
  'Playfair Display':'serif','Merriweather':'serif','Nunito':'sans-serif','DM Sans':'sans-serif','Oswald':'sans-serif',
  'Bebas Neue':'sans-serif','Orbitron':'sans-serif','JetBrains Mono':'monospace','Fira Code':'monospace','VT323':'monospace',
  'Manrope':'sans-serif','Anton':'sans-serif','IBM Plex Mono':'monospace'};
const fonts = {};
for (const [name, fallback] of Object.entries(FONTS)) {
  const slug = name.toLowerCase().replaceAll(' ', '-');
  const files = {};
  for (const w of [400, 700]) {
    const f = mod(`@fontsource/${slug}/files/${slug}-latin-${w}-normal.woff2`);
    if (existsSync(f)) files[w] = read(f).toString('base64');
  }
  if (!files[400]) throw new Error('missing font ' + name);
  fonts[name] = {fallback, files};
}

// name: [lucide, tabler, bootstrap, phosphor, heroicons]
const MAP = `zap bolt lightning lightning bolt
palette palette palette palette swatch
smartphone device-mobile phone device-mobile device-phone-mobile
monitor device-desktop display monitor computer-desktop
code code code-slash code code-bracket
terminal terminal terminal terminal command-line
cpu cpu cpu cpu cpu-chip
database database database database circle-stack
cloud cloud cloud cloud cloud
server server hdd-rack hard-drives server
shield shield shield shield shield-check
lock lock lock lock lock-closed
globe world globe globe globe-alt
rocket rocket rocket-takeoff rocket rocket-launch
star star star star star
heart heart heart heart heart
check check check-lg check check
user user person user user
users users people users users
mail mail envelope envelope envelope
phone phone telephone phone phone
map-pin map-pin geo-alt map-pin map-pin
calendar calendar calendar calendar calendar
clock clock clock clock clock
camera camera camera camera camera
image photo image image photo
play player-play play-fill play play
music music music-note-beamed music-notes musical-note
book book book book book-open
briefcase briefcase briefcase briefcase briefcase
chart-column chart-bar bar-chart chart-bar chart-bar
settings settings gear gear cog-6-tooth
wrench tool wrench wrench wrench
search search search magnifying-glass magnifying-glass
shopping-cart shopping-cart cart shopping-cart shopping-cart
gift gift gift gift gift
lightbulb bulb lightbulb lightbulb light-bulb
flame flame fire fire fire
sparkles sparkles stars sparkle sparkles
arrow-right arrow-right arrow-right arrow-right arrow-right
download download download download-simple arrow-down-tray
message-circle message-circle chat chat-circle chat-bubble-oval-left
link link link-45deg link link
folder folder folder folder folder
github|tabler:brand-github brand-github github github-logo tabler:brand-github
linkedin|tabler:brand-linkedin brand-linkedin linkedin linkedin-logo tabler:brand-linkedin`;
const PACKS = {Lucide: n => `lucide-static/icons/${n}.svg`, Tabler: n => `@tabler/icons/icons/outline/${n}.svg`,
  Bootstrap: n => `bootstrap-icons/icons/${n}.svg`, Phosphor: n => `@phosphor-icons/core/assets/regular/${n}.svg`,
  Heroicons: n => `heroicons/24/outline/${n}.svg`};
const icons = Object.fromEntries(Object.keys(PACKS).map(p => [p, {}]));
const missing = [];
for (const line of MAP.split('\n')) {
  const names = line.split(' ');
  // "key|source": logical icon name differs from the first pack's file name
  const [key, first = key] = names[0].split('|');
  names[0] = first;
  Object.entries(PACKS).forEach(([pack, path], i) => {
    const f = mod(names[i].startsWith('tabler:') ? PACKS.Tabler(names[i].slice(7)) : path(names[i]));
    if (!existsSync(f)) return missing.push(pack + ':' + names[i]);
    icons[pack][key] = read(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<svg[^>]*>/, tag => tag.replace(/\s(class|width|height|id|aria-hidden|data-slot)="[^"]*"/g, '')
        .replace('<svg', '<svg class="i" width="1em" height="1em" aria-hidden="true"'))
      .replace(/\s*\n\s*/g, ' ').trim();
  });
}
if (missing.length) throw new Error('missing icons: ' + missing.join(', '));

const notices = `Third-party assets embedded in builder.html

Fonts (SIL Open Font License 1.1), packaged by Fontsource.
Icons: Lucide (ISC), Tabler Icons (MIT), Bootstrap Icons (MIT), Phosphor (MIT), Heroicons (MIT).
` + [...Object.keys(FONTS).map(n => '@fontsource/' + n.toLowerCase().replaceAll(' ', '-')),
  'lucide-static', '@tabler/icons', 'bootstrap-icons', '@phosphor-icons/core', 'heroicons']
  .map(p => { const f = ['LICENSE', 'LICENSE.md'].map(x => mod(`${p}/${x}`)).find(x => existsSync(x));
    if (!f) throw new Error('no licence for ' + p);
    return `\n\n===== ${p} =====\n\n${read(f, 'utf8').trim()}`; }).join('');
write(new URL('./THIRD-PARTY-NOTICES.txt', import.meta.url), notices + '\n');

const html = new URL('../builder.html', import.meta.url);
const block = `<script id="assets">/* generated by pageforge/embed-assets.mjs — licences: pageforge/THIRD-PARTY-NOTICES.txt */\nconst ASSETS=${JSON.stringify({fonts, icons}).replace(/<\//g, '<\\/')};\n</script>`;
const src = read(html, 'utf8');
if (!/<script id="assets">[\s\S]*?<\/script>/.test(src)) throw new Error('assets marker missing');
write(html, src.replace(/<script id="assets">[\s\S]*?<\/script>/, () => block));
console.log('builder.html', (read(html).length / 1024).toFixed(0), 'KB');
