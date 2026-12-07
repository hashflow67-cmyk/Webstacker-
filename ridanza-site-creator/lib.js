/* Web Stacker: shared library.
   Everything the editor, the preview and the exported site have in common:
   assets, themes, the section and element catalogue, their renderers, the site CSS
   and the scroll runtime. A site is one plain JSON document (see blankSite()). */
'use strict';

const IMG = 'img/';
const A = { // built-in sample photos (labels from its template.json)
  heroSky:{f:'eede47929efd8196',l:'Hero layer: sky',w:1353,h:2400},
  heroGlow:{f:'285119eea0207cea',l:'Hero layer: sun glow',w:1353,h:2400},
  heroFar:{f:'dd03f1a6f7d0a684',l:'Hero layer: far',w:1353,h:2400},
  heroNear:{f:'29c22d6c27982e90',l:'Hero layer: subject cut-out',w:1353,h:2400},
  heroFore:{f:'cd333486eefa999d',l:'Hero layer: foreground',w:1353,h:2400},
  heroPhoto:{f:'1a3df5b9ab4fad12',l:'Rider at sunset',w:1500,h:2660},
  forest:{f:'93ff3de24e88a06c',l:'Forest road',w:1100,h:1650},
  group:{f:'586ef3d16e6e1acc',l:'Group ride',w:1100,h:1951},
  scrMap3d:{f:'d6df13f31d612a3e',l:'App screen: ride map',w:1000,h:1500},
  rider:{f:'701905542d5e5d9d',l:'Rider photo',w:1100,h:1951},
  wordmark:{f:'wsWordmark01',l:'Wordmark',w:912,h:164},
  scrLogin:{f:'wsLogin01',l:'App screen: login',w:600,h:1300},
  scrProfile:{f:'990ca6625fcb5ec5',l:'App screen: profile',w:600,h:1300},
  scrMap:{f:'c9213c52e63cc018',l:'App screen: group map',w:600,h:1300},
  scrRoll:{f:'9e2575b99905a298',l:'App screen: roll call',w:600,h:1300},
  scrLive:{f:'wsLive01',l:'App screen: live ride (landscape)',w:1300,h:600},
  topoMono:{f:'1c28177075e3006c',l:'Topographic (mono)',w:1200,h:2142},
  topoBlue:{f:'2bdcd4d8604946f0',l:'Topographic glow (blue)',w:1500,h:845},
  s1:{f:'d75f4c34b650ab64',l:'Scene: ride together',w:1500,h:844},
  s1c:{f:'082343d58423e901',l:'Cut-out: ride together',w:1500,h:844},
  s2:{f:'18652d64d01f7d09',l:'Scene: roll call',w:1500,h:2660},
  s2c:{f:'44c738bfc4e91b83',l:'Cut-out: roll call',w:1500,h:2660},
  s3:{f:'5297681707804891',l:'Scene: riding solo',w:1052,h:823},
  s3c:{f:'2c072086eb9b03c9',l:'Cut-out: riding solo',w:1052,h:823},
  s4:{f:'d696fb520b10346e',l:'Scene: offline maps',w:1500,h:2250},
  s4c:{f:'854b1fe058b74248',l:'Cut-out: offline maps',w:1500,h:2250},
  s5:{f:'bfa6737ffe88727e',l:'Scene: arrive together',w:1500,h:2682},
  s5c:{f:'742d91fc48cf9014',l:'Cut-out: arrive together',w:1500,h:2682},
  phones:{f:'wsPhones01',l:'Card: app on two phones',w:1280,h:800},
  topoCard:{f:'c8942a3fea42e683',l:'Card: topographic map',w:1280,h:800},
  rideCard:{f:'6292fbc180077978',l:'Card: ride together',w:1280,h:800},
  texture:{f:'2da0ee1be92cb04b',l:'Texture: topographic',w:1000,h:1785},
};
const a = k => 'asset:' + k;           // stored reference to a built-in asset
function src(ref, site){                 // resolve a stored image reference to a URL
  if(!ref) return '';
  if(ref.startsWith('asset:')){ const x = A[ref.slice(6)]; return x ? IMG + x.f + '.webp' : ''; }
  if(ref.startsWith('bg:')) return bgURL(ref.slice(3), site && site.theme);
  if(ref.startsWith('up:')){ const id = ref.slice(3); const u = (site && site.uploads || []).find(u => u.id === id) || (globalThis.WS_MEDIA || []).find(u => u.id === id); return u ? u.src : ''; }
  return ref;
}
/* ---------- Generated backgrounds: SVG drawn from the site's theme colours (made here, no licence needed) ---------- */
const BGS = {
  waves:'Waves', blob:'Blobs', dots:'Dot grid', grid:'Line grid', diagonal:'Diagonal stripes', mesh:'Soft gradient', glow:'Glow', rings:'Rings',
  zigzag:'Zigzag', circles:'Circles', steps:'Layered steps', sunset:'Sunset', aurora:'Aurora', noise:'Grain', panel:'Panel lines', confetti:'Confetti',
};
function bgSVG(k, t){
  t = t || THEMES.night; const B = t.bg, S = t.surface, T = t.tile, X = t.text, A = t.accent, L = t.line;
  const W = 1600, H = 900; let b = '';
  const rnd = (i => () => (i = (i * 9301 + 49297) % 233280) / 233280)(k.length * 977);
  switch(k){
    case 'waves': for(let i = 0; i < 5; i++){ const y = 430 + i * 95, o = (.18 + i * .16).toFixed(2); b += `<path d="M0 ${y} C 300 ${y - 120} 500 ${y + 120} 800 ${y} S 1300 ${y - 110} 1600 ${y} V900 H0Z" fill="${A}" fill-opacity="${o}"/>`; } break;
    case 'blob': b += `<path d="M1180 120c180 40 330 210 290 400s-260 300-460 260-300-200-250-370 240-330 420-290Z" fill="${A}" fill-opacity=".85"/><path d="M260 520c160-30 320 60 330 200s-160 220-330 200-260-110-240-230 80-140 240-170Z" fill="${T}"/><circle cx="760" cy="200" r="70" fill="${A}" fill-opacity=".35"/>`; break;
    case 'dots': b += `<defs><pattern id="p" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.4" fill="${X}" fill-opacity=".18"/></pattern></defs><rect width="100%" height="100%" fill="url(#p)"/>`; break;
    case 'grid': b += `<defs><pattern id="p" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M64 0H0V64" fill="none" stroke="${L}" stroke-width="1.5"/></pattern></defs><rect width="100%" height="100%" fill="url(#p)"/>`; break;
    case 'diagonal': b += `<defs><pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="40" fill="${T}"/></pattern></defs><rect width="100%" height="100%" fill="url(#p)"/>`; break;
    case 'mesh': b += `<defs><radialGradient id="a" cx=".2" cy=".2" r=".8"><stop offset="0" stop-color="${A}" stop-opacity=".55"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></radialGradient><radialGradient id="c" cx=".85" cy=".9" r=".7"><stop offset="0" stop-color="${T}"/><stop offset="1" stop-color="${T}" stop-opacity="0"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#a)"/><rect width="100%" height="100%" fill="url(#c)"/>`; break;
    case 'glow': b += `<defs><radialGradient id="a" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="${A}" stop-opacity=".6"/><stop offset=".6" stop-color="${A}" stop-opacity=".08"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#a)"/>`; break;
    case 'rings': for(let i = 1; i < 14; i++) b += `<circle cx="1200" cy="450" r="${i * 70}" fill="none" stroke="${i % 3 ? L : A}" stroke-width="${i % 3 ? 1.5 : 3}"/>`; break;
    case 'zigzag': for(let i = 0; i < 9; i++){ let d = `M0 ${i * 110 + 40}`; for(let x = 0; x <= 1600; x += 80) d += ` L${x} ${i * 110 + 40 + (x / 80 % 2 ? 30 : 0)}`; b += `<path d="${d}" fill="none" stroke="${i % 2 ? L : A}" stroke-width="4" stroke-opacity="${i % 2 ? 1 : .6}"/>`; } break;
    case 'circles': for(let i = 0; i < 26; i++){ const r = 20 + rnd() * 120; b += `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * H).toFixed(0)}" r="${r.toFixed(0)}" fill="${i % 4 ? T : A}" fill-opacity="${i % 4 ? .9 : .5}"/>`; } break;
    case 'steps': for(let i = 0; i < 5; i++) b += `<rect x="0" y="${380 + i * 110}" width="1600" height="600" fill="${i % 2 ? T : A}" fill-opacity="${(.25 + i * .15).toFixed(2)}" rx="0" transform="skewY(-6)"/>`; break;
    case 'sunset': b += `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${B}"/><stop offset=".65" stop-color="${A}" stop-opacity=".55"/><stop offset="1" stop-color="${A}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="800" cy="760" r="260" fill="${A}"/>${[0,1,2,3].map(i => `<rect y="${700 + i * 40}" width="1600" height="${6 + i * 4}" fill="${B}"/>`).join('')}`; break;
    case 'aurora': b += `<defs><filter id="f"><feGaussianBlur stdDeviation="70"/></filter></defs><g filter="url(#f)"><ellipse cx="400" cy="300" rx="420" ry="160" fill="${A}" fill-opacity=".7"/><ellipse cx="1100" cy="520" rx="480" ry="170" fill="${T}"/><ellipse cx="900" cy="200" rx="300" ry="110" fill="${A}" fill-opacity=".4"/></g>`; break;
    case 'noise': b += `<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .18 0"/></filter><rect width="100%" height="100%" fill="${S}"/><rect width="100%" height="100%" filter="url(#n)"/>`; break;
    case 'panel': b += `<rect width="100%" height="100%" fill="${S}"/>${Array.from({length:40}, (_, i) => `<rect x="${60 + i * 37}" y="640" width="14" height="${120 + (i % 5) * 18}" rx="7" fill="${T}"/>`).join('')}<rect x="60" y="90" width="520" height="300" rx="24" fill="${X}" fill-opacity=".9"/><circle cx="1150" cy="320" r="150" fill="${T}" stroke="${L}" stroke-width="6"/><circle cx="1150" cy="320" r="26" fill="${A}"/>`; break;
    case 'confetti': for(let i = 0; i < 70; i++){ const x = rnd() * W, y = rnd() * H, r = rnd() * 180; b += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(10 + rnd() * 16).toFixed(0)}" height="6" rx="3" fill="${i % 3 ? A : X}" fill-opacity="${i % 3 ? .8 : .25}" transform="rotate(${r.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; } break;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="100%" height="100%" fill="${B}"/>${b}</svg>`;
}
const bgURL = (k, t) => BGS[k] ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(bgSVG(k, t)).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') : '';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeHref = h => { h = String(h||'').trim(); return /^(https?:|mailto:|tel:|#|\/|\.\/|[\w-]+\.html)/i.test(h) ? h : (h ? '#' : '#'); };
const uid = (p='x') => p + Math.random().toString(36).slice(2, 9);
const clone = o => JSON.parse(JSON.stringify(o));

const ICONS = {
  alert:'<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17v.5"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',
  sos:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
  map:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M17 14.5c2.3.2 3.9 1.8 4.5 4.5"/>',
  signal:'<path d="M3 20h2M8 20v-5M12 20v-9M16 20V8M20 20V4"/>',
  battery:'<rect x="2.5" y="7" width="17" height="10" rx="2"/><path d="M22 10.5v3M6 10v4"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  route:'<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5"/>',
  star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  arrow:'<path d="M5 12h13m-5-6 6 6-6 6"/>',
  lock:'<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
  phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.5 18.5h3"/>',
  play:'<path d="M7 4.5 17.5 12 7 19.5z"/>',
  bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10Z"/>',
  cart:'<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M2.5 3.5h3l2.4 11.5h10.6l2-8H6.8"/>',
};
const icon = (n, s=22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]||ICONS.star}</svg>`;

const FONTS = {
  inter:{label:'Inter', d:"'Inter', system-ui, sans-serif", b:"'Inter', system-ui, sans-serif", upper:false, w:700},
  ridanza:{label:'Anton + Inter', d:"'Anton', Impact, sans-serif", b:"'Inter', system-ui, sans-serif", upper:true},
  archivo:{label:'Archivo Black + Archivo', d:"'Archivo Black', 'Arial Black', sans-serif", b:"'Archivo', system-ui, sans-serif", upper:false, g:'Archivo+Black&family=Archivo:wght@400;700'},
  grotesk:{label:'Space Grotesk', d:"'Space Grotesk', system-ui, sans-serif", b:"'Space Grotesk', system-ui, sans-serif", upper:false, g:'Space+Grotesk:wght@400;700'},
  editorial:{label:'Fraunces + Inter', d:"'Fraunces', Georgia, serif", b:"'Inter', system-ui, sans-serif", upper:false, w:700, g:'Fraunces:opsz,wght@9..144,700'},
  bebas:{label:'Bebas Neue + DM Sans', d:"'Bebas Neue', Impact, sans-serif", b:"'DM Sans', system-ui, sans-serif", upper:true, g:'Bebas+Neue&family=DM+Sans:wght@400;700'},
  syne:{label:'Syne + Inter', d:"'Syne', system-ui, sans-serif", b:"'Inter', system-ui, sans-serif", upper:false, w:800, g:'Syne:wght@800'},
  playfair:{label:'Playfair Display + Lato', d:"'Playfair Display', Georgia, serif", b:"'Lato', system-ui, sans-serif", upper:false, w:700, g:'Playfair+Display:wght@700&family=Lato:wght@400;700'},
  oswald:{label:'Oswald + Roboto', d:"'Oswald', 'Arial Narrow', sans-serif", b:"'Roboto', system-ui, sans-serif", upper:true, w:500, g:'Oswald:wght@500&family=Roboto:wght@400;700'},
  poppins:{label:'Poppins', d:"'Poppins', system-ui, sans-serif", b:"'Poppins', system-ui, sans-serif", upper:false, w:700, g:'Poppins:wght@400;700'},
  montserrat:{label:'Montserrat + Open Sans', d:"'Montserrat', system-ui, sans-serif", b:"'Open Sans', system-ui, sans-serif", upper:false, w:800, g:'Montserrat:wght@800&family=Open+Sans:wght@400;700'},
  serif:{label:'DM Serif Display + DM Sans', d:"'DM Serif Display', Georgia, serif", b:"'DM Sans', system-ui, sans-serif", upper:false, g:'DM+Serif+Display&family=DM+Sans:wght@400;700'},
  dmsans:{label:'DM Sans', d:"'DM Sans', system-ui, sans-serif", b:"'DM Sans', system-ui, sans-serif", upper:false, w:700, g:'DM+Sans:wght@400;700'},
  manrope:{label:'Manrope', d:"'Manrope', system-ui, sans-serif", b:"'Manrope', system-ui, sans-serif", upper:false, w:800, g:'Manrope:wght@400;800'},
  outfit:{label:'Outfit', d:"'Outfit', system-ui, sans-serif", b:"'Outfit', system-ui, sans-serif", upper:false, w:700, g:'Outfit:wght@400;700'},
  sora:{label:'Sora + Inter', d:"'Sora', system-ui, sans-serif", b:"'Inter', system-ui, sans-serif", upper:false, w:700, g:'Sora:wght@700&family=Inter:wght@400;700'},
  urbanist:{label:'Urbanist', d:"'Urbanist', system-ui, sans-serif", b:"'Urbanist', system-ui, sans-serif", upper:false, w:800, g:'Urbanist:wght@400;800'},
  raleway:{label:'Raleway + Lato', d:"'Raleway', system-ui, sans-serif", b:"'Lato', system-ui, sans-serif", upper:false, w:800, g:'Raleway:wght@800&family=Lato:wght@400;700'},
  nunito:{label:'Nunito', d:"'Nunito', system-ui, sans-serif", b:"'Nunito', system-ui, sans-serif", upper:false, w:800, g:'Nunito:wght@400;800'},
  worksans:{label:'Work Sans', d:"'Work Sans', system-ui, sans-serif", b:"'Work Sans', system-ui, sans-serif", upper:false, w:700, g:'Work+Sans:wght@400;700'},
  rubik:{label:'Rubik', d:"'Rubik', system-ui, sans-serif", b:"'Rubik', system-ui, sans-serif", upper:false, w:700, g:'Rubik:wght@400;700'},
  karla:{label:'Karla + Rubik', d:"'Rubik', system-ui, sans-serif", b:"'Karla', system-ui, sans-serif", upper:false, w:700, g:'Rubik:wght@700&family=Karla:wght@400;700'},
  unbounded:{label:'Unbounded + Inter', d:"'Unbounded', system-ui, sans-serif", b:"'Inter', system-ui, sans-serif", upper:false, w:700, g:'Unbounded:wght@700&family=Inter:wght@400;700'},
  spacemono:{label:'Space Mono + Space Grotesk', d:"'Space Mono', ui-monospace, monospace", b:"'Space Grotesk', system-ui, sans-serif", upper:false, w:700, g:'Space+Mono:wght@700&family=Space+Grotesk:wght@400;700'},
  lora:{label:'Lora + Source Sans 3', d:"'Lora', Georgia, serif", b:"'Source Sans 3', system-ui, sans-serif", upper:false, w:700, g:'Lora:wght@700&family=Source+Sans+3:wght@400;700'},
  merriweather:{label:'Merriweather + Open Sans', d:"'Merriweather', Georgia, serif", b:"'Open Sans', system-ui, sans-serif", upper:false, w:900, g:'Merriweather:wght@900&family=Open+Sans:wght@400;700'},
  cormorant:{label:'Cormorant Garamond + Lato', d:"'Cormorant Garamond', Garamond, serif", b:"'Lato', system-ui, sans-serif", upper:false, w:700, g:'Cormorant+Garamond:wght@700&family=Lato:wght@400;700'},
  libre:{label:'Libre Baskerville + Karla', d:"'Libre Baskerville', Baskerville, serif", b:"'Karla', system-ui, sans-serif", upper:false, w:700, g:'Libre+Baskerville:wght@700&family=Karla:wght@400;700'},
  abril:{label:'Abril Fatface + Lato', d:"'Abril Fatface', Georgia, serif", b:"'Lato', system-ui, sans-serif", upper:false, w:400, g:'Abril+Fatface&family=Lato:wght@400;700'},
  dela:{label:'Dela Gothic One + Noto Sans', d:"'Dela Gothic One', Impact, sans-serif", b:"'Noto Sans', system-ui, sans-serif", upper:false, w:400, g:'Dela+Gothic+One&family=Noto+Sans:wght@400;700'},
  caveat:{label:'Caveat + Nunito (hand-written)', d:"'Caveat', 'Comic Sans MS', cursive", b:"'Nunito', system-ui, sans-serif", upper:false, w:700, g:'Caveat:wght@700&family=Nunito:wght@400;700'},
  righteous:{label:'Righteous + Poppins', d:"'Righteous', system-ui, sans-serif", b:"'Poppins', system-ui, sans-serif", upper:false, w:400, g:'Righteous&family=Poppins:wght@400;700'},
  lcd:{label:'DSEG LCD + Share Tech Mono (alarm clock)', d:"'DSEG14', 'Courier New', monospace", b:"'Share Tech Mono', ui-monospace, monospace", upper:true, w:400, g:'Share+Tech+Mono'},
  pixel:{label:'Silkscreen + IBM Plex Mono (pixel)', d:"'Silkscreen', 'Courier New', monospace", b:"'IBM Plex Mono', ui-monospace, monospace", upper:true, w:400, g:'Silkscreen&family=IBM+Plex+Mono:wght@400;600'},
  pixelsans:{label:'Pixelify Sans + Rajdhani', d:"'Pixelify Sans', 'Courier New', monospace", b:"'Rajdhani', system-ui, sans-serif", upper:true, w:600, g:'Pixelify+Sans:wght@600&family=Rajdhani:wght@500;700'},
  wide:{label:'Michroma + Open Sans', d:"'Michroma', 'Eurostile', sans-serif", b:"'Open Sans', system-ui, sans-serif", upper:true, w:400, g:'Michroma&family=Open+Sans:wght@400;700'},
  dash:{label:'JetBrains Mono + Inter', d:"'JetBrains Mono', ui-monospace, monospace", b:"'Inter', system-ui, sans-serif", upper:false, w:700, g:'JetBrains+Mono:wght@700&family=Inter:wght@400;700'},
  retro:{label:'Inter Tight', d:"'Inter Tight', 'Helvetica Neue', Arial, sans-serif", b:"'Inter Tight', 'Helvetica Neue', Arial, sans-serif", upper:false, w:600, g:'Inter+Tight:wght@400;600'},
  panel:{label:'Michroma + IBM Plex Sans', d:"'Michroma', 'Eurostile', sans-serif", b:"'IBM Plex Sans', system-ui, sans-serif", upper:true, w:400, g:'Michroma&family=IBM+Plex+Sans:wght@400;700'},
};
const THEMES = {
  night:{name:'Midnight lime', bg:'#0c0d0f', surface:'#141619', tile:'#1c1e22', text:'#f2f3ee', muted:'#a9ada4', accent:'#a6d83a', accentText:'#10140a', line:'#2a2d33'},
  ember:{name:'Ember', bg:'#140d0a', surface:'#1e1410', tile:'#291c16', text:'#f7eee7', muted:'#b9a597', accent:'#ff7a2f', accentText:'#1a0b03', line:'#3a2a22'},
  glacier:{name:'Glacier', bg:'#eef3f6', surface:'#ffffff', tile:'#e2eaef', text:'#0f1b24', muted:'#52626d', accent:'#1f6feb', accentText:'#ffffff', line:'#cdd8df'},
  paper:{name:'Paper and red', bg:'#ffffff', surface:'#f4f4f2', tile:'#ececea', text:'#111111', muted:'#5b5b58', accent:'#e0352b', accentText:'#ffffff', line:'#dadad6'},
  neon:{name:'Neon dashboard', bg:'#0a0a0c', surface:'#121215', tile:'#1a1a1f', text:'#f4f4f6', muted:'#8d8d97', accent:'#3dff8a', accentText:'#03150a', line:'#26262d', font:'dash', radius:20, cardSh:'0 0 0 1px rgba(61,255,138,.06),0 24px 60px -24px rgba(124,77,255,.45)', btnSh:'0 0 28px rgba(61,255,138,.45)'},
  retro:{name:'Retro appliance', bg:'#ecebe7', surface:'#f7f6f3', tile:'#e2e0da', text:'#1f1f1d', muted:'#6c6b66', accent:'#f2600c', accentText:'#ffffff', line:'#d4d2cb', font:'retro', radius:22, cardSh:'inset 0 1px 0 #fff,0 16px 30px -14px rgba(60,50,40,.28)', btnSh:'0 3px 0 #b44506'},
  mono:{name:'Mono pixel', bg:'#ededed', surface:'#f7f7f7', tile:'#e0e0e0', text:'#0b0b0b', muted:'#4d4d4d', accent:'#0b0b0b', accentText:'#ffffff', line:'#d2d2d2', font:'pixel', radius:2},
  agency:{name:'Agency grey', bg:'#f0f0f0', surface:'#ffffff', tile:'#e6e6e6', text:'#141414', muted:'#5b5b5b', accent:'#35c46f', accentText:'#ffffff', line:'#d6d6d6', font:'pixelsans', radius:3},
  limeDark:{name:'Lime on black', bg:'#0c0c0c', surface:'#1a1a1a', tile:'#242424', text:'#f2f2f2', muted:'#9a9a9a', accent:'#c4ff1a', accentText:'#0c0c0c', line:'#2a2a2a', font:'urbanist', radius:24, cardSh:'0 30px 60px -30px rgba(196,255,26,.18)'},
  silver:{name:'Silver AI', bg:'#f3f4f6', surface:'#ffffff', tile:'#e5e7eb', text:'#0a0a0a', muted:'#4f5560', accent:'#0a0a0a', accentText:'#ffffff', line:'#d9dce1', font:'wide', radius:26, cardSh:'0 30px 60px -30px rgba(20,24,40,.25)'},
  sage:{name:'Sage and lime', bg:'#aeb8ad', surface:'#eef0ea', tile:'#dfe3dc', text:'#121412', muted:'#59605a', accent:'#e3fa6a', accentText:'#121412', line:'#c9cfc6', font:'inter', radius:30},
  limeLight:{name:'Lime on grey', bg:'#e8e7ec', surface:'#f4f3f6', tile:'#dedde3', text:'#1c1c1c', muted:'#666666', accent:'#dcff00', accentText:'#141414', line:'#d3d2d8', font:'urbanist', radius:28, cardSh:'0 20px 40px -24px rgba(0,0,0,.25)'},
  violet:{name:'Violet night', bg:'#0b0b0f', surface:'#18181e', tile:'#222229', text:'#f4f4f6', muted:'#9c9ca8', accent:'#8b46e8', accentText:'#ffffff', line:'#2a2a33', font:'inter', radius:22},
  afterglow:{name:'Afterglow', bg:'#100d1c', surface:'#1b172b', tile:'#262138', text:'#eeeaf8', muted:'#9a93b6', accent:'#6b4cf2', accentText:'#ffffff', line:'#2e2843', font:'inter', radius:24, btnSh:'0 0 30px rgba(107,76,242,.5)'},
  sunrise:{name:'Sunrise glass', bg:'#1d1727', surface:'#2a2238', tile:'#352b46', text:'#ffffff', muted:'#b8aacb', accent:'#ff3f80', accentText:'#ffffff', line:'#3b3150', font:'nunito', radius:26, btnSh:'0 0 26px rgba(255,63,128,.45)'},
  smarthome:{name:'Smart home', bg:'#1a1b1f', surface:'#25262b', tile:'#2e2f35', text:'#f2f2f3', muted:'#8d9099', accent:'#ff8a2a', accentText:'#1a1b1f', line:'#34353b', font:'poppins', radius:26, cardSh:'0 16px 30px -18px rgba(0,0,0,.7)', btnSh:'0 0 24px rgba(255,138,42,.5)'},
  lcd:{name:'LCD alarm', bg:'#0c0d0b', surface:'#161814', tile:'#1f221c', text:'#a9c294', muted:'#66765b', accent:'#9db58a', accentText:'#0c0d0b', line:'#2a2e25', font:'lcd', radius:22, cardSh:'0 18px 40px -20px rgba(0,0,0,.8)'},
  questNeon:{name:'Quest neon', bg:'#000000', surface:'#141414', tile:'#1d1d1d', text:'#ffffff', muted:'#8a8a8a', accent:'#7be35a', accentText:'#06210a', line:'#262626', font:'dmsans', radius:18},
  volt:{name:'Volt sport', bg:'#0e0f0c', surface:'#1a1c16', tile:'#22251d', text:'#f3f3ee', muted:'#8f9384', accent:'#d4ec5a', accentText:'#11140a', line:'#2a2d24', font:'archivo', radius:16},
  atelier:{name:'Atelier white', bg:'#ffffff', surface:'#f4f4f4', tile:'#ececec', text:'#111111', muted:'#777777', accent:'#111111', accentText:'#ffffff', line:'#e5e5e5', font:'editorial', radius:18},
  techwear:{name:'Techwear violet', bg:'#2b2a33', surface:'#3a3846', tile:'#45424f', text:'#f1eef8', muted:'#a9a3b8', accent:'#d42fd6', accentText:'#ffffff', line:'#4a4757', font:'wide', radius:18, btnSh:'0 0 24px rgba(212,47,214,.45)'},
  nightQuest:{name:'Night quest', bg:'#141a33', surface:'#1c2342', tile:'#232b4d', text:'#eef1ff', muted:'#9aa3cc', accent:'#ff7a3d', accentText:'#2a1406', line:'#2c3560', font:'poppins', radius:16},
  coinLime:{name:'Coin lime', bg:'#0b0d12', surface:'#1a1d24', tile:'#22262e', text:'#f1f3f6', muted:'#8c919c', accent:'#c6f432', accentText:'#0b0d12', line:'#2a2d35', font:'urbanist', radius:18},
  matchday:{name:'Match day grey', bg:'#2b2c30', surface:'#1b1c1f', tile:'#3b3c41', text:'#dfe2e8', muted:'#9da1aa', accent:'#c3c7cf', accentText:'#111111', line:'#3d3e44', font:'oswald', radius:22},
  padDark:{name:'Control pad', bg:'#0d0d0e', surface:'#1d1d1f', tile:'#2e2e31', text:'#e6e6e8', muted:'#8d8d92', accent:'#ff4b2b', accentText:'#ffffff', line:'#2a2a2d', font:'grotesk', radius:10},
  coral:{name:'Coral and teal', bg:'#2b4244', surface:'#334d4e', tile:'#3d5958', text:'#f6e9e2', muted:'#b5c4bf', accent:'#ff8f7a', accentText:'#2a1a16', line:'#4a6563', font:'inter', radius:10, cardSh:'0 12px 30px -14px rgba(0,0,0,.45)', btnSh:'0 6px 22px rgba(255,143,122,.45)'},
  cream:{name:'Cream, slate and orange', bg:'#e8d8c9', surface:'#f2e8de', tile:'#ddcab9', text:'#1f2b40', muted:'#4b607f', accent:'#f3701e', accentText:'#ffffff', line:'#d3bfac', radius:16},
  crimson:{name:'Crimson, gold and black', bg:'#121312', surface:'#1c1d1c', tile:'#262725', text:'#f3ece0', muted:'#a67d43', accent:'#ad0013', accentText:'#ffffff', line:'#30312e', radius:6},
  berry:{name:'Purple, pink and navy', bg:'#0a2670', surface:'#13317f', tile:'#1d3b8d', text:'#ffffff', muted:'#fa99c5', accent:'#fa99c5', accentText:'#0a2670', line:'#2a4597', radius:20, cardSh:'0 20px 50px -24px rgba(138,80,158,.8)'},
  panel:{name:'Studio panel', bg:'#d9dadd', surface:'#eceef0', tile:'#e3e4e7', text:'#1c1d20', muted:'#5d6066', accent:'#1c1d20', accentText:'#f4f5f6', line:'#c4c6ca', font:'panel', radius:10, cardSh:'inset 0 1px 0 rgba(255,255,255,.9),inset 0 -2px 0 rgba(0,0,0,.06),0 14px 28px -16px rgba(0,0,0,.35)', btnSh:'inset 0 -3px 0 rgba(0,0,0,.4)'},
};
const themeVars = t => `--bg:${t.bg};--surface:${t.surface};--tile:${t.tile};--text:${t.text};--muted:${t.muted};--accent:${t.accent};--accentText:${t.accentText};--line:${t.line};--r:${t.radius==null?14:t.radius}px;--fd:${(FONTS[t.font]||FONTS.ridanza).d};--fb:${(FONTS[t.font]||FONTS.ridanza).b};--up:${(FONTS[t.font]||FONTS.ridanza).upper?'uppercase':'none'};--fdw:${(FONTS[t.font]||FONTS.ridanza).w||400};--cardSh:${t.cardSh||'none'};--btnSh:${t.btnSh||'none'}`;

/* ---------- Sections (editable blocks) ----------
   fields: k key, l label, t type (text|area|img|list|select|bool|num), of: sub fields for lists */
const T = (k,l,t='text',x={}) => Object.assign({k,l,t},x);
const L = (k,l,of,x={}) => Object.assign({k,l,t:'list',of},x);
const ed = (path) => `data-f="${path}"`;   // marks inline-editable text in the editor
const img = (sec, k) => `data-img="${k}"`;

/* ---------- built-in pictures for bento cards and phone screens (drawn with CSS/SVG in theme colours) ---------- */
function BVIS(k, x, i){
  const N = ed('items.'+i+'.num'), num = esc(x.num||'');
  switch(k){
    case 'bars': return `<div class="v-box">${num?`<b class="v-lab" ${N}>${num}</b>`:''}<div class="v-bars">${Array.from({length:22},(_,j)=>`<i style="--h:${28+((j*37+i*11)%62)}%"></i>`).join('')}</div></div>`;
    case 'line': return `<svg class="v-line" viewBox="0 0 300 150" preserveAspectRatio="none"><path d="M0 140 C 50 135 80 90 120 105 S 170 60 200 70 S 260 20 300 0" fill="none" stroke-width="4"/><circle cx="200" cy="70" r="16" class="halo"/><circle cx="200" cy="70" r="7"/></svg>${num?`<b class="v-tick" ${N}>${num}</b>`:''}`;
    case 'wave': return `<svg class="v-wave" viewBox="0 0 300 80" preserveAspectRatio="none"><path d="M0 50 C 30 50 30 15 55 15 S 80 65 105 65 S 130 10 155 10 S 185 60 210 50 S 260 40 300 40" fill="none" stroke-width="5"/></svg>${num?`<b class="v-big" ${N}>${num}</b>`:''}`;
    case 'chart': return `<div class="v-chart">${num?`<b ${N}>${num}</b>`:''}<div><i style="--h:35%"></i><i style="--h:55%"></i><i class="on" style="--h:88%"></i><i style="--h:62%"></i></div></div>`;
    case 'avatars': return `<div class="v-av"><i>A</i><i>B</i><i>C</i>${num?`<b ${N}>${num}</b>`:''}</div>`;
    case 'notify': return `<div class="v-nt"><div class="n1"><i>${icon('refresh-cw',16)}</i><span><small>Reviewed</small><em></em><em class="s"></em></span></div><div class="n2"><i>${icon('zap',18)}</i><span><small>New</small><b ${N}>${num}</b><small>Today</small></span></div></div>`;
    case 'chat': return `<div class="v-chat"><i>${icon('user',22)}<em>1</em></i><p ${N}>${num}</p></div>`;
    case 'apps': return `<div class="v-apps">${['palette','notebook-pen','message-square','at-sign','asterisk','gamepad-2'].map(n=>`<i>${icon(n,24)}</i>`).join('')}</div>`;
    case 'progress': { const v = Math.max(0, Math.min(100, parseFloat(x.num)||0)); return `<div class="v-prog"><div><i style="width:${v}%"></i></div><span><small>Progress</small><b ${N}>${num}</b></span></div>`; }
    case 'days': return `<div class="v-days">${['Mon','Tue','Wed','Thu','Fri','Sat'].map((d,j)=>`<span class="${j===3?'on':''}"><b>${8+j}</b>${d}</span>`).join('')}</div>`;
    case 'roadmap': return `<div class="v-road">${(x.num||'Step one 100, Step two 59, Step three 75').split(',').slice(0,4).map((r,j)=>{ const m = r.trim().match(/^(.*?)\s*(\d+)%?$/) || [0,r.trim(),60]; return `<div style="--w:${Math.max(18,+m[2])}%;--o:${j*14}%" class="${j===2?'on':''}"><b>${esc(m[1])}</b><small>${esc(m[2])}%</small></div>`; }).join('')}</div>`;
    case 'number': return `<b class="v-num" ${N}>${num}</b>`;
    case 'orb': return `<i class="v-orb"></i>`;
    case 'globe': return `<span class="v-globe">${icon('globe',34)}</span>`;
    case 'dial': return `<div class="v-dial"><b ${N}>${num}</b></div>`;
  }
  return '';
}
function PIX(n, seed, multi){ let r = seed * 9973 + 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280; const cols = ['#5fdc5a','#ffd23f','#ff7a1a','#8b7cf6','#5ec8e5','#ff5a8a','#c6f432']; let h = '';
  for(let i = 0; i < n; i++){ const v = rnd(); h += multi ? `<i style="background:${v < .12 ? '#222' : cols[Math.floor(rnd() * cols.length)]}"></i>` : `<i class="${v < .62 ? 'on' : ''}"></i>`; }
  return `<div class="pix${multi ? ' multi' : ''}">${h}</div>`; }
const SCREENS = {
  sales:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); return `<div class="sc-top"><i>${icon('arrow-left',16)}</i><h4 ${E('title')}>${esc(x.title)}</h4><i>${icon('grip',16)}</i></div><div class="sc-two"><div><small ${E('a')}>${esc(x.a)}</small><b>2 <em>sent</em></b></div><div><small>${esc(x.a)}</small><b>3 <em>dispatched</em></b></div></div><div class="sc-acc"><small ${E('b')}>${esc(x.b)}</small><b ${E('c')}>${esc(x.c)}</b><p ${E('sub')}>${esc(x.sub)}</p></div><span class="sc-knob">${icon('arrow-up-right',16)}</span><div class="sc-dark"><small ${E('d')}>${esc(x.d)}</small><b ${E('e')}>${esc(x.e)}</b><p>${esc(x.sub)}</p></div>`; },
  chat:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); return `<div class="sc-grad"></div><div class="sc-top"><i>${icon('menu',18)}</i><span></span><i class="sc-av">${icon('user',16)}</i></div><h4 class="sc-hello"><span ${E('title')}>${esc(x.title)}</span> <em ${E('sub')}>${esc(x.sub)}</em></h4><div class="sc-grow"></div><div class="sc-brand">${icon('box',18)}<b ${E('a')}>${esc(x.a)}</b></div><div class="sc-sugg"><div ${E('b')}>${esc(x.b)}</div><div><span ${E('c')}>${esc(x.c)}</span><i>${icon('map-pin',14)}</i></div></div><div class="sc-input"><span ${E('d')}>${esc(x.d)}</span><span>${icon('upload',14)}${icon('camera',14)}${icon('mic',14)}</span></div>`; },
  answer:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); return `<div class="sc-grad b"></div><div class="sc-top"><i>${icon('menu',18)}</i><span ${E('title')}>${esc(x.title)}</span><i class="sc-av">${icon('user',16)}</i></div><div class="sc-grow"></div><div class="sc-msg"><b>${icon('user',16)} You</b><p ${E('a')}>${esc(x.a)}</p></div><div class="sc-msg"><b>${icon('box',16)} <span ${E('b')}>${esc(x.b)}</span></b><p ${E('c')}>${esc(x.c)}</p><span class="sc-acts">${icon('thumbs-up',16)}${icon('thumbs-down',16)}${icon('pencil',16)}${icon('ellipsis-vertical',16)}</span></div><div class="sc-input"><span ${E('d')}>${esc(x.d)}</span><span>${icon('mic',14)}</span></div>`; },
  voice:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); return `<div class="sc-top"><i>${icon('arrow-left',16)}</i><span class="sc-pill" ${E('title')}>${esc(x.title)}</span><i>${icon('audio-lines',16)}</i></div><i class="sc-orb"></i><p class="sc-poem" ${E('a')}>${esc(x.a)}</p><p class="sc-q" ${E('sub')}>${esc(x.sub)}</p><div class="sc-grow"></div><small class="sc-listen" ${E('b')}>${esc(x.b)}</small><span class="sc-mic">${icon('mic',22)}</span>`; },
  weather:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); const hrs = (x.d||'12:00 23°, 13:00 24°, 14:00 27°').split(',').slice(0,3); return `<div class="sc-search">${icon('grip',16)}<span>${icon('search',14)} Search</span><i class="sc-av">${icon('user',14)}</i></div><div class="sc-wcard"><h4 ${E('title')}>${esc(x.title)}</h4><small ${E('sub')}>${esc(x.sub)}</small><b ${E('a')}>${esc(x.a)}</b><small ${E('b')}>${esc(x.b)}</small><span class="sc-sun">${icon('cloud-sun-rain',64)}</span></div><div class="sc-chips">${(x.c||'').split(',').map((c,j)=>`<span class="${j?'':'on'}">${esc(c.trim())}</span>`).join('')}</div><div class="sc-hours">${hrs.map(h=>{ const [t,v] = h.trim().split(/\s+/); return `<div><small>${esc(t||'')}</small><b>${esc(v||'')}</b>${icon('cloud-drizzle',26)}</div>`; }).join('')}</div><div class="sc-tabbar"><i class="on">${icon('house',16)}</i><i>${icon('map-pin',16)}</i><i>${icon('bookmark',16)}</i><i>${icon('settings',16)}</i></div>`; },
  home:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); return `<div class="sc-top"><i>${icon('arrow-left',16)}</i><h4 ${E('title')}>${esc(x.title)}</h4><i class="sc-dot"></i></div><div class="sc-dev">${(x.a||'AC, Light, Climate').split(',').slice(0,3).map((d,j)=>`<div class="${j?'':'on'}">${icon(['air-vent','lightbulb','thermometer'][j],18)}<b>${esc(d.trim())}</b></div>`).join('')}</div><div class="sc-ring"><div><b ${E('b')}>${esc(x.b)}</b><small ${E('sub')}>${esc(x.sub)}</small></div></div><div class="sc-two"><div><b ${E('c')}>${esc(x.c)}</b><small ${E('d')}>${esc(x.d)}</small></div><div><b ${E('e')}>${esc(x.e)}</b><small>Time</small></div></div><div class="sc-grow"></div><div class="sc-tabbar"><i>${icon('house',16)}</i><i class="on big">${icon('fingerprint-pattern',20)}</i><i>${icon('lightbulb',16)}</i></div>`; },
  rooms:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); return `<div class="sc-top"><i class="sc-av">${icon('user',16)}</i><h4><span ${E('title')}>${esc(x.title)}</span><small ${E('sub')}>${esc(x.sub)}</small></h4><i class="sc-dot"></i></div><div class="sc-wx">${icon('cloud-sun',46)}<b ${E('a')}>${esc(x.a)}</b></div><div class="sc-energy"><span>${icon('zap',18)} Energy</span><b ${E('b')}>${esc(x.b)}</b></div><div class="sc-tog">${(x.c||'Light, Climate').split(',').slice(0,2).map((d,j)=>`<div class="${j?'on':''}"><i></i>${icon(j?'thermometer':'lightbulb',18)}<b>${esc(d.trim())}</b></div>`).join('')}</div><div class="sc-grow"></div><div class="sc-tabbar"><i>${icon('house',16)}</i><i class="on big">${icon('power',20)}</i><i>${icon('lightbulb',16)}</i></div>`; },
  tasks:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); return `<div class="sc-top"><i class="sc-av">${icon('user',16)}</i><h4><span ${E('title')}>${esc(x.title)}</span><small ${E('sub')}>${esc(x.sub)}</small></h4><i>${icon('bell',16)}</i></div><div class="sc-acc"><small ${E('a')}>${esc(x.a)}</small><b ${E('b')}>${esc(x.b)}</b><div class="sc-pbar"><i></i></div></div><div class="sc-days">${['Mon','Tue','Wed','Thu','Fri'].map((d,j)=>`<span class="${j===3?'on':''}"><b>${8+j}</b>${d}</span>`).join('')}</div><div class="sc-dark"><small ${E('c')}>${esc(x.c)}</small><b ${E('d')}>${esc(x.d)}</b></div>`; },
  clock:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); const days = (x.c||'MON,TUE,WED,THU,FRI,SAT,SUN').split(',').slice(0,7); return `<div class="lc-panel"><div class="lc-time"><span class="lc-ghost">88:88</span><b ${E('title')}>${esc(x.title)}</b></div><small class="lc-sub" ${E('sub')}>${esc(x.sub)}</small><div class="lc-dots"><i class="r"></i><i></i><i></i><i></i><i></i><i></i></div><div class="lc-tape"><i></i></div></div><div class="lc-days">${days.map((d,j)=>`<span class="${j===3?'on':''}">${esc(d.trim())}</span>`).join('')}</div><div class="lc-card"><div><b class="lc-al"><span ${E('a')}>${esc(x.a)}</span><sup>AM</sup></b><small ${E('b')}>${esc(x.b)}</small></div><i class="lc-play">${icon('play',22)}</i></div><div class="sc-grow"></div><div class="lc-bar"><i>${icon('calendar',16)}</i><span class="lc-mini"><em></em><b ${E('d')}>${esc(x.d||'9:41')}</b><small>10:00</small></span><i>${icon('plus',16)}</i></div>`; },
  picker:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); const [hh,mm] = String(x.title||'09:50').split(':'); const h = +hh||9, m = +mm||50, z = n => String((n+60)%60).padStart(2,'0'), zh = n => String(((n+23)%24)+1).padStart(2,'0');
    const opt = (v,ic,k) => { const [a,b] = String(v||'').split(','); return `<div><i>${icon(ic,16)}</i><b ${E(k)}>${esc((a||'').trim())}</b><small>${esc((b||'').trim())}</small></div>`; };
    return `<div class="lp-wheel">${[3,2,1].map(n=>`<div class="lp-row f${n}"><span>${zh(h+n)}</span><span>${z(m+n)}</span></div>`).join('')}<div class="lp-row on"><span ${E('title')}>${esc(x.title)}</span></div>${[1,2,3].map(n=>`<div class="lp-row f${n}"><span>${zh(h-n)}</span><span>${z(m-n)}</span></div>`).join('')}</div><div class="lp-opts">${opt(x.a,'music','a')}${opt(x.b,'bell','b')}${opt(x.c,'repeat','c')}</div><div class="lp-foot"><i>${icon('x',18)}</i><small ${E('sub')}>${esc(x.sub)}</small><i class="ok">${icon('check',18)}</i></div>`; },
  quests:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); const names = (x.a||'Win 3 matches, Log in daily, Play 20 min, Build a base, Stay calm, Team up').split(',').slice(0,6); const cols = ['#ff7a1a','#5ec8e5','#8b7cf6','#ff5a8a','#5fdc5a','#ffd23f'];
    return `<div class="q-top"><i>${icon('ellipsis',16)}</i><h4 ${E('title')}>${esc(x.title)}</h4><span class="q-add">${icon('plus',12)} Add</span></div><div class="q-grid">${names.map((n,j)=>`<div class="q-t" style="--c:${cols[j]}"><small>${icon(['swords','zap','timer','castle','heart','users'][j],11)} ${esc(n.trim())}</small>${PIX(28, j+1)}<b>${j%3===1?icon('check',12):'Check in'}</b></div>`).join('')}</div><div class="q-tab"><span>${['gamepad-2','chart-column','layout-grid','settings'].map((ic,j)=>`<i class="${j===2?'on':''}">${icon(ic,15)}</i>`).join('')}</span><i class="q-plus">${icon('plus',16)}</i></div>`; },
  recap:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); return `<div class="q-top"><span></span><h4 ${E('title')}>${esc(x.title)}</h4><i>${icon('x',14)}</i></div><div class="r-mosaic">${PIX(168, 7, 1)}</div><div class="r-cards"><div><small>${icon('trophy',11)} <span ${E('a')}>${esc(x.a)}</span></small><i class="r-face">${icon('crown',26)}</i></div><div><small>${icon('swords',11)} <span ${E('b')}>${esc(x.b)}</span></small><b ${E('c')}>${esc(x.c)}</b></div></div><span class="r-btn" ${E('sub')}>${esc(x.sub)}</span>`; },
  workout:(x,i,s)=>{ const E = k => ed('screens.'+i+'.'+k); const st = (x.e||'3 days in a row, 12 minutes this week, 9 workouts').split(',').slice(0,3);
    return `<div class="w-day"><small ${E('sub')}>${esc(x.sub)}</small><h4 ${E('title')}>${esc(x.title)}</h4></div><div class="w-card"><img src="${esc(src(x.img||'bg:glow',s))}" alt="" ${img(0,'screens.'+i+'.img')}><span class="w-chip" ${E('a')}>${esc(x.a)}</span><b class="w-big"><span ${E('b')}>${esc(x.b)}</span><em>MIN</em></b><p ${E('c')}>${esc(x.c)}</p><span class="w-dash"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i></span></div><span class="w-start" ${E('d')}>${esc(x.d)}</span><div class="w-stats">${st.map(t=>{ const m = t.trim().match(/^(\S+)\s+(.*)$/)||['',t,'']; return `<div><b>${esc(m[1])}</b><small>${esc(m[2])}</small></div>`; }).join('')}</div><div class="w-tab"><span class="on"><i></i>Today</span><span><i></i>History</span><span><i></i>Settings</span></div>`; },
  timer:(x,i,s)=>{ const E = k => ed('screens.'+i+'.'+k); return `<span class="w-dash top"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i></span><div class="t-img"><img src="${esc(src(x.img||'bg:glow',s))}" alt="" ${img(0,'screens.'+i+'.img')}></div><b class="t-num" ${E('title')}>${esc(x.title)}</b><h4 class="t-name" ${E('a')}>${esc(x.a)}</h4><p class="t-txt" ${E('sub')}>${esc(x.sub)}</p><div class="t-btns"><span ${E('b')}>${esc(x.b)}</span><span ${E('c')}>${esc(x.c)}</span></div>`; },
  shop:(x,i,s)=>{ const E = k => ed('screens.'+i+'.'+k); const ch = (x.c||'All, Women, Men, Kids').split(','), nm = (x.d||'Black crop top, Soft sweater, Street jacket, Evening dress').split(','), pr = (x.e||'$45, $85, $195, $145').split(',');
    return `<div class="f-hi"><i class="f-av">${icon('user',14)}</i><span><small>Hello!</small><b ${E('a')}>${esc(x.a)}</b></span><i class="f-bell">${icon('bell',14)}</i></div><h4 class="f-h"><span ${E('title')}>${esc(x.title)}</span><em ${E('sub')}>${esc(x.sub)}</em></h4><div class="f-search"><span>${icon('search',13)} Search</span><i>${icon('sliders-horizontal',14)}</i></div><div class="f-chips">${ch.map((c,j)=>`<span class="${j===1?'on':''}">${esc(c.trim())}</span>`).join('')}</div><div class="f-grid">${[0,1,2,3].map(j=>`<div class="f-p"><div class="f-pi"><img src="${esc(src((j%2?x.img2:x.img)||(j%2?'bg:mesh':'bg:aurora'),s))}" alt="" ${img(0,'screens.'+i+'.'+(j%2?'img2':'img'))}><i>${icon('heart',11)}</i><em>${esc((pr[j]||'').trim())}</em></div><b>${esc((nm[j]||'').trim())}</b></div>`).join('')}</div>`; },
  product:(x,i,s)=>{ const E = k => ed('screens.'+i+'.'+k); const sz = (x.b||'XS,S,M,L,XL,XXL').split(',');
    return `<div class="f-hi"><i class="f-bell">${icon('chevron-left',14)}</i><span class="c">Product details</span><i class="f-bell">${icon('heart',13)}</i></div><div class="f-big"><img src="${esc(src(x.img||'bg:aurora',s))}" alt="" ${img(0,'screens.'+i+'.img')}><em ${E('a')}>${esc(x.a)}</em></div><h4 class="f-pt" ${E('title')}>${esc(x.title)}</h4><small class="f-rate">★★★★☆ <span ${E('sub')}>${esc(x.sub)}</span></small><div class="f-sz">${sz.map((z,j)=>`<span class="${j===3?'on':''}">${esc(z.trim())}</span>`).join('')}</div><div class="sc-grow"></div><div class="f-cart"><span class="q">−&nbsp; 2 &nbsp;+</span><span class="add" ${E('c')}>${esc(x.c)}</span><span class="ar">›››</span></div>`; },
  drop:(x,i,s)=>{ const E = k => ed('screens.'+i+'.'+k); const tb = (x.a||'New releases, Most viewed').split(',');
    return `<div class="d-top"><i>${icon('menu',16)}</i><span></span><i>${icon('shopping-bag',15)}</i></div><h4 class="d-h" ${E('title')}>${esc(x.title)}</h4><div class="d-tabs"><i>${icon('clock',13)}</i>${tb.map(t=>`<span>${esc(t.trim())}</span>`).join('')}</div>${[['b','img','10'],['c','img2','22']].map(([k,im,n])=>`<div class="d-card"><img src="${esc(src(x[im]||(im==='img'?'bg:aurora':'bg:glow'),s))}" alt="" ${img(0,'screens.'+i+'.'+im)}><span class="d-n">${icon('layers',11)} ${n} items</span><b ${E(k)}>${esc(x[k])}</b><i class="d-dot"></i></div>`).join('')}`; },
  item:(x,i,s)=>{ const E = k => ed('screens.'+i+'.'+k); const sz = (x.a||'40,42,44,46').split(',');
    return `<div class="i-bg"><img src="${esc(src(x.img||'bg:aurora',s))}" alt="" ${img(0,'screens.'+i+'.img')}></div><div class="d-top"><i>${icon('arrow-left',15)}</i><span></span><i>${icon('shopping-bag',15)}</i></div><div class="sc-grow"></div><div class="i-sz">${sz.map(z=>`<span>${esc(z.trim())}</span>`).join('')}</div><h4 class="d-h" ${E('title')}>${esc(x.title)}</h4><div class="i-try"><span ${E('b')}>${esc(x.b)}</span><i>${icon('arrow-right',13)}</i></div><div class="i-buy"><span><small>Price</small><b ${E('c')}>${esc(x.c)}</b></span><span class="btn-b"><span ${E('d')}>${esc(x.d)}</span><i>${icon('arrow-right',13)}</i></span></div>`; },
  quest:(x,i,s)=>{ const E = k => ed('screens.'+i+'.'+k);
    return `<div class="g-me"><i class="f-av">${icon('user',13)}</i><span><small>Welcome back</small><b ${E('a')}>${esc(x.a)}</b></span><span class="g-tog"><i></i></span></div><h4 class="g-h" ${E('title')}>${esc(x.title)}</h4><div class="g-ic">${['swords','map','trophy','backpack'].map(ic=>`<i>${icon(ic,16)}</i>`).join('')}</div><div class="g-bar"><i>${icon('flame',13)}</i><span><em></em></span></div><small class="g-l" ${E('sub')}>${esc(x.sub)}</small><div class="g-two"><div><small>Coins</small><b ${E('b')}>${esc(x.b)}</b></div><div><small>Gems</small><b ${E('c')}>${esc(x.c)}</b></div></div><small class="g-l">Worlds</small><div class="g-imgs"><img src="${esc(src(x.img||'bg:sunset',s))}" alt="" ${img(0,'screens.'+i+'.img')}><img src="${esc(src(x.img2||'bg:aurora',s))}" alt="" ${img(0,'screens.'+i+'.img2')}></div><div class="g-tab">${['house','list','gamepad-2','bookmark','user'].map((ic,j)=>`<i class="${j===2?'on':''}">${icon(ic,14)}</i>`).join('')}</div>`; },
  level:(x,i,s)=>{ const E = k => ed('screens.'+i+'.'+k); const ch = (x.e||'Easy, 3 players, Co-op').split(',');
    return `<div class="g-me"><i class="f-av">${icon('user',13)}</i><span><b ${E('a')}>${esc(x.a)}</b></span><i class="g-coin">${icon('coins',13)}</i></div><div class="l-scene"><img src="${esc(src(x.img||'bg:sunset',s))}" alt="" ${img(0,'screens.'+i+'.img')}><i class="l-moon"></i></div><h4 class="g-h" ${E('title')}>${esc(x.title)}</h4><small class="g-l" ${E('sub')}>${esc(x.sub)}</small><div class="l-ch">${ch.map(c=>`<span>${esc(c.trim())}</span>`).join('')}</div><div class="l-pg"><i></i></div><span class="l-play" ${E('b')}>${esc(x.b)}</span><div class="g-tab">${['house','list','gamepad-2','bookmark','user'].map((ic,j)=>`<i class="${j===2?'on':''}">${icon(ic,14)}</i>`).join('')}</div>`; },
  wallet:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); const ac = (x.b||'Withdraw, Top up, Exchange').split(','), rows = (x.c||'Season pass -26.81, Skin pack -100.00, Prize payout +250.00').split(',');
    return `<div class="m-top"><h4 ${E('title')}>${esc(x.title)}</h4><i>${icon('bell',14)}</i></div><div class="m-card"><span class="m-strip"></span><small>Total balance</small><b ${E('a')}>${esc(x.a)}</b><em ${E('sub')}>${esc(x.sub)}</em><div class="m-acts">${ac.map((a,j)=>`<span><i>${icon(['arrow-up','arrow-down','arrow-left-right'][j],13)}</i>${esc(a.trim())}</span>`).join('')}</div></div><div class="m-rh"><b>Recent</b><small>View all</small></div>${rows.map(r=>{ const m = r.trim().match(/^(.*?)\s+([+-][\d.,]+)$/)||['',r,'']; return `<div class="m-row"><i>${esc(m[1].trim().slice(0,1))}</i><span><b>${esc(m[1])}</b><small>Today</small></span><em class="${m[2].startsWith('+')?'up':''}">${esc(m[2])}</em></div>`; }).join('')}<div class="m-tab">${['house','chart-column','plus','wallet','settings'].map((ic,j)=>`<i class="${j===2?'plus':j===0?'on':''}">${icon(ic,j===2?16:14)}</i>`).join('')}</div>`; },
  keypad:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); const ppl = (x.a||'Add, Sam, Ria, Jo, Vi').split(','), ch = (x.b||'$50, $100, $500, $1000').split(',');
    return `<div class="m-top c"><i>${icon('chevron-left',14)}</i><h4 ${E('sub')}>${esc(x.sub)}</h4><i>${icon('ellipsis-vertical',14)}</i></div><div class="k-ppl">${ppl.map((p,j)=>`<span><i class="${j?'':'add'}">${j?esc(p.trim().slice(0,1)):icon('plus',13)}</i>${esc(p.trim())}</span>`).join('')}</div><div class="k-amt"><small>•••• 3425</small><b ${E('title')}>${esc(x.title)}</b><small>Enter amount</small></div><div class="k-ch">${ch.map(c=>`<span>${esc(c.trim())}</span>`).join('')}</div><div class="kp-grid">${['1','2','3','4','5','6','7','8','9','.','0','⌫'].map(k=>`<span>${k}</span>`).join('')}</div><span class="k-send" ${E('c')}>${esc(x.c)}</span>`; },
  lock:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); return `<div class="lo-dark"><small ${E('sub')}>${esc(x.sub)}</small><b ${E('title')}>${esc(x.title)}</b></div><div class="lo-light"><b ${E('a')}>${esc(x.a)}</b><small ${E('b')}>${esc(x.b)}</small><hr><em ${E('c')}>${esc(x.c)}</em><p>Play hard, play fair, and enjoy every minute.</p></div><div class="lo-w"><div class="lo-cal"><b>WED<br>09</b><span>${Array.from({length:14},(_,j)=>`<i class="${j===8?'on':''}">${j+7}</i>`).join('')}</span></div><i class="lo-ring"><b ${E('d')}>${esc(x.d)}</b></i><i class="lo-ring o">${icon('trophy',14)}</i></div><div class="sc-grow"></div><div class="lo-btm"><i>${icon('flashlight',15)}</i><i>${icon('camera',15)}</i></div>`; },
  pad:(x,i)=>{ const E = k => ed('screens.'+i+'.'+k); return `<div class="p-head"><small ${E('sub')}>${esc(x.sub)}</small><b ${E('title')}>${esc(x.title)}</b><div class="p-row"><small ${E('a')}>${esc(x.a)}</small><i>${icon('headphones',13)}</i><i>${icon('gamepad-2',13)}</i></div><span class="p-ruler"><i></i></span><span class="p-lvl"><i></i><i></i></span></div><div class="p-grid"><div class="p-k w2"><span class="p-grille"></span></div><div class="p-k"><span class="p-knob"></span></div><div class="p-k"><span class="p-sq"></span></div><div class="p-k"><span class="p-btn r"></span></div><div class="p-k"><span class="p-btn">${icon('play',12)}</span></div><div class="p-k"><span class="p-btn">${icon('square',11)}</span></div><div class="p-k"><span class="p-btn">${icon('bell',12)}</span></div><div class="p-k w2 tall"><span class="p-joy"></span></div><div class="p-k w2 tall"><span class="p-joy o"></span></div><div class="p-k"><span class="p-btn">${icon('flashlight',12)}</span></div><div class="p-k w2"><span class="p-btn">${icon('mic',12)}</span></div><div class="p-k"><span class="p-btn">${icon('camera',12)}</span></div></div>`; },
};

const SECTIONS = {
  nav:{name:'Navigation bar', group:'Basics', desc:'Floating pill with logo, links and a button',
    props:{logo:'YOUR BRAND', links:[{label:'About',href:'#about'},{label:'Features',href:'#features'},{label:'Pricing',href:'#pricing'},{label:'FAQ',href:'#faq'}], cta:'Get started', ctaHref:'#join', search:false, cart:false, mobile:'menu'},
    fields:[T('logo','Logo text'), L('links','Links',[T('label','Label'),T('href','Link')]), T('cta','Button (leave empty to hide)'), T('ctaHref','Button link'), T('search','Show a search box','bool'), T('cart','Show a cart','bool'), T('mobile','On phones, show the links as','select',{opts:['menu','drawer','tabs','hidden','off']})],
    render:(p)=>`<nav class="nv m-${esc(p.mobile||'menu')}"><b class="nv-logo" ${ed('logo')}>${esc(p.logo)}</b><span class="nv-links">${p.links.map((l,i)=>`<a href="${esc(safeHref(l.href))}" ${ed('links.'+i+'.label')}>${esc(l.label)}</a>`).join('')}</span>${p.search?`<label class="nv-search">${icon('search',16)}<input placeholder="Search" aria-label="Search"></label>`:''}${p.cart?`<a class="nv-cart" href="#" aria-label="Cart">${icon('cart',20)}<b data-cart>0</b></a>`:''}${p.cta?`<a class="btn sm" href="${esc(safeHref(p.ctaHref))}" ${ed('cta')}>${esc(p.cta)}</a>`:''}${(p.mobile||'menu')==='tabs'?`<span class="nv-tabs">${p.links.slice(0,5).map((l,i)=>`<a href="${esc(safeHref(l.href))}">${icon(l.icon||['house','star','tag','user','mail'][i],18)}<span>${esc(l.label)}</span></a>`).join('')}</span>`:''}${['menu','drawer'].includes(p.mobile||'menu')?`<button class="nv-burger" data-burger aria-label="Menu">${icon('menu',20)}</button>`:''}<i class="nv-bar" data-progress></i></nav>`},

  heroSplit:{name:'Hero with depth cover', group:'Heroes', desc:'Big two-line title, buttons, and a photo whose word sits behind the subject',
    props:{eyebrow:'Your tagline · Short and clear', line1:'Your headline.', line2:'Your promise.', lede:'Write one or two sentences about what you offer, who it is for and why it matters. Keep it short: visitors decide in seconds.', cta1:'Get started', cta1Href:'#join', cta2:'Learn more', cta2Href:'#about', bg:a('topoCard'), plate:a('heroSky'), word:'Brand', cut:a('heroNear'), chip:'Your status · Add a detail', mini:a('scrLive')},
    fields:[T('eyebrow','Eyebrow'),T('line1','Title line 1'),T('line2','Title line 2 (accent)'),T('lede','Intro','area'),T('cta1','Button 1'),T('cta1Href','Button 1 link'),T('cta2','Button 2'),T('cta2Href','Button 2 link'),T('plate','Cover photo','img'),T('word','Word behind subject'),T('cut','Subject cut-out (PNG/WebP with transparency)','img'),T('chip','Status chip'),T('mini','Small phone screen','img'),T('bg','Background','img')],
    render:(p,s)=>`<div class="hs-bg" style="background-image:url('${esc(src(p.bg,s))}')" ${img(0,'bg')}></div><div class="wrap hs">
      <div class="hs-copy">${p.eyebrow?`<p class="eyebrow" data-a="rise" ${ed('eyebrow')}>${esc(p.eyebrow)}</p>`:''}
      <h1 class="display"><span data-a="rise" ${ed('line1')}>${esc(p.line1)}</span><span class="acc" data-a="rise" style="--d:.1s" ${ed('line2')}>${esc(p.line2)}</span></h1>
      <p class="lede" data-a="rise" style="--d:.2s" ${ed('lede')}>${esc(p.lede)}</p>
      <p class="ctas" data-a="rise" style="--d:.3s"><a class="btn" href="${esc(safeHref(p.cta1Href))}"><span ${ed('cta1')}>${esc(p.cta1)}</span>${icon('arrow',18)}</a>${p.cta2?`<a class="btn ghost" href="${esc(safeHref(p.cta2Href))}" ${ed('cta2')}>${esc(p.cta2)}</a>`:''}</p></div>
      <figure class="cover" data-a="zoom" style="--d:.15s"><img src="${esc(src(p.plate,s))}" alt="" ${img(0,'plate')}>${p.word?`<span class="cover-word" data-par=".08" ${ed('word')}>${esc(p.word)}</span>`:''}${p.cut?`<img class="cut" src="${esc(src(p.cut,s))}" alt="" ${img(0,'cut')}>`:''}<span class="shade"></span>${p.chip?`<figcaption class="chip"><i class="pulse"></i><span ${ed('chip')}>${esc(p.chip)}</span></figcaption>`:''}
      ${p.mini?`<span class="mini" data-par="-.06"><img src="${esc(src(p.mini,s))}" alt="" ${img(0,'mini')}></span>`:''}</figure></div>`},

  heroLayers:{name:'Layered parallax hero', group:'Heroes', desc:'Five photo layers drift at different speeds; the title hides behind the subject',
    props:{eyebrow:'Your tagline here', title:'Your title', sub:'One line that sums up your offer.', layers:[{img:a('heroSky'),speed:.02},{img:a('heroGlow'),speed:.04},{img:a('heroFar'),speed:.07},{img:a('heroNear'),speed:.1,front:true},{img:a('heroFore'),speed:.14,front:true}]},
    fields:[T('eyebrow','Eyebrow'),T('title','Title (sits behind front layers)'),T('sub','Subtitle'),L('layers','Layers, back to front',[T('img','Image','img'),T('speed','Parallax speed','num',{step:.02,min:0,max:.3}),T('front','In front of title','bool')])],
    render:(p,s)=>{const back=p.layers.filter(l=>!l.front),front=p.layers.filter(l=>l.front);const lay=(l)=>`<img class="hl-l" src="${esc(src(l.img,s))}" alt="" data-par="${+l.speed||0}">`;
      return `<div class="hl">${back.map(lay).join('')}<div class="hl-t" data-par=".04"><p class="eyebrow" ${ed('eyebrow')}>${esc(p.eyebrow)}</p><h1 class="display xl" ${ed('title')}>${esc(p.title)}</h1></div>${front.map(lay).join('')}<p class="hl-sub" ${ed('sub')}>${esc(p.sub)}</p></div>`}},

  depthStage:{name:'Depth scroll scenes', group:'Scroll scenes', desc:'Pinned full-screen scenes; each big title slips behind the subject as you scroll',
    props:{slides:[{title:'Your idea',img:a('s1'),cut:a('s1c'),label:'Get started',href:'#join',fy:50},{title:'Feature one',img:a('s2'),cut:a('s2c'),label:'Get started',href:'#join',fy:59},{title:'Feature two',img:a('s3'),cut:a('s3c'),label:'Get started',href:'#join',fy:20},{title:'Feature three',img:a('s4'),cut:a('s4c'),label:'Get started',href:'#join',fy:72},{title:'Your promise',img:a('s5'),cut:a('s5c'),label:'Get started',href:'#join',fy:30}]},
    fields:[L('slides','Scenes',[T('title','Title'),T('img','Photo','img'),T('cut','Cut-out (optional)','img'),T('label','Button'),T('href','Button link'),T('fy','Photo focus, % from top','num',{min:0,max:100,step:1})])],
    render:(p,s,ctx)=>{const cur=Math.min((ctx.slide||0),p.slides.length-1);return `<div class="ds" style="--n:${p.slides.length}"><div class="ds-pin">${p.slides.map((sl,i)=>`<div class="ds-s${i===cur?' on':''}" style="--fy:${+sl.fy||50}%"><img class="ds-p" src="${esc(src(sl.img,s))}" alt="" ${img(0,'slides.'+i+'.img')}><h2 class="ds-t" ${ed('slides.'+i+'.title')}>${esc(sl.title)}</h2>${sl.cut?`<img class="ds-c" src="${esc(src(sl.cut,s))}" alt="">`:''}<span class="ds-scrim"></span><a class="btn light" href="${esc(safeHref(sl.href))}" ${ed('slides.'+i+'.label')}>${esc(sl.label)}</a></div>`).join('')}
      <div class="ds-dots">${p.slides.map((_,i)=>`<i data-ds-dot="${i}" class="${i===cur?'on':''}"></i>`).join('')}</div></div></div>`}},

  phoneTour:{name:'3D phone tour', group:'Scroll scenes', desc:'A phone turns in 3D and swaps screens while the steps scroll past',
    props:{bg:a('topoMono'), kicker:'Product tour', steps:[{title:'Step one',text:'Describe the first thing people do with your product.',screen:a('scrLogin')},{title:'Step two',text:'Show the main screen and say what makes it useful.',screen:a('scrMap')},{title:'Step three',text:'Explain a feature people will love, in one sentence.',screen:a('scrRoll')},{title:'Step four',text:'Finish with the result: what your customer gets.',screen:a('scrProfile')}], cta:'Get started today', ctaHref:'#join', end:'Ready to start?'},
    fields:[T('kicker','Kicker'),L('steps','Steps',[T('title','Title'),T('text','Text','area'),T('screen','Phone screen (tall)','img')]),T('end','Closing title'),T('cta','Button'),T('ctaHref','Button link'),T('bg','Background','img')],
    render:(p,s,ctx)=>{const cur=Math.min(ctx.slide||0,p.steps.length);return `<div class="pt" style="--n:${p.steps.length+1}"><div class="pt-pin" style="background-image:url('${esc(src(p.bg,s))}')" ${img(0,'bg')}>
      <div class="pt-copy"><p class="kicker" ${ed('kicker')}>${esc(p.kicker)}</p>${p.steps.map((st,i)=>`<div class="pt-step${i===cur?' on':''}"><h3 ${ed('steps.'+i+'.title')}>${esc(st.title)}</h3><p ${ed('steps.'+i+'.text')}>${esc(st.text)}</p></div>`).join('')}
      <div class="pt-step pt-end${cur===p.steps.length?' on':''}"><h2 class="h2" ${ed('end')}>${esc(p.end)}</h2><a class="btn" href="${esc(safeHref(p.ctaHref))}"><span ${ed('cta')}>${esc(p.cta)}</span>${icon('arrow',18)}</a></div></div>
      <div class="pt-stage"><div class="phone pt-phone">${p.steps.map((st,i)=>`<img class="${i===Math.min(cur,p.steps.length-1)?'on':''}" src="${esc(src(st.screen,s))}" alt="" ${img(0,'steps.'+i+'.screen')}>`).join('')}</div></div>
      <div class="pt-count"><b>01</b> / ${String(p.steps.length).padStart(2,'0')}<i><u></u></i></div></div></div>`}},

  tiles:{name:'Feature tiles', group:'Content', desc:'Kicker, heading and icon cards that pop in',
    props:{kicker:'Features', title:'Everything you offer', tiles:[{icon:'star',title:'Feature one',text:'Describe a benefit in one short sentence.'},{icon:'bolt',title:'Feature two',text:'Say what problem it solves for your customer.'},{icon:'lock',title:'Feature three',text:'Add a detail that builds trust.'},{icon:'heart',title:'Feature four',text:'Mention something people love about you.'},{icon:'users',title:'Feature five',text:'Who it is for, in a few words.'},{icon:'check',title:'Feature six',text:'One more reason to choose you.'}]},
    fields:[T('kicker','Kicker'),T('title','Heading'),L('tiles','Tiles',[T('icon','Icon','select',{opts:Object.keys(ICONS)}),T('title','Title'),T('text','Text','area')])],
    render:p=>`<div class="wrap pad"><p class="kicker" ${ed('kicker')}>${esc(p.kicker)}</p><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2><div class="grid3">${p.tiles.map((t,i)=>`<article class="card" data-a="pop" style="--d:${(i%3)*.08}s"><span class="ico">${icon(t.icon)}</span><h3 ${ed('tiles.'+i+'.title')}>${esc(t.title)}</h3><p ${ed('tiles.'+i+'.text')}>${esc(t.text)}</p></article>`).join('')}</div></div>`},

  photoTiles:{name:'Photo tiles', group:'Content', desc:'Tall photo cards with captions, a bento grid',
    props:{kicker:'Highlights', title:'Show your best work', tiles:[{img:a('group'),title:'Your first highlight',text:'A short caption for this photo.'},{img:a('forest'),title:'Your second highlight',text:'A short caption for this photo.'},{img:a('rider'),title:'Your third highlight',text:'A short caption for this photo.'}]},
    fields:[T('kicker','Kicker'),T('title','Heading'),L('tiles','Tiles',[T('img','Photo','img'),T('title','Title'),T('text','Caption')])],
    render:(p,s)=>`<div class="wrap pad"><p class="kicker" ${ed('kicker')}>${esc(p.kicker)}</p><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2><div class="grid3">${p.tiles.map((t,i)=>`<figure class="ptile" data-a="rise" style="--d:${i*.08}s"><img src="${esc(src(t.img,s))}" alt="" ${img(0,'tiles.'+i+'.img')}><figcaption><b ${ed('tiles.'+i+'.title')}>${esc(t.title)}</b><span ${ed('tiles.'+i+'.text')}>${esc(t.text)}</span></figcaption></figure>`).join('')}</div></div>`},

  carousel:{name:'Carousel', group:'Content', desc:'Swipeable gallery with arrows, snaps one card at a time',
    props:{title:'Gallery', items:[{img:a('rideCard'),cap:'Your caption here'},{img:a('phones'),cap:'Your caption here'},{img:a('topoCard'),cap:'Your caption here'},{img:a('s3'),cap:'Your caption here'},{img:a('s1'),cap:'Your caption here'}]},
    fields:[T('title','Heading'),L('items','Slides',[T('img','Image','img'),T('cap','Caption')])],
    render:(p,s)=>`<div class="wrap pad"><div class="car-head"><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2><span><button class="car-b" data-car="-1" aria-label="Previous">${icon('arrow',18)}</button><button class="car-b" data-car="1" aria-label="Next">${icon('arrow',18)}</button></span></div><div class="car" tabindex="0">${p.items.map((t,i)=>`<figure class="car-i"><img src="${esc(src(t.img,s))}" alt="" ${img(0,'items.'+i+'.img')}><figcaption ${ed('items.'+i+'.cap')}>${esc(t.cap)}</figcaption></figure>`).join('')}</div></div>`},

  product:{name:'Product view', group:'Content', desc:'Big product image with thumbnails, price, options and a buy button',
    props:{title:'Your product name', price:'$29', note:'Your price', text:'Describe your product: what it is, what is included and why it is worth it.', options:'Option one, Option two', cta:'Buy now', ctaHref:'#join', images:[{img:a('phones')},{img:a('scrMap3d')},{img:a('scrLive')}]},
    fields:[T('title','Name'),T('price','Price'),T('note','Small note'),T('text','Description','area'),T('options','Options, comma separated'),T('cta','Button'),T('ctaHref','Button link'),L('images','Images',[T('img','Image','img')])],
    render:(p,s)=>`<div class="wrap pad pv"><div class="pv-media"><div class="pv-main">${p.images.map((m,i)=>`<img class="${i?'':'on'}" src="${esc(src(m.img,s))}" alt="" ${img(0,'images.'+i+'.img')}>`).join('')}</div><div class="pv-th">${p.images.map((m,i)=>`<button data-pv="${i}" class="${i?'':'on'}"><img src="${esc(src(m.img,s))}" alt=""></button>`).join('')}</div></div>
      <div class="pv-info"><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2><p class="pv-price"><b ${ed('price')}>${esc(p.price)}</b> <small ${ed('note')}>${esc(p.note)}</small></p><p ${ed('text')}>${esc(p.text)}</p><div class="pv-opts">${String(p.options||'').split(',').filter(x=>x.trim()).map((o,i)=>`<button class="${i?'':'on'}">${esc(o.trim())}</button>`).join('')}</div><a class="btn" href="${esc(safeHref(p.ctaHref))}" ${ed('cta')}>${esc(p.cta)}</a></div></div>`},

  stats:{name:'Stats row', group:'Content', desc:'Big numbers that count up when they scroll in',
    props:{items:[{num:'100',unit:'%',text:'your first key number'},{num:'24',unit:'h',text:'your second key number'},{num:'5',unit:'stars',text:'your third key number'},{num:'10',unit:'k',text:'your fourth key number'}]},
    fields:[L('items','Numbers',[T('num','Number'),T('unit','Unit'),T('text','Text')])],
    render:p=>`<div class="wrap pad stats">${p.items.map((t,i)=>`<div class="stat" data-a="rise" style="--d:${i*.08}s"><b data-count="${esc(t.num)}" ${ed('items.'+i+'.num')}>${esc(t.num)}</b><small ${ed('items.'+i+'.unit')}>${esc(t.unit)}</small><p ${ed('items.'+i+'.text')}>${esc(t.text)}</p></div>`).join('')}</div>`},

  splitCards:{name:'Heading with cards', group:'Content', desc:'Heading and intro on the left, stacked detail cards and notes on the right',
    props:{kicker:'Why us', title:'Your big reason', lede:"Explain in one or two sentences why people choose you over anyone else.", cards:[{icon:'bell',title:'Reason one',text:'Add a short explanation for this point.'},{icon:'lock',title:'Reason two',text:'Add a short explanation for this point.'},{icon:'heart',title:'Reason three',text:'Add a short explanation for this point.'}], note:'Add a small note here, or leave it empty.'},
    fields:[T('kicker','Kicker'),T('title','Heading'),T('lede','Intro','area'),L('cards','Cards',[T('icon','Icon','select',{opts:Object.keys(ICONS)}),T('title','Title'),T('text','Text','area')]),T('note','Note','area')],
    render:p=>`<div class="wrap pad sc"><div class="sc-l"><p class="kicker" ${ed('kicker')}>${esc(p.kicker)}</p><h2 class="h2 big" ${ed('title')}>${esc(p.title)}</h2><p class="lede" ${ed('lede')}>${esc(p.lede)}</p></div><div class="sc-r">${p.cards.map((c,i)=>`<article class="card row" data-a="rise" style="--d:${i*.08}s"><span class="ico">${icon(c.icon)}</span><div><h3 ${ed('cards.'+i+'.title')}>${esc(c.title)}</h3><p ${ed('cards.'+i+'.text')}>${esc(c.text)}</p></div></article>`).join('')}<p class="note" ${ed('note')}>${esc(p.note)}</p></div></div>`},

  quotes:{name:'Quotes', group:'Content', desc:'Three quote cards (fill in real quotes with permission)',
    props:{kicker:'Reviews', title:'What people say', items:[{q:'Add a real customer quote here, with their permission.',who:'Customer name',where:'Company or city'},{q:'Add a real customer quote here, with their permission.',who:'Customer name',where:'Company or city'},{q:'Add a real customer quote here, with their permission.',who:'Customer name',where:'Company or city'}]},
    fields:[T('kicker','Kicker'),T('title','Heading'),L('items','Quotes',[T('q','Quote','area'),T('who','Name'),T('where','Club or city')])],
    render:p=>`<div class="wrap pad"><p class="kicker" ${ed('kicker')}>${esc(p.kicker)}</p><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2><div class="grid3">${p.items.map((t,i)=>`<blockquote class="card" data-a="rise" style="--d:${i*.08}s"><p ${ed('items.'+i+'.q')}>“${esc(t.q)}”</p><footer><i class="av"></i><span><b ${ed('items.'+i+'.who')}>${esc(t.who)}</b><small ${ed('items.'+i+'.where')}>${esc(t.where)}</small></span></footer></blockquote>`).join('')}</div></div>`},

  join:{name:'Sign-up form', group:'Conversion', desc:'Heading, short text and an email form (front end only)',
    props:{title:'Join the list', text:'Tell visitors what they get when they sign up, and how often you will email them.', placeholder:'you@example.com', button:'Sign up', fine:'This form is a front-end demo: nothing is sent.', img:a('phones')},
    fields:[T('title','Heading'),T('text','Text','area'),T('placeholder','Field hint'),T('button','Button'),T('fine','Small print'),T('img','Image','img')],
    render:(p,s)=>`<div class="wrap pad join"><div><h2 class="h2 big" ${ed('title')}>${esc(p.title)}</h2><p class="lede" ${ed('text')}>${esc(p.text)}</p><form class="jf" data-form><input type="email" required placeholder="${esc(p.placeholder)}" aria-label="Email"><button class="btn" type="submit" ${ed('button')}>${esc(p.button)}</button></form><p class="fine" ${ed('fine')}>${esc(p.fine)}</p></div><img class="join-img" data-a="zoom" src="${esc(src(p.img,s))}" alt="" ${img(0,'img')}></div>`},

  faq:{name:'FAQ', group:'Conversion', desc:'Questions that open and close',
    props:{title:'Questions', items:[{q:'Your first common question?',a:'Your answer, in one or two clear sentences.'},{q:'Your second common question?',a:'Your answer, in one or two clear sentences.'},{q:'Your third common question?',a:'Your answer, in one or two clear sentences.'}]},
    fields:[T('title','Heading'),L('items','Questions',[T('q','Question'),T('a','Answer','area')])],
    render:p=>`<div class="wrap pad faq"><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2><div>${p.items.map((t,i)=>`<details${i?'':' open'}><summary><span ${ed('items.'+i+'.q')}>${esc(t.q)}</span><i>+</i></summary><p ${ed('items.'+i+'.a')}>${esc(t.a)}</p></details>`).join('')}</div></div>`},

  finalCta:{name:'Closing banner', group:'Conversion', desc:'Full-bleed photo with a giant title and one button',
    props:{img:a('s3'), title:'Ready to start?', cta:'Get started', ctaHref:'#join'},
    fields:[T('title','Title'),T('cta','Button'),T('ctaHref','Button link'),T('img','Photo','img')],
    render:(p,s)=>`<div class="wrap pad"><div class="fc"><img src="${esc(src(p.img,s))}" alt="" data-par=".06" ${img(0,'img')}><span class="shade"></span><h2 class="display xl" data-a="rise" ${ed('title')}>${esc(p.title)}</h2><a class="btn" href="${esc(safeHref(p.ctaHref))}" ${ed('cta')}>${esc(p.cta)}</a></div></div>`},

  footer:{name:'Footer', group:'Basics', desc:'Logo, link columns and small print',
    props:{logo:'YOUR BRAND', cols:[{title:'Product',links:'Features, Pricing, FAQ'},{title:'Company',links:'About, Contact, Careers'},{title:'Legal',links:'Privacy, Terms'}], fine:'© Your Brand. Add your address and contact details here.'},
    fields:[T('logo','Logo text'),L('cols','Columns',[T('title','Title'),T('links','Links, comma separated')]),T('fine','Small print')],
    render:p=>`<div class="wrap pad ft"><b class="nv-logo" ${ed('logo')}>${esc(p.logo)}</b>${p.cols.map((c,i)=>`<div><h4 ${ed('cols.'+i+'.title')}>${esc(c.title)}</h4>${String(c.links||'').split(',').filter(x=>x.trim()).map(x=>`<a href="#">${esc(x.trim())}</a>`).join('')}</div>`).join('')}<p class="fine" ${ed('fine')}>${esc(p.fine)}</p></div>`},

  announce:{name:'Announcement bar', group:'Shop', desc:'Thin strip across the top for shipping or a sale',
    props:{text:'Your announcement: free shipping, a sale or news', link:'Shop now', href:'#shop'},
    fields:[T('text','Message'),T('link','Link text'),T('href','Link')],
    render:p=>`<p class="ann"><span ${ed('text')}>${esc(p.text)}</span> <a href="${esc(safeHref(p.href))}" ${ed('link')}>${esc(p.link)}</a></p>`},

  perks:{name:'Perks row', group:'Shop', desc:'Short reassurances with icons: shipping, returns, secure checkout',
    props:{items:[{icon:'route',title:'Your first perk'},{icon:'check',title:'Your second perk'},{icon:'lock',title:'Your third perk'},{icon:'heart',title:'Your fourth perk'}]},
    fields:[L('items','Perks',[T('icon','Icon','select',{opts:Object.keys(ICONS)}),T('title','Text')])],
    render:p=>`<div class="wrap perks">${p.items.map((t,i)=>`<p data-a="rise" style="--d:${i*.06}s"><span class="ico">${icon(t.icon,20)}</span><b ${ed('items.'+i+'.title')}>${esc(t.title)}</b></p>`).join('')}</div>`},

  productGrid:{name:'Product grid', group:'Shop', desc:'Filter chips and product cards with price, badge and add to cart',
    props:{kicker:'Shop', title:'Best sellers', chips:'All, Category one, Category two, Gift cards', note:'Add your own products and prices.', products:[{img:a('topoCard'),name:'Product name',price:'$34',was:'',badge:'New'},{img:a('rideCard'),name:'Product name',price:'$42',was:'',badge:''},{img:a('s3'),name:'Product name',price:'$89',was:'$110',badge:'Sale'},{img:a('s1'),name:'Product name',price:'$42',was:'',badge:''},{img:a('forest'),name:'Product name',price:'$34',was:'',badge:''},{img:a('s4'),name:'Product name',price:'$89',was:'',badge:''},{img:a('group'),name:'Product name',price:'$42',was:'',badge:'Popular'},{img:a('phones'),name:'Gift card',price:'$25',was:'',badge:''}]},
    fields:[T('kicker','Kicker'),T('title','Heading'),T('chips','Filter chips, comma separated'),T('note','Small note'),L('products','Products',[T('img','Photo','img'),T('name','Name'),T('price','Price'),T('was','Old price (optional)'),T('badge','Badge (optional)')])],
    render:(p,s)=>`<div class="wrap pad"><div class="pg-head"><div><p class="kicker" ${ed('kicker')}>${esc(p.kicker)}</p><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2></div><div class="chips">${String(p.chips||'').split(',').filter(x=>x.trim()).map((c,i)=>`<button class="${i?'':'on'}">${esc(c.trim())}</button>`).join('')}</div></div>
      <div class="pg">${p.products.map((t,i)=>`<article class="prod" data-a="rise" style="--d:${(i%4)*.06}s"><div class="prod-img"><img src="${esc(src(t.img,s))}" alt="" ${img(0,'products.'+i+'.img')}>${t.badge?`<span class="badge" ${ed('products.'+i+'.badge')}>${esc(t.badge)}</span>`:''}</div><h3 ${ed('products.'+i+'.name')}>${esc(t.name)}</h3><p class="price"><b ${ed('products.'+i+'.price')}>${esc(t.price)}</b>${t.was?` <s>${esc(t.was)}</s>`:''}</p><button class="btn sm ghost" data-add>Add to cart</button></article>`).join('')}</div><p class="fine" ${ed('note')}>${esc(p.note)}</p></div>`},

  videoFeature:{name:'Featured video', group:'Video', desc:'Big video player card with title, details and a watch button',
    props:{kicker:'Latest video', poster:a('s1'), dur:'10:00', title:'Your video title', meta:'Episode 1 · Add details', text:'Describe what happens in this video and why people should watch it.', cta:'Watch now', href:'https://www.youtube.com/'},
    fields:[T('kicker','Kicker'),T('poster','Video cover image','img'),T('dur','Length'),T('title','Title'),T('meta','Details line'),T('text','Description','area'),T('cta','Button'),T('href','Video link')],
    render:(p,s)=>`<div class="wrap pad vf"><a class="player" href="${esc(safeHref(p.href))}" data-a="zoom"><img src="${esc(src(p.poster,s))}" alt="" ${img(0,'poster')}><span class="play">${icon('play',34)}</span><span class="dur" ${ed('dur')}>${esc(p.dur)}</span></a>
      <div><p class="kicker" ${ed('kicker')}>${esc(p.kicker)}</p><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2><p class="meta" ${ed('meta')}>${esc(p.meta)}</p><p class="lede" ${ed('text')}>${esc(p.text)}</p><p class="ctas"><a class="btn" href="${esc(safeHref(p.href))}">${icon('play',16)}<span ${ed('cta')}>${esc(p.cta)}</span></a></p></div></div>`},

  videoGrid:{name:'Video grid', group:'Video', desc:'Rows of 16:9 thumbnails with length, title and views',
    props:{kicker:'Videos', title:'Latest uploads', items:[{img:a('s3'),title:'Your video title',meta:'2 days ago',dur:'12:08'},{img:a('s4'),title:'Your video title',meta:'1 week ago',dur:'15:31'},{img:a('s5'),title:'Your video title',meta:'2 weeks ago',dur:'21:47'},{img:a('forest'),title:'Your video title',meta:'3 weeks ago',dur:'09:56'},{img:a('group'),title:'Your video title',meta:'1 month ago',dur:'07:12'},{img:a('rideCard'),title:'Your video title',meta:'1 month ago',dur:'11:20'},{img:a('topoCard'),title:'Your video title',meta:'2 months ago',dur:'14:03'},{img:a('s2'),title:'Your video title',meta:'2 months ago',dur:'06:45'}]},
    fields:[T('kicker','Kicker'),T('title','Heading'),L('items','Videos',[T('img','Thumbnail','img'),T('title','Title'),T('meta','Details line'),T('dur','Length'),T('href','Video link')])],
    render:(p,s)=>`<div class="wrap pad"><p class="kicker" ${ed('kicker')}>${esc(p.kicker)}</p><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2><div class="vg">${p.items.map((t,i)=>`<a class="vcard" href="${esc(safeHref(t.href||'#'))}" data-a="rise" style="--d:${(i%4)*.06}s"><span class="thumb"><img src="${esc(src(t.img,s))}" alt="" ${img(0,'items.'+i+'.img')}><span class="dur" ${ed('items.'+i+'.dur')}>${esc(t.dur)}</span></span><b ${ed('items.'+i+'.title')}>${esc(t.title)}</b><small ${ed('items.'+i+'.meta')}>${esc(t.meta)}</small></a>`).join('')}</div></div>`},

  shorts:{name:'Shorts row', group:'Video', desc:'Tall 9:16 clips in a swipeable row',
    props:{title:'Shorts', items:[{img:a('s2'),title:'Your short title',views:'10K views'},{img:a('rider'),title:'Your short title',views:'10K views'},{img:a('s5'),title:'Your short title',views:'10K views'},{img:a('s4'),title:'Your short title',views:'10K views'},{img:a('heroPhoto'),title:'Your short title',views:'10K views'},{img:a('scrMap'),title:'Your short title',views:'10K views'}]},
    fields:[T('title','Heading'),L('items','Clips',[T('img','Image (tall)','img'),T('title','Title'),T('views','Views line')])],
    render:(p,s)=>`<div class="wrap pad"><div class="car-head"><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2><span><button class="car-b" data-car="-1" aria-label="Previous">${icon('arrow',18)}</button><button class="car-b" data-car="1" aria-label="Next">${icon('arrow',18)}</button></span></div><div class="car shorts">${p.items.map((t,i)=>`<figure class="short"><img src="${esc(src(t.img,s))}" alt="" ${img(0,'items.'+i+'.img')}><figcaption><b ${ed('items.'+i+'.title')}>${esc(t.title)}</b><small ${ed('items.'+i+'.views')}>${esc(t.views)}</small></figcaption></figure>`).join('')}</div></div>`},

  channelHeader:{name:'Channel header', group:'Video', desc:'Wide banner, round avatar, name, subscriber line, subscribe button and tabs',
    props:{banner:a('s1'), avatar:a('rider'), name:'Your Channel', handle:'@yourchannel', stats:'Your channel · 0 videos', text:'Say what your channel is about and when new videos come out.', cta:'Subscribe', href:'https://www.youtube.com/', tabs:'Home, Videos, Shorts, Playlists, About'},
    fields:[T('banner','Banner image','img'),T('avatar','Avatar','img'),T('name','Channel name'),T('handle','Handle'),T('stats','Stats line'),T('text','Short description','area'),T('cta','Button'),T('href','Button link'),T('tabs','Tabs, comma separated')],
    render:(p,s)=>`<div class="wrap ch"><div class="ch-ban"><img src="${esc(src(p.banner,s))}" alt="" ${img(0,'banner')}></div><div class="ch-row"><img class="ch-av" src="${esc(src(p.avatar,s))}" alt="" ${img(0,'avatar')}><div class="ch-info"><h1 class="h2" ${ed('name')}>${esc(p.name)}</h1><p class="meta"><b ${ed('handle')}>${esc(p.handle)}</b> · <span ${ed('stats')}>${esc(p.stats)}</span></p><p class="ch-txt" ${ed('text')}>${esc(p.text)}</p></div><a class="btn" href="${esc(safeHref(p.href))}" ${ed('cta')}>${esc(p.cta)}</a></div><nav class="tabs">${String(p.tabs||'').split(',').filter(x=>x.trim()).map((t,i)=>`<a href="#" class="${i?'':'on'}">${esc(t.trim())}</a>`).join('')}</nav></div>`},

  profile:{name:'Profile and links', group:'Social', desc:'Link-in-bio: avatar, bio, follower stats and a stack of link buttons',
    props:{bg:a('s3'), avatar:a('rider'), name:'Your Name', handle:'@yourhandle', bio:'Write a short bio: who you are and what you share.', stats:[{num:'0',label:'posts'},{num:'0',label:'followers'},{num:'0',label:'following'}], follow:'Follow', links:[{label:'Your first link',href:'#'},{label:'Your second link',href:'#'},{label:'Your third link',href:'#'},{label:'Contact me',href:'#'}]},
    fields:[T('bg','Background','img'),T('avatar','Avatar','img'),T('name','Name'),T('handle','Handle'),T('bio','Bio','area'),L('stats','Stats',[T('num','Number'),T('label','Label')]),T('follow','Follow button'),L('links','Link buttons',[T('label','Label'),T('href','Link')])],
    render:(p,s)=>`<div class="pf" style="--pfbg:url('${esc(src(p.bg,s))}')" ${img(0,'bg')}><div class="pf-in"><img class="pf-av" src="${esc(src(p.avatar,s))}" alt="" ${img(0,'avatar')}><h1 class="h2" ${ed('name')}>${esc(p.name)}</h1><p class="meta" ${ed('handle')}>${esc(p.handle)}</p><p class="pf-bio" ${ed('bio')}>${esc(p.bio)}</p>
      <div class="pf-stats">${p.stats.map((t,i)=>`<p><b ${ed('stats.'+i+'.num')}>${esc(t.num)}</b><small ${ed('stats.'+i+'.label')}>${esc(t.label)}</small></p>`).join('')}</div><button class="btn pf-follow" data-follow ${ed('follow')}>${esc(p.follow)}</button>
      <div class="pf-links">${p.links.map((l,i)=>`<a href="${esc(safeHref(l.href))}" data-a="rise" style="--d:${i*.06}s" ${ed('links.'+i+'.label')}>${esc(l.label)}</a>`).join('')}</div></div></div>`},

  postGrid:{name:'Photo feed', group:'Social', desc:'Square photo grid with like counts on hover',
    props:{title:'Latest posts', items:[{img:a('s1'),likes:'0'},{img:a('s3'),likes:'0'},{img:a('forest'),likes:'0'},{img:a('s5'),likes:'0'},{img:a('group'),likes:'0'},{img:a('topoCard'),likes:'0'},{img:a('s2'),likes:'0'},{img:a('rider'),likes:'0'},{img:a('s4'),likes:'0'}]},
    fields:[T('title','Heading'),L('items','Posts',[T('img','Photo','img'),T('likes','Likes')])],
    render:(p,s)=>`<div class="wrap pad"><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2><div class="feed">${p.items.map((t,i)=>`<figure data-a="zoom" style="--d:${(i%3)*.05}s"><img src="${esc(src(t.img,s))}" alt="" ${img(0,'items.'+i+'.img')}><figcaption>${icon('heart',18)}<span ${ed('items.'+i+'.likes')}>${esc(t.likes)}</span></figcaption></figure>`).join('')}</div></div>`},

  episodes:{name:'Episode list', group:'Video', desc:'Blog or vlog entries: picture, date, title, summary',
    props:{kicker:'Episodes', title:'Your series', items:[{img:a('s3'),date:'Episode 3',title:'Your episode title',text:'A one-line summary of this episode.'},{img:a('s4'),date:'Episode 2',title:'Your episode title',text:'A one-line summary of this episode.'},{img:a('s5'),date:'Episode 1',title:'Your episode title',text:'A one-line summary of this episode.'}]},
    fields:[T('kicker','Kicker'),T('title','Heading'),L('items','Entries',[T('img','Picture','img'),T('date','Date or number'),T('title','Title'),T('text','Summary','area')])],
    render:(p,s)=>`<div class="wrap pad"><p class="kicker" ${ed('kicker')}>${esc(p.kicker)}</p><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2><div class="eps">${p.items.map((t,i)=>`<article class="ep" data-a="rise" style="--d:${i*.06}s"><img src="${esc(src(t.img,s))}" alt="" ${img(0,'items.'+i+'.img')}><div><small class="kicker" ${ed('items.'+i+'.date')}>${esc(t.date)}</small><h3 ${ed('items.'+i+'.title')}>${esc(t.title)}</h3><p ${ed('items.'+i+'.text')}>${esc(t.text)}</p></div></article>`).join('')}</div></div>`},

  statement:{name:'Statement hero', group:'Heroes', desc:'Big title, buttons, a stats pill and a framed picture. Split, three-column or pixel look',
    props:{layout:'split', fx:'notch', small:'Your small label', kicker:'Your line above the title', title:'Your big\ntitle here', title2:'Your second\nstatement', text:'Say what you do and who it is for in one or two sentences. Replace this with your own words.', cta1:'Get started', cta1Href:'#join', cta2:'Book a demo', cta2Href:'#contact', img:a('s3'), stats:[{num:'98%',label:'Your first stat'},{num:'120+',label:'Your second stat'},{num:'24/7',label:'Your third stat'}], plabel:'Our partners', partners:'Partner one, Partner two, Partner three'},
    fields:[T('layout','Layout','select',{opts:['split','trio','pixel']}),T('fx','Picture style','select',{opts:['notch','scan','pixel','plain']}),T('small','Small label'),T('kicker','Line above the title'),T('title','Title','area'),T('title2','Second title (three-column layout)','area'),T('text','Text','area'),T('cta1','Button 1'),T('cta1Href','Button 1 link'),T('cta2','Button 2'),T('cta2Href','Button 2 link'),T('img','Picture','img'),L('stats','Stats pill (remove all to hide)',[T('num','Number'),T('label','Label')]),T('plabel','Partner strip label'),T('partners','Partner names, separated by commas')],
    render:(p,s)=>{
      const fig = `<figure class="st-fig fx-${esc(p.fx)}" data-a="zoom" style="--d:.1s"><img src="${esc(src(p.img,s))}" alt="" ${img(0,'img')}></figure>`;
      const btns = (p.cta1||p.cta2) ? `<p class="st-ctas">${p.cta1?`<a class="btn" href="${esc(safeHref(p.cta1Href))}"><span ${ed('cta1')}>${esc(p.cta1)}</span>${icon('arrow-up-right',16)}</a>`:''}${p.cta2?`<a class="btn ghost" href="${esc(safeHref(p.cta2Href))}" ${ed('cta2')}>${esc(p.cta2)}</a>`:''}</p>` : '';
      const stats = (p.stats||[]).length ? `<div class="st-stats" data-a="rise" style="--d:.3s">${p.stats.map((x,i)=>`<div><b ${ed('stats.'+i+'.num')}>${esc(x.num)}</b><span ${ed('stats.'+i+'.label')}>${esc(x.label)}</span></div>`).join('')}</div>` : '';
      const copy = `<div class="st-copy">${p.small?`<p class="st-small" ${ed('small')}>${esc(p.small)}</p>`:''}${p.kicker?`<p class="st-kick" data-a="rise" ${ed('kicker')}>${esc(p.kicker)}</p>`:''}<h1 class="st-title" data-a="rise" style="--d:.05s" ${ed('title')}>${esc(p.title)}</h1>${p.text?`<p class="lede" data-a="rise" style="--d:.15s" ${ed('text')}>${esc(p.text)}</p>`:''}${btns}${p.layout!=='trio'?stats:''}</div>`;
      if(p.layout==='trio') return `<div class="st trio">${copy}${fig}<div class="st-side"><h2 class="st-title" data-a="rise" ${ed('title2')}>${esc(p.title2)}</h2>${stats}${p.partners?`<div class="st-partners"><span ${ed('plabel')}>${esc(p.plabel)}</span><div>${p.partners.split(',').map(x=>`<b>${esc(x.trim())}</b>`).join('')}</div></div>`:''}</div></div>`;
      return `<div class="wrap st${p.layout==='pixel'?' pixel':''}">${copy}${fig}</div>`; }},

  bento:{name:'Bento grid', group:'Content', desc:'Cards of mixed sizes with built-in charts, chats, avatars, progress, calendars and app icons',
    props:{cols:'3', kicker:'Explore what is included', title:'Your benefits', title2:'are waiting', items:[
      {size:'tall',look:'accent',visual:'none',title:'Your first benefit',text:'Say why it matters in one short line.',num:'',img:'',href:''},
      {size:'small',look:'card',visual:'avatars',title:'Your second benefit',text:'',num:'Name',img:'',href:''},
      {size:'tall',look:'card',visual:'bars',title:'Your third benefit',text:'One short line about it.',num:'Growth',img:'',href:''},
      {size:'small',look:'card',visual:'notify',title:'Your fourth benefit',text:'',num:'Latest update',img:'',href:''},
      {size:'tall',look:'card',visual:'line',title:'Your fifth benefit',text:'One short line about it.',num:'45',img:'',href:''},
      {size:'small',look:'card',visual:'chat',title:'Your sixth benefit',text:'',num:'Hi there! How can I help you?',img:'',href:''},
      {size:'tall',look:'card',visual:'apps',title:'Your seventh benefit',text:'Works with the tools you already use.',num:'',img:'',href:''}]},
    fields:[T('cols','Columns on desktop','select',{opts:['3','4']}),T('kicker','Small line above'),T('title','Heading'),T('title2','Heading, second part (softer colour)'),L('items','Cards',[T('size','Size','select',{opts:['small','tall','wide','big']}),T('look','Look','select',{opts:['card','accent','dark','image']}),T('visual','Picture inside','select',{opts:['none','bars','line','wave','chart','avatars','notify','chat','apps','progress','days','roadmap','number','orb','globe','dial']}),T('title','Title'),T('text','Text','area'),T('num','Number or label inside the picture'),T('img','Photo (for the image look)','img'),T('href','Link (adds an arrow)')])],
    render:(p,s)=>`<div class="wrap pad"><div class="bn-head">${p.kicker?`<p class="bn-kick" ${ed('kicker')}>${esc(p.kicker)}</p>`:''}<h2 class="h2"><span ${ed('title')}>${esc(p.title)}</span> <span class="soft" ${ed('title2')}>${esc(p.title2)}</span></h2></div><div class="bn c${esc(p.cols||'3')}">${p.items.map((x,i)=>`<article class="bn-c sz-${esc(x.size||'small')} lk-${esc(x.look||'card')}" data-a="pop" style="--d:${(i%3)*.07}s">${x.look==='image'&&x.img?`<img class="bn-img" src="${esc(src(x.img,s))}" alt="" ${img(0,'items.'+i+'.img')}>`:''}${x.visual&&x.visual!=='none'?`<div class="bn-vis">${BVIS(x.visual,x,i)}</div>`:''}<div class="bn-txt"><h3 ${ed('items.'+i+'.title')}>${esc(x.title)}</h3>${x.text?`<p ${ed('items.'+i+'.text')}>${esc(x.text)}</p>`:''}</div>${x.href?`<a class="bn-go" href="${esc(safeHref(x.href))}" aria-label="Open">${icon('arrow-up-right',20)}</a>`:''}</article>`).join('')}</div></div>`},

  appShow:{name:'App showcase', group:'Showcase', desc:'Your app on one or two phone screens: sales, chat, voice, weather, smart home and more',
    props:{side:'left', kicker:'Your app', title:'Your app headline', text:'Say what your app does and why people love it. Replace this with your own words.', cta1:'Download the app', cta1Href:'#', cta2:'See features', cta2Href:'#features', screens:[{kind:'sales',title:'Sales analysis',sub:'$44,357 more than last month',a:'Purchase orders',b:'Gross profit',c:'$177,349.50',d:'Net profit',e:'$331,224.74'}]},
    fields:[T('side','Phones on the','select',{opts:['right','left']}),T('phoneView','On phones, show','select',{opts:['side by side','app screen']}),T('kicker','Kicker'),T('title','Heading'),T('text','Text','area'),T('cta1','Button 1'),T('cta1Href','Button 1 link'),T('cta2','Button 2'),T('cta2Href','Button 2 link'),L('screens','Phone screens',[T('kind','Screen','select',{opts:['sales','chat','answer','voice','weather','home','rooms','tasks','clock','picker','quests','recap','workout','timer','shop','product','drop','item','quest','level','wallet','keypad','lock','pad']}),T('title','Title'),T('sub','Subtitle'),T('a','Text 1'),T('b','Text 2'),T('c','Text 3'),T('d','Text 4'),T('e','Text 5'),T('img','Picture','img'),T('img2','Picture 2','img')])],
    render:(p,s)=>`<div class="wrap pad as${p.side==='left'?' rev':''}${p.phoneView==='app screen'?' mv-app':''}"><div class="as-copy">${p.kicker?`<p class="kicker" ${ed('kicker')}>${esc(p.kicker)}</p>`:''}<h2 class="h2 big" data-a="rise" ${ed('title')}>${esc(p.title)}</h2><p class="lede" data-a="rise" style="--d:.1s" ${ed('text')}>${esc(p.text)}</p><p class="st-ctas" data-a="rise" style="--d:.2s">${p.cta1?`<a class="btn" href="${esc(safeHref(p.cta1Href))}" ${ed('cta1')}>${esc(p.cta1)}</a>`:''}${p.cta2?`<a class="btn ghost" href="${esc(safeHref(p.cta2Href))}" ${ed('cta2')}>${esc(p.cta2)}</a>`:''}</p></div><div class="as-phones n${p.screens.length}">${p.screens.map((x,i)=>`<div class="ph" data-a="rise" style="--d:${.1+i*.12}s"><div class="ph-scr k-${esc(x.kind)}">${(SCREENS[x.kind]||SCREENS.sales)(x,i,s)}</div></div>`).join('')}</div></div>`},

  kit:{name:'Component showcase', group:'Showcase', desc:'A design-system board: buttons, inputs, toggles, tabs, chips, calendar, progress, toast, table and card',
    props:{kicker:'Design system', title:'Your component kit', text:'Every piece of your interface in one place, in your theme colours.', primary:'Primary', secondary:'Secondary', input:'Your name', search:'Search', toast:'Saved. Your changes are live.', cardTitle:'Content block title', cardText:'A short description of what this card is about.', month:'June'},
    fields:[T('kicker','Kicker'),T('title','Heading'),T('text','Text','area'),T('primary','Primary button'),T('secondary','Secondary button'),T('input','Input placeholder'),T('search','Search placeholder'),T('toast','Notification text'),T('cardTitle','Card title'),T('cardText','Card text','area'),T('month','Calendar month')],
    render:p=>`<div class="wrap pad"><p class="kicker" ${ed('kicker')}>${esc(p.kicker)}</p><h2 class="h2" ${ed('title')}>${esc(p.title)}</h2><p class="lede" style="margin:-10px 0 34px" ${ed('text')}>${esc(p.text)}</p><div class="kit">
      <div class="kt"><h4>Buttons</h4><span class="k-b pri" ${ed('primary')}>${esc(p.primary)}</span><span class="k-b sec" ${ed('secondary')}>${esc(p.secondary)}</span><span class="k-b dis">Disabled</span></div>
      <div class="kt"><h4>Inputs</h4><span class="k-in" ${ed('input')}>${esc(p.input)}</span><span class="k-in">••••••••${icon('eye',16)}</span><span class="k-in"><span ${ed('search')}>${esc(p.search)}</span>${icon('search',16)}</span></div>
      <div class="kt"><h4>Toggles and tabs</h4><span class="k-tg on"><i></i>On</span><span class="k-tg"><i></i>Off</span><span class="k-tabs"><b>Active</b><span>Inactive</span><span class="dim">Disabled</span></span></div>
      <div class="kt"><h4>Chips</h4><span class="k-chips"><b>Filter ✕</b><span>Action ✕</span><span class="dim">Action</span></span><h4 style="margin-top:16px">Progress</h4><span class="k-prog"><i></i></span></div>
      <div class="kt"><h4>Date picker</h4><div class="k-cal"><b ${ed('month')}>${esc(p.month)}</b><div>${['S','M','T','W','T','F','S'].map(d=>`<small>${d}</small>`).join('')}${Array.from({length:28},(_,k)=>`<i class="${k===13?'on':k===10?'ring':''}">${k+1}</i>`).join('')}</div></div></div>
      <div class="kt"><h4>Notification</h4><div class="k-toast">${icon('circle-check',18)}<span ${ed('toast')}>${esc(p.toast)}</span><i>✕</i></div><h4 style="margin-top:16px">Badges</h4><span class="k-badges">${['x','circle-alert','check','info','bell'].map(n=>`<i>${icon(n,14)}</i>`).join('')}</span><h4 style="margin-top:16px">Pages</h4><span class="k-pg"><i>‹</i><b>1</b><i>2</i><i>3</i><i>…</i><i>›</i></span></div>
      <div class="kt"><h4>Card</h4><div class="k-card"><small>Title</small><b ${ed('cardTitle')}>${esc(p.cardTitle)}</b><p ${ed('cardText')}>${esc(p.cardText)}</p></div></div>
      <div class="kt wide"><h4>Table</h4><table class="k-tab"><tr><th>Name</th><th>Date</th><th>Amount</th><th>Action</th></tr><tr><td>Row one</td><td>2026</td><td>$39.00</td><td class="acc">Edit</td></tr><tr><td>Row two</td><td>2026</td><td>$84.00</td><td class="acc">Edit</td></tr></table></div>
    </div></div>`},

  divider:{name:'Transition divider', group:'Basics', desc:'A wave, slant, curve or zigzag that blends one section colour into the next',
    props:{shape:'wave', from:'bg', to:'surface', height:90, flip:false},
    fields:[T('shape','Shape','select',{opts:['wave','slant','curve','zigzag','peaks','fade']}),T('from','Colour above','select',{opts:['bg','surface','tile','accent','text']}),T('to','Colour below','select',{opts:['bg','surface','tile','accent','text']}),T('height','Height (px at desktop)','num',{min:20,max:300,step:5}),T('flip','Flip sideways','bool')],
    render:p=>{const P={wave:'M0,60 C200,120 400,0 600,60 C800,120 1000,0 1200,60 L1200,120 L0,120Z',slant:'M0,120 L1200,0 L1200,120Z',curve:'M0,0 Q600,160 1200,0 L1200,120 L0,120Z',zigzag:'M0,60 L100,20 L200,60 L300,20 L400,60 L500,20 L600,60 L700,20 L800,60 L900,20 L1000,60 L1100,20 L1200,60 L1200,120 L0,120Z',peaks:'M0,120 L150,40 L260,90 L420,10 L560,80 L700,30 L860,95 L1000,20 L1200,90 L1200,120Z'};
      const h=+p.height||90; if(p.shape==='fade') return `<div class="dv" style="--h:${h};background:linear-gradient(var(--${esc(p.from)}),var(--${esc(p.to)}))"></div>`;
      return `<div class="dv" style="--h:${h};background:var(--${esc(p.from)})"><svg viewBox="0 0 1200 120" preserveAspectRatio="none" style="${p.flip?'transform:scaleX(-1)':''}"><path d="${P[p.shape]||P.wave}" fill="var(--${esc(p.to)})"/></svg></div>`;}},
  blank:{name:'Blank canvas', group:'Basics', desc:'Empty section: drop any elements on it and place them freely',
    props:{height:560, bg:'', color:'surface'},
    fields:[T('height','Height (px at desktop)','num',{min:120,max:2000,step:10}),T('color','Background colour','select',{opts:['bg','surface','tile','accent']}),T('bg','Background image (optional)','img')],
    render:(p,s)=>`<div class="blank" style="--h:${+p.height||560};background-color:var(--${esc(p.color||'surface')});${p.bg?`background-image:url('${esc(src(p.bg,s))}')`:''}" ${img(0,'bg')}></div>`},
};

/* ---------- Free elements (positioned on a 1200-wide grid inside any section) ---------- */
const ELEMENTS = {
  heading:{name:'Heading', w:560, props:{text:'Add a heading', fs:72, color:'text', align:'left', font:'display'}},
  text:{name:'Paragraph', w:420, props:{text:'Add a little bit of body text. Double-click to edit.', fs:18, color:'muted', align:'left', font:'body'}},
  button:{name:'Button', w:220, props:{text:'Get started', href:'#', fs:16, style:'solid'}},
  badge:{name:'Status chip', w:260, props:{text:'Your status · Add a detail', fs:14}},
  image:{name:'Image', w:420, h:300, props:{src:a('rideCard'), radius:18, fit:'cover'}},
  phone:{name:'Phone mockup', w:240, h:500, props:{src:a('scrMap')}},
  depth:{name:'Depth photo', w:360, h:560, props:{plate:a('heroSky'), cut:a('heroNear'), word:'Brand'}},
  shape:{name:'Shape', w:200, h:200, props:{shape:'rect', fill:'accent', radius:24, opacity:1}},
  icon:{name:'Icon', w:64, h:64, props:{icon:'star', color:'accent'}},
  divider:{name:'Line', w:400, h:4, props:{fill:'line'}},
  title:{name:'Title', w:760, props:{text:'Big title', fs:120, style:'outline', align:'left'}},
  carousel:{name:'Carousel', w:520, h:340, props:{items:[{src:a('s1')},{src:a('s3')},{src:a('s5')}], radius:18, interval:3}},
  video:{name:'Video', w:560, h:315, props:{src:a('s1'), url:'https://www.youtube.com/watch?v=', caption:'Watch the trailer', radius:18}},
  parallax:{name:'Parallax image', w:520, h:360, props:{src:a('s3'), radius:18, speed:.15}},
};
const colorVal = c => !c ? 'inherit' : (THEMES.night[c] !== undefined ? `var(--${c})` : c);

function renderElement(el, site){
  const p = el.props, st = [`--x:${el.x}`,`--y:${el.y}`,`--w:${el.w}`, el.h?`--h:${el.h}`:'', `z-index:${el.z||1}`, p.opacity!=null&&p.opacity!==1?`opacity:${p.opacity}`:'', p.fs?`--fs:${p.fs}`:''].filter(Boolean).join(';');
  const an = el.anim && el.anim.type && el.anim.type!=='none' ? (el.anim.type==='parallax' ? ` data-par="${+el.anim.speed||.1}"` : ` data-a="${el.anim.type}" style="--d:${+el.anim.delay||0}s"`) : '';
  let inner = '';
  switch(el.kind){
    case 'heading': inner = `<h2 class="e-h" style="color:${colorVal(p.color)};text-align:${p.align};font-family:var(--f${p.font==='body'?'b':'d'})" data-ef>${esc(p.text)}</h2>`; break;
    case 'text': inner = `<p class="e-p" style="color:${colorVal(p.color)};text-align:${p.align};font-family:var(--f${p.font==='display'?'d':'b'})" data-ef>${esc(p.text)}</p>`; break;
    case 'button': inner = `<a class="btn${p.style==='ghost'?' ghost':''}" href="${esc(safeHref(p.href))}" data-ef>${esc(p.text)}</a>`; break;
    case 'badge': inner = `<span class="chip st"><i class="pulse"></i><span data-ef>${esc(p.text)}</span></span>`; break;
    case 'image': inner = `<img class="e-img" src="${esc(src(p.src,site))}" alt="" style="border-radius:${+p.radius||0}px;object-fit:${p.fit==='contain'?'contain':'cover'}">`; break;
    case 'phone': inner = `<div class="phone e-phone"><img class="on" src="${esc(src(p.src,site))}" alt=""></div>`; break;
    case 'depth': inner = `<div class="cover e-depth"><img src="${esc(src(p.plate,site))}" alt=""><span class="cover-word" data-ef>${esc(p.word)}</span><img class="cut" src="${esc(src(p.cut,site))}" alt=""></div>`; break;
    case 'shape': inner = `<i class="e-shape" style="background:${colorVal(p.fill)};border-radius:${p.shape==='circle'?'50%':(+p.radius||0)+'px'}"></i>`; break;
    case 'icon': inner = `<span class="e-icon" style="color:${colorVal(p.color)}">${icon(p.icon,'100%')}</span>`; break;
    case 'title': inner = `<h2 class="e-title t-${esc(p.style)}" style="text-align:${p.align}" data-ef>${esc(p.text)}</h2>`; break;
    case 'carousel': inner = `<div class="e-car" data-int="${+p.interval||3}" style="border-radius:${+p.radius||0}px">${(p.items||[]).map((it,i)=>`<img class="${i?'':'on'}" src="${esc(src(it.src,site))}" alt="">`).join('')}<span class="e-dots">${(p.items||[]).map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</span><button class="e-nav prev" aria-label="Previous">‹</button><button class="e-nav next" aria-label="Next">›</button></div>`; break;
    case 'video': inner = `<div class="e-video" data-url="${esc(p.url)}" style="border-radius:${+p.radius||0}px"><img src="${esc(src(p.src,site))}" alt=""><span class="play">${icon('play',30)}</span>${p.caption?`<span class="e-vcap" data-ef>${esc(p.caption)}</span>`:''}</div>`; break;
    case 'parallax': inner = `<div class="e-par" style="border-radius:${+p.radius||0}px"><img src="${esc(src(p.src,site))}" alt="" data-par="${p.speed==null?.15:+p.speed}"></div>`; break;
    case 'divider': inner = `<i class="e-shape" style="background:${colorVal(p.fill)}"></i>`; break;
  }
  return `<div class="el el-${el.kind}" data-eid="${el.id}" style="${st}"><div class="el-in"${an}>${inner}</div></div>`;
}

/* parts: any piece inside a section can be resized, scaled, moved or hidden; desktop in sec.parts, phone in sec.partsM */
const partSel = (sid, path) => `.sec[data-sid="${sid}"]` + String(path).split('/').map((k, i) => i ? `>:nth-child(${+k})` : `>:nth-child(${+k} of :not(.secbg,style,.els))`).join('');
function partRule(o, editor){
  let r = '';
  if(o.ib) r += 'display:inline-block;';
  if(o.w != null) r += `width:${+o.w}px!important;max-width:none!important;flex:none!important;`;
  if(o.h != null) r += `height:${+o.h}px!important;min-height:0!important;`;
  if(o.z != null && +o.z !== 1) r += `zoom:${+o.z};`;
  if(o.dx || o.dy) r += `translate:${+o.dx || 0}px ${+o.dy || 0}px;position:relative;z-index:2;`;
  if(o.hide) r += editor ? 'opacity:.25!important;outline:1px dashed currentColor;' : 'display:none!important;';
  return r;
}
function partsCSS(sec, editor){
  let c = '', m = '';
  for(const [p, o] of Object.entries(sec.parts || {})){ const r = partRule(o, editor); if(r) c += `${partSel(sec.id, p)}{${r}}`; if(o.w != null) m += `${partSel(sec.id, p)}{max-width:100%!important}`; }
  for(const [p, o] of Object.entries(sec.partsM || {})){ const r = partRule(o, editor); if(r) m += `${partSel(sec.id, p)}{${r}}`; }
  if(m) c += `@container (max-width:700px){${m}}`;
  return c ? `<style>${c}</style>` : '';
}
function renderSection(sec, site, ctx={}){
  const def = SECTIONS[sec.type]; if(!def) return '';
  const els = (sec.elements||[]).slice().sort((x,y)=>x.y-y.y);
  const anim = sec.anim && sec.anim!=='none' ? ` data-sa="${sec.anim}"` : '';
  const bg = sec.bgImg ? `<div class="secbg"><img src="${esc(src(sec.bgImg,site))}" alt="" data-par="${+(sec.bgPar==null?.2:sec.bgPar)}"><i style="opacity:${+(sec.bgDim==null?.4:sec.bgDim)}"></i></div>` : '';
  return `<section class="sec s-${sec.type}${bg?' hasbg':''}" id="${esc(sec.anchor||sec.id)}" data-sid="${sec.id}"${anim}>${bg}${def.render(sec.props, site, ctx)}${els.length?`<div class="els">${els.map(e=>renderElement(e,site)).join('')}</div>`:''}${partsCSS(sec, ctx.editor)}</section>`;
}
function renderPage(site, page, ctx={}){
  return page.sections.map(s => renderSection(s, site, Object.assign({}, ctx, {slide:(ctx.slides||{})[s.id]}))).join('');
}
function fontLinks(site){
  const f = FONTS[site.theme.font]; return f && f.g ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${f.g}&display=swap">` : '';
}

/* ---------- Site CSS (used in the editor frame, the preview and the export) ---------- */
const SITE_CSS = `
@font-face{font-family:'DSEG7';src:url(fonts/dseg7.woff2) format('woff2');font-display:swap}
@font-face{font-family:'DSEG14';src:url(fonts/dseg14.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Anton';src:url(fonts/anton.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Inter';src:url(fonts/inter-400.woff2) format('woff2');font-weight:400;font-display:swap}
@font-face{font-family:'Inter';src:url(fonts/inter-700.woff2) format('woff2');font-weight:700;font-display:swap}
.site{container-type:inline-size;background:var(--bg);color:var(--text);font:400 17px/1.55 var(--fb);--vh:760px;overflow:clip;-webkit-font-smoothing:antialiased}
.site *{box-sizing:border-box;min-width:0}
.site img{display:block;max-width:100%}
.site a{color:inherit}
.sec{position:relative;container-type:inline-size}
.wrap{width:min(1180px,100%);margin:0 auto;padding-inline:clamp(16px,3cqw,40px)}
.pad{padding-block:clamp(48px,8cqw,112px)}
.display{font-family:var(--fd);text-transform:var(--up);font-weight:var(--fdw,400);line-height:.95;letter-spacing:-.01em;font-size:clamp(44px,7.4cqw,104px);margin:0}
.display span{display:block}.display .acc{color:var(--accent)}
.display.xl{font-size:clamp(56px,13cqw,190px)}
.h2{font-family:var(--fd);text-transform:var(--up);font-weight:var(--fdw,400);font-size:clamp(34px,4.6cqw,62px);line-height:1;margin:0 0 clamp(20px,3cqw,40px)}
.h2.big{font-size:clamp(44px,6.4cqw,84px)}
.kicker{color:var(--accent);font-weight:700;font-size:13px;letter-spacing:.08em;text-transform:uppercase;margin:0 0 12px}
.eyebrow{display:inline-flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:99px;padding:5px 12px;font-size:13px;color:var(--muted);margin:0 0 22px}
.eyebrow::before{content:'';width:7px;height:7px;border-radius:50%;background:var(--accent)}
.lede{color:var(--muted);font-size:clamp(16px,1.5cqw,19px);max-width:36em;margin:20px 0 0}
.fine{color:var(--muted);font-size:13px}
.btn{display:inline-flex;gap:8px;align-items:center;justify-content:center;background:var(--accent);color:var(--accentText)!important;font:700 15px/1 var(--fb);padding:15px 22px;border-radius:99px;text-decoration:none;border:0;cursor:pointer;white-space:nowrap;transition:transform .2s}
.btn:hover{transform:translateY(-2px)}
.btn.ghost{background:transparent;color:var(--text)!important;box-shadow:inset 0 0 0 1px var(--line)}
.btn.light{background:#fff;color:#111!important}
.btn.sm{padding:11px 16px;font-size:13px}
.ctas{display:flex;flex-wrap:wrap;gap:12px;margin:30px 0 0}
.chip{display:inline-flex;gap:8px;align-items:center;background:rgba(10,10,10,.72);color:#fff;backdrop-filter:blur(8px);border-radius:99px;padding:8px 14px;font-size:13px;font-weight:700}
.pulse{width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 0 var(--accent);animation:pulse 1.8s infinite}
@keyframes pulse{70%{box-shadow:0 0 0 8px transparent}}
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:24px;margin:0}
.card,.pv-main,.prod-img,.ptile{box-shadow:var(--cardSh,none)}
.btn:not(.ghost):not(.light){box-shadow:var(--btnSh,none)}
.card h3{font-size:18px;margin:14px 0 6px}.card p{color:var(--muted);margin:0;font-size:15px}
.card.row{display:flex;gap:16px}.card.row h3{margin-top:2px}
.ico{display:inline-grid;place-items:center;width:42px;height:42px;border-radius:12px;background:color-mix(in srgb,var(--accent) 16%,transparent);color:var(--accent);flex:none}
.grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
/* nav */
.s-nav{position:sticky;top:0;z-index:50;padding:14px clamp(12px,3cqw,32px)}
.nv{position:relative;display:flex;align-items:center;gap:20px;background:color-mix(in srgb,var(--bg) 78%,transparent);backdrop-filter:blur(14px);border:1px solid var(--line);border-radius:99px;padding:8px 8px 8px 22px;max-width:1180px;margin:0 auto}
.nv-logo{font:700 15px var(--fb);letter-spacing:.14em;text-transform:uppercase}
.nv-links{display:flex;gap:22px;margin-left:auto;font-size:14px;color:var(--muted)}.nv-links a{text-decoration:none}
.nv-bar{position:absolute;left:22px;bottom:-1px;height:2px;width:0;background:var(--accent);border-radius:2px}
/* hero split */
.s-heroSplit{overflow:hidden}
.hs-bg{position:absolute;inset:0;background-size:cover;background-position:center;opacity:.35;mask-image:linear-gradient(#000 40%,transparent)}
.hs{position:relative;display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(24px,4cqw,60px);align-items:center;padding-block:clamp(40px,7cqw,100px)}
.cover{position:relative;aspect-ratio:3/4;border-radius:calc(var(--r)*1.6);overflow:hidden;margin:0;background:#222;box-shadow:0 40px 80px -30px rgba(0,0,0,.6)}
.cover>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;max-width:none}
.cover-word{position:absolute;left:0;right:0;top:12%;text-align:center;font:var(--fdw,400) clamp(44px,9cqw,120px)/1 'Anton',var(--fd);text-transform:uppercase;color:#fff;z-index:1}
.cover .cut{z-index:2}.cover .shade{position:absolute;inset:0;z-index:3;background:linear-gradient(transparent 60%,rgba(0,0,0,.55))}
.cover .chip{position:absolute;right:16px;bottom:16px;z-index:4}
.mini{position:absolute;left:-6%;bottom:12%;z-index:5;width:58%;border-radius:18px;padding:6px;background:#0b0b0b;transform:rotate(-8deg);box-shadow:0 20px 40px rgba(0,0,0,.5)}
.mini img{border-radius:12px}
/* layered hero */
.hl{position:relative;height:clamp(560px,62cqw,880px);overflow:hidden;background:#111}
.hl-l{position:absolute;inset:-14% 0 auto;width:100%;height:128%;object-fit:cover;max-width:none}
.hl-t{position:absolute;inset:14% 0 auto;text-align:center;color:#fff}
.hl-t .eyebrow{color:#ddd;border-color:rgba(255,255,255,.3)}
.hl-sub{position:absolute;left:0;right:0;bottom:7%;text-align:center;color:#fff;font-weight:700;font-size:clamp(16px,1.6cqw,22px);z-index:9;margin:0}
/* depth stage */
.ds{position:relative}
.ds-pin{position:relative;height:clamp(560px,56cqw,760px);overflow:hidden;background:#111}
.ds-s{position:absolute;inset:0;opacity:0;transition:opacity .4s}.ds-s.on{opacity:1}
.ds-s>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% var(--fy);max-width:none}
.ds-t{position:absolute;left:4%;right:4%;top:22%;z-index:1;text-align:center;margin:0;color:#fff;font:italic 400 clamp(56px,14cqw,220px)/.9 'Anton',var(--fd);text-transform:uppercase;transform-origin:50% 60%}
.ds-c{z-index:2}.ds-scrim{position:absolute;inset:0;z-index:3;background:linear-gradient(transparent 55%,rgba(0,0,0,.6));pointer-events:none}
.ds-s .btn{position:absolute;left:50%;bottom:8%;transform:translateX(-50%);z-index:4}
.ds-dots{position:absolute;right:20px;top:50%;transform:translateY(-50%);display:grid;gap:8px;z-index:6}
.ds-dots i{width:6px;height:22px;border-radius:4px;background:rgba(255,255,255,.35);cursor:pointer}.ds-dots i.on{background:var(--accent)}
/* phone tour */
.pt-pin{position:relative;height:clamp(600px,58cqw,780px);display:grid;grid-template-columns:1fr 1fr;align-items:center;background-size:cover;background-position:center;background-color:var(--bg);overflow:hidden;padding-inline:clamp(20px,6cqw,90px)}
.pt-pin::before{content:'';position:absolute;inset:0;background:radial-gradient(60% 60% at 70% 50%,color-mix(in srgb,var(--accent) 22%,transparent),transparent 70%)}
.pt-copy{position:relative;display:grid;z-index:2}
.pt-step{grid-area:2/1;align-self:start;background:color-mix(in srgb,var(--bg) 62%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid var(--line);border-radius:var(--r);padding:clamp(18px,2.4cqw,32px);max-width:520px;opacity:0;transform:translateY(20px);transition:opacity .45s,transform .45s;pointer-events:none}
.pt-step.on{opacity:1;transform:none;pointer-events:auto}
.pt-step h3{font:var(--fdw,400) clamp(32px,4.2cqw,58px)/1 var(--fd);text-transform:var(--up);margin:0 0 14px}
.pt-step p{color:var(--muted);font-size:18px;max-width:26em;margin:0}
.pt-end .btn{margin-top:8px}
.pt-stage{position:relative;perspective:1400px;display:grid;place-items:center}
.phone{position:relative;aspect-ratio:600/1300;border-radius:34px;background:#0b0b0b;padding:9px;box-shadow:0 0 0 2px #2d2f33,0 50px 80px -20px rgba(0,0,0,.7)}
.phone img{position:absolute;inset:9px;width:calc(100% - 18px);height:calc(100% - 18px);object-fit:cover;border-radius:26px;opacity:0;transition:opacity .4s;max-width:none}
.phone img.on{opacity:1}
.pt-phone{width:clamp(200px,22cqw,300px);transform:rotateY(-16deg) rotateX(6deg);transform-style:preserve-3d}
.pt-count{position:absolute;left:clamp(20px,6cqw,90px);bottom:28px;font:700 12px var(--fb);letter-spacing:.1em;color:var(--muted);display:flex;gap:10px;align-items:center}
.pt-count b{color:var(--text)}.pt-count i{display:block;width:90px;height:2px;background:var(--line)}.pt-count u{display:block;height:100%;width:0;background:var(--accent)}
/* photo tiles, carousel, product */
.ptile{position:relative;margin:0;border-radius:var(--r);overflow:hidden;aspect-ratio:3/4}
.ptile img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.ptile:hover img{transform:scale(1.04)}
.ptile figcaption{position:absolute;inset:auto 0 0;padding:22px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;display:grid;gap:4px}
.ptile b{font:var(--fdw,400) 26px/1 var(--fd);text-transform:var(--up)}.ptile span{font-size:14px;color:#ddd}
.car-head{display:flex;justify-content:space-between;align-items:end;gap:16px}.car-head span{display:flex;gap:8px;margin-bottom:28px}
.car-b{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--surface);color:var(--text);display:grid;place-items:center;cursor:pointer}.car-b:first-child svg{transform:scaleX(-1)}
.car{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding-bottom:4px}.car::-webkit-scrollbar{display:none}
.car-i{flex:0 0 min(78%,520px);scroll-snap-align:start;margin:0}
.car-i img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:var(--r)}
.car-i figcaption{margin-top:10px;color:var(--muted);font-size:15px}
.pv{display:grid;grid-template-columns:1.15fr .85fr;gap:clamp(24px,4cqw,56px);align-items:center}
.pv-main{position:relative;aspect-ratio:4/3;border-radius:var(--r);overflow:hidden;background:var(--surface)}
.pv-main img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .35s;max-width:none}.pv-main img.on{opacity:1}
.pv-th{display:flex;gap:10px;margin-top:12px}.pv-th button{width:76px;height:60px;padding:0;border-radius:10px;overflow:hidden;border:2px solid transparent;background:var(--surface);cursor:pointer}
.pv-th button.on{border-color:var(--accent)}.pv-th img{width:100%;height:100%;object-fit:cover}
.pv-price b{font:var(--fdw,400) 44px var(--fd)}.pv-price small{color:var(--muted)}
.pv-info p{color:var(--muted)}
.pv-opts{display:flex;gap:8px;margin:18px 0 24px;flex-wrap:wrap}.pv-opts button{border:1px solid var(--line);background:none;color:var(--text);border-radius:99px;padding:10px 16px;font:700 14px var(--fb);cursor:pointer}.pv-opts button.on{background:var(--text);color:var(--bg)}
/* stats, split cards, quotes, join, faq, final, footer */
.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;border-top:1px solid var(--line)}
.stat{padding:28px 20px 0 0;border-right:1px solid var(--line);margin-right:20px}.stat:last-child{border:0}
.stat b{font:var(--fdw,400) clamp(56px,7cqw,96px)/1 var(--fd)}.stat small{color:var(--accent);font-weight:700;text-transform:uppercase;letter-spacing:.08em;margin-left:6px}
.stat p{color:var(--muted);margin:10px 0 0;font-size:15px}
.sc{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5cqw,72px);align-items:start}.sc-r{display:grid;gap:14px}
.note{border-left:3px solid var(--accent);padding:4px 0 4px 14px;color:var(--muted);font-size:14px;margin:6px 0 0}
blockquote.card p{color:var(--text);font-size:17px}
blockquote footer{display:flex;gap:12px;align-items:center;margin-top:22px}blockquote footer span{display:grid}blockquote small{color:var(--muted)}
.av{width:36px;height:36px;border-radius:50%;background:var(--tile)}
.join{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5cqw,72px);align-items:center}
.jf{display:flex;gap:10px;margin-top:26px;flex-wrap:wrap}.jf input{flex:1 1 220px;font:16px var(--fb);padding:14px 18px;border-radius:99px;border:1px solid var(--line);background:var(--surface);color:var(--text)}
.join-img{border-radius:var(--r);width:100%}
.jf-ok{color:var(--accent);font-weight:700;margin-top:14px}
.faq{display:grid;grid-template-columns:.8fr 1.2fr;gap:40px}
.faq details{border-bottom:1px solid var(--line);padding:18px 0}.faq summary{display:flex;justify-content:space-between;gap:16px;cursor:pointer;font-weight:700;list-style:none}
.faq summary::-webkit-details-marker{display:none}.faq summary i{font-style:normal;color:var(--accent);font-size:22px;line-height:1;transition:transform .25s}
.faq details[open] summary i{transform:rotate(45deg)}.faq details p{color:var(--muted);margin:10px 0 0}
.fc{position:relative;border-radius:calc(var(--r)*1.6);overflow:hidden;min-height:clamp(380px,42cqw,560px);display:flex;flex-direction:column;justify-content:end;align-items:start;padding:clamp(24px,4cqw,56px);color:#fff}
.fc>img{position:absolute;inset:-8% 0;width:100%;height:116%;object-fit:cover;max-width:none}.fc .shade{position:absolute;inset:0;background:linear-gradient(transparent 30%,rgba(0,0,0,.7))}
.fc h2,.fc .btn{position:relative}.fc .btn{margin-top:20px}
.ft{display:grid;grid-template-columns:1.4fr repeat(3,1fr);gap:24px;border-top:1px solid var(--line)}
.ft h4{margin:0 0 10px;font-size:14px}.ft a{display:block;color:var(--muted);text-decoration:none;font-size:14px;padding:3px 0}.ft .fine{grid-column:1/-1;margin:20px 0 0}
.blank{min-height:calc(var(--h) / 1200 * 100cqw);background-size:cover;background-position:center}
/* free elements on a 1200 grid that scales with the section */
.els{position:absolute;inset:0;pointer-events:none;z-index:20}
.el{position:absolute;left:calc(var(--x) / 1200 * 100cqw);top:calc(var(--y) / 1200 * 100cqw);width:calc(var(--w) / 1200 * 100cqw);pointer-events:auto}
.el-in{width:100%;height:100%}
.el-image,.el-phone,.el-depth,.el-shape,.el-icon,.el-divider,.el-carousel,.el-video,.el-parallax{height:calc(var(--h) / 1200 * 100cqw)}
.e-h{margin:0;font-weight:var(--fdw,400);font-size:calc(var(--fs) / 1200 * 100cqw);line-height:1;text-transform:var(--up)}
.e-h[style*="--fb"]{font-weight:700;text-transform:none}
.e-p{margin:0;font-size:max(13px,calc(var(--fs) / 1200 * 100cqw))}
.el-button .btn{font-size:max(13px,calc(var(--fs) / 1200 * 100cqw))}
.e-img,.e-shape{display:block;width:100%;height:100%}
.e-phone{width:100%;height:100%;aspect-ratio:auto}
.e-depth{width:100%;height:100%;aspect-ratio:auto}.e-depth .cover-word{font-size:calc(var(--w) / 1200 * 100cqw * .3)}
.e-icon,.e-icon svg{display:block;width:100%;height:100%}
.chip.st{font-size:max(12px,calc(var(--fs) / 1200 * 100cqw))}
/* phones and narrow screens: Canva-style "resize for mobile" stacks free elements in reading order */
@container (max-width:700px){
  .grid3,.stats,.sc,.join,.faq,.pv{grid-template-columns:minmax(0,1fr)}
  .stat{border-right:0;border-bottom:1px solid var(--line);padding-bottom:20px;margin:0}
  .hs{grid-template-columns:minmax(0,1fr)}.cover{max-width:420px;width:100%;justify-self:center}
  .nv-links{display:none}.nv .btn{margin-left:auto}
  .pt-pin{grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr;padding-block:60px 70px;align-items:start}
  .pt-stage{order:-1}.pt-phone{width:min(46cqw,220px)}
  .ft{grid-template-columns:1fr 1fr}.ft>b{grid-column:1/-1}
  .ds-t{top:30%}
  .els{position:static;display:flex;flex-direction:column;gap:14px;padding:24px clamp(16px,5cqw,24px)}
  .s-blank .blank{min-height:0}
  .s-blank{background:var(--surface)}
  .el{position:static;width:auto;max-width:100%;height:auto}
  .el-image,.el-phone,.el-depth,.el-shape,.el-icon{height:auto}
  .e-img{height:auto;aspect-ratio:calc(var(--w) / var(--h))}
  .el-phone{width:min(240px,70%);align-self:center}.e-phone{aspect-ratio:600/1300}
  .el-depth{width:min(360px,100%);align-self:center}.e-depth{aspect-ratio:calc(var(--w) / var(--h))}.e-depth .cover-word{font-size:22cqw}
  .el-shape,.el-divider{display:none}
  .el-icon{width:56px}.e-icon{height:56px}
  .e-h{font-size:clamp(34px,calc(var(--fs) * .16cqw),64px)}
}

/* shop, video, social sections */
.ann{margin:0;background:var(--accent);color:var(--accentText);text-align:center;font-size:13px;font-weight:700;padding:9px 16px}.ann a{color:inherit}
.nv-search{display:flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:99px;padding:6px 12px;color:var(--muted)}.nv-search input{border:0;background:none;color:var(--text);font:14px var(--fb);width:120px;outline:none}
.nv-cart{position:relative;display:grid;place-items:center;width:40px;height:40px;text-decoration:none}.nv-cart b{position:absolute;top:0;right:0;min-width:18px;height:18px;border-radius:9px;background:var(--accent);color:var(--accentText);font-size:11px;display:grid;place-items:center;padding:0 4px}
.perks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding-block:22px;border-bottom:1px solid var(--line)}.perks p{display:flex;gap:10px;align-items:center;margin:0;font-size:14px}.perks .ico{width:36px;height:36px}
.pg-head{display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap}.chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:clamp(20px,3cqw,40px)}
.chips button{border:1px solid var(--line);background:none;color:var(--text);border-radius:99px;padding:8px 14px;font:700 13px var(--fb);cursor:pointer}.chips button.on{background:var(--text);color:var(--bg)}
.pg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(12px,2cqw,24px)}
.prod h3{font-size:15px;margin:12px 0 2px}.prod .price{margin:0 0 10px;font-size:15px}.prod s{color:var(--muted);font-size:13px}.prod .btn{width:100%}
.prod-img{position:relative;aspect-ratio:4/5;border-radius:var(--r);overflow:hidden;background:var(--surface)}.prod-img img{width:100%;height:100%;object-fit:cover;transition:transform .5s}.prod:hover .prod-img img{transform:scale(1.05)}
.badge{position:absolute;left:10px;top:10px;background:var(--accent);color:var(--accentText);font-size:12px;font-weight:700;padding:4px 10px;border-radius:99px}
.btn.added{background:var(--accent);color:var(--accentText)!important;box-shadow:none}
.vf{display:grid;grid-template-columns:1.5fr 1fr;gap:clamp(20px,4cqw,56px);align-items:center}.meta{color:var(--muted);font-size:14px;margin:-12px 0 0}
.player,.thumb{position:relative;display:block;aspect-ratio:16/9;border-radius:var(--r);overflow:hidden;background:#111}.player img,.thumb img{width:100%;height:100%;object-fit:cover;transition:transform .5s}.player:hover img,.vcard:hover img{transform:scale(1.04)}
.play{position:absolute;left:50%;top:50%;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;background:var(--accent);color:var(--accentText);display:grid;place-items:center;box-shadow:0 10px 30px rgba(0,0,0,.4);transition:transform .25s}.player:hover .play{transform:scale(1.08)}
.dur{position:absolute;right:10px;bottom:10px;background:rgba(0,0,0,.8);color:#fff;font-size:12px;font-weight:700;padding:3px 7px;border-radius:5px}
.vg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(14px,2cqw,24px) clamp(12px,1.6cqw,20px)}
.vcard{text-decoration:none;display:grid;gap:4px}.vcard b{margin-top:8px;font-size:15px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.vcard small{color:var(--muted);font-size:13px}
.short{flex:0 0 clamp(150px,19cqw,230px);scroll-snap-align:start;margin:0;position:relative;aspect-ratio:9/16;border-radius:var(--r);overflow:hidden;background:#111}
.short img{width:100%;height:100%;object-fit:cover}.short figcaption{position:absolute;inset:auto 0 0;padding:14px;background:linear-gradient(transparent,rgba(0,0,0,.8));color:#fff;display:grid}.short small{color:#ddd}
.ch{padding-top:clamp(12px,2cqw,24px)}.ch-ban{aspect-ratio:6/1;border-radius:var(--r);overflow:hidden;background:#111}.ch-ban img{width:100%;height:100%;object-fit:cover;object-position:50% 40%}
.ch-row{display:flex;gap:clamp(14px,2.4cqw,28px);align-items:center;padding:clamp(16px,2.4cqw,28px) 0}.ch-av{width:clamp(80px,11cqw,150px);aspect-ratio:1;border-radius:50%;object-fit:cover;flex:none}
.ch-info{flex:1}.ch-info .h2{margin:0 0 18px}.ch-txt{color:var(--muted);margin:8px 0 0;max-width:40em}
.tabs{display:flex;gap:clamp(16px,3cqw,32px);border-bottom:1px solid var(--line);overflow-x:auto}.tabs a{padding:12px 0;color:var(--muted);text-decoration:none;font-weight:700;font-size:14px;white-space:nowrap;border-bottom:2px solid transparent}.tabs a.on{color:var(--text);border-color:var(--text)}
.pf{position:relative;padding:clamp(40px,6cqw,80px) 16px;overflow:hidden}.pf::before{content:'';position:absolute;inset:-40px;background:var(--pfbg) center/cover;filter:blur(30px) brightness(.55);transform:scale(1.1)}
.pf-in{position:relative;max-width:520px;margin:0 auto;text-align:center;color:#fff}.pf-av{width:116px;height:116px;border-radius:50%;object-fit:cover;margin:0 auto 16px;box-shadow:0 0 0 4px rgba(255,255,255,.85)}
.pf .h2{margin:0 0 16px;color:#fff}.pf .meta{color:#ddd}.pf-bio{margin:14px 0 20px;color:#eee}
.pf-stats{display:flex;justify-content:center;gap:28px;margin-bottom:18px}.pf-stats p{margin:0;display:grid}.pf-stats b{font-size:20px}.pf-stats small{color:#ddd}
.pf-follow{min-width:160px}.pf-links{display:grid;gap:10px;margin-top:24px}.pf-links a{display:block;padding:16px;border-radius:var(--r);background:rgba(255,255,255,.14);backdrop-filter:blur(8px);color:#fff;text-decoration:none;font-weight:700;border:1px solid rgba(255,255,255,.25);transition:transform .2s,background .2s}.pf-links a:hover{transform:translateY(-2px);background:rgba(255,255,255,.24)}
.feed{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}.feed figure{position:relative;margin:0;aspect-ratio:1;overflow:hidden}.feed img{width:100%;height:100%;object-fit:cover}
.feed figcaption{position:absolute;inset:0;display:flex;gap:6px;align-items:center;justify-content:center;background:rgba(0,0,0,.45);color:#fff;font-weight:700;opacity:0;transition:opacity .2s}.feed figure:hover figcaption{opacity:1}
.eps{display:grid;gap:clamp(16px,2.4cqw,28px)}.ep{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.4fr);gap:clamp(16px,3cqw,40px);align-items:center}.ep img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:var(--r)}
.ep h3{font:var(--fdw,400) clamp(24px,2.8cqw,38px)/1.05 var(--fd);text-transform:var(--up);margin:6px 0 10px}.ep p{color:var(--muted);margin:0}
@container (max-width:900px){.pg,.vg{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container (max-width:700px){.pg,.vg,.perks{grid-template-columns:repeat(2,minmax(0,1fr))}.vf,.ep{grid-template-columns:minmax(0,1fr)}.nv-search{display:none}.nv-cart{margin-left:auto}.nv-cart+.btn{margin-left:0}.ch-row{flex-direction:column;align-items:flex-start}.ch-ban{aspect-ratio:3/1}}

/* widgets: title, carousel, video, parallax image; transition dividers; section backgrounds */
.e-title{margin:0;font-family:var(--fd);font-weight:var(--fdw,400);text-transform:var(--up);line-height:.92;font-size:calc(var(--fs) / 1200 * 100cqw);color:var(--text)}
.t-outline{color:transparent;-webkit-text-stroke:2px var(--text)}
.t-accent{color:var(--accent)}
.t-gradient{background:linear-gradient(100deg,var(--accent),var(--text));-webkit-background-clip:text;background-clip:text;color:transparent}
.t-highlight{display:inline;background:linear-gradient(transparent 55%,color-mix(in srgb,var(--accent) 70%,transparent) 55%);box-decoration-break:clone;-webkit-box-decoration-break:clone}
.e-car,.e-video,.e-par{position:relative;width:100%;height:100%;overflow:hidden;background:#111}
.e-car img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .7s,transform 4s;max-width:none;transform:scale(1.06)}.e-car img.on{opacity:1;transform:none}
.e-dots{position:absolute;left:0;right:0;bottom:12px;display:flex;justify-content:center;gap:6px;z-index:2}.e-dots i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.5)}.e-dots i.on{background:#fff;width:22px;border-radius:4px}
.e-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:2;width:38px;height:38px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;font-size:22px;line-height:1;cursor:pointer}.e-nav.prev{left:10px}.e-nav.next{right:10px}
.e-video img{width:100%;height:100%;object-fit:cover}.e-video{cursor:pointer}.e-video iframe,.e-video video{position:absolute;inset:0;width:100%;height:100%;border:0}
.e-video .play{width:72px;height:72px;margin:-36px 0 0 -36px}
.e-vcap{position:absolute;left:14px;bottom:12px;color:#fff;font-weight:700;font-size:14px;text-shadow:0 1px 8px rgba(0,0,0,.6)}
.e-par img{position:absolute;left:0;top:-20%;width:100%;height:140%;object-fit:cover;max-width:none}
.dv{height:calc(var(--h) / 1200 * 100cqw);min-height:16px;position:relative}.dv svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.secbg{position:absolute;inset:0;overflow:hidden;z-index:0;pointer-events:none}.secbg img{position:absolute;left:0;top:-15%;width:100%;height:130%;object-fit:cover;max-width:none}.secbg i{position:absolute;inset:0;background:var(--bg)}
.hasbg>*:not(.secbg):not(.els){position:relative;z-index:1}
.hasbg>.blank{background-color:transparent!important;background-image:none!important}
.s-nav.hasbg>*{position:relative}
@container (max-width:700px){.el-carousel,.el-video,.el-parallax{height:auto}.e-car,.e-video,.e-par{aspect-ratio:calc(var(--w) / var(--h));height:auto}.e-title{font-size:clamp(40px,calc(var(--fs) * .14cqw),80px)}}
.live [data-sa=fade]{transform:none}.live [data-sa=zoom]{transform:scale(.94)}.live [data-sa=slideL]{transform:translateX(-80px)}.live [data-sa=slideR]{transform:translateX(80px)}
.live [data-sa=blur]{transform:none;filter:blur(14px);transition:opacity .9s,filter .9s}.live [data-sa=blur].in{filter:none}
.live [data-sa=wipe]{opacity:1;transform:none;clip-path:inset(0 0 100% 0);transition:clip-path 1.1s cubic-bezier(.7,0,.2,1)}.live [data-sa=wipe].in{clip-path:inset(0)}
.live [data-sa=curtain]{opacity:1;transform:none;clip-path:inset(0 50% 0 50%);transition:clip-path 1.1s cubic-bezier(.7,0,.2,1)}.live [data-sa=curtain].in{clip-path:inset(0)}
/* motion (live pages only) */
.live [data-a]{opacity:0;transition:opacity .8s cubic-bezier(.2,.7,.2,1) var(--d,0s),transform .8s cubic-bezier(.2,.7,.2,1) var(--d,0s)}
.live [data-a=rise]{transform:translateY(34px)}.live [data-a=zoom]{transform:scale(.92)}.live [data-a=pop]{transform:translateY(24px) scale(.96)}.live [data-a=slide]{transform:translateX(-50px)}
.live [data-a].in{opacity:1;transform:none}
.live [data-sa]{opacity:0;transform:translateY(40px);transition:opacity .9s,transform .9s}
.live .ds{height:calc(var(--vh) * (var(--n) * .9 + .3))}
.live .ds-pin{position:sticky;top:0;height:var(--vh)}
.live .ds-s{transition:none}
.live .pt{height:calc(var(--vh) * (var(--n) * .75 + .3))}
.live .pt-pin{position:sticky;top:0;height:var(--vh)}
.live [data-sa].in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.live .e-car img{transition:none}.live [data-sa]{clip-path:none!important;filter:none!important}.live [data-a],.live [data-sa]{opacity:1!important;transform:none!important;transition:none}.pulse{animation:none}}
/* ---- statement hero ---- */
.st{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(24px,4cqw,56px);align-items:center;padding-block:clamp(36px,6cqw,90px)}
.st-small{font-size:12px;color:var(--muted);margin:0 0 26px}
.st-kick{font:var(--fdw,400) clamp(14px,1.3cqw,18px)/1.2 var(--fd);text-transform:uppercase;letter-spacing:.08em;margin:0 0 10px}
.st-title{font-family:var(--fd);font-weight:var(--fdw,400);text-transform:var(--up);font-size:clamp(40px,6cqw,84px);line-height:1;letter-spacing:-.01em;margin:0;white-space:pre-line}
.st .lede{margin-top:22px}
.st-ctas{display:flex;flex-wrap:wrap;gap:10px;margin:26px 0 0}
.st-stats{display:flex;background:var(--text);color:var(--bg);border-radius:calc(var(--r) * 2) calc(var(--r) * 2) calc(var(--r) * 2) calc(var(--r) * .6);padding:20px clamp(16px,2.4cqw,34px);margin-top:30px;width:max-content;max-width:100%}
.st-stats div{display:grid;padding:0 clamp(12px,2cqw,28px);border-left:1px solid color-mix(in srgb,var(--bg) 30%,transparent)}.st-stats div:first-child{border:0;padding-left:0}
.st-stats b{font:700 clamp(22px,2.6cqw,34px)/1.1 var(--fb)}.st-stats span{font-size:13px;opacity:.75}
.st-fig{position:relative;margin:0;border-radius:calc(var(--r) * 1.6);overflow:hidden;aspect-ratio:1/1.02;background:var(--tile);box-shadow:var(--cardSh,none)}
.st-fig img{width:100%;height:100%;object-fit:cover}
.fx-notch::before{content:'';position:absolute;z-index:2;left:0;top:0;width:30%;height:28%;background:var(--bg);border-bottom-right-radius:calc(var(--r) * 1.6)}
.fx-scan{background:transparent;box-shadow:none;border-radius:0}.fx-scan img{filter:grayscale(1) contrast(1.5) brightness(1.15);-webkit-mask:repeating-linear-gradient(to bottom,#000 0 3px,transparent 3px 7px);mask:repeating-linear-gradient(to bottom,#000 0 3px,transparent 3px 7px);mix-blend-mode:multiply}
.fx-pixel::after{content:'';position:absolute;inset:0 42% 0 0;background-image:linear-gradient(var(--bg) 1px,transparent 1px),linear-gradient(90deg,var(--bg) 1px,transparent 1px);background-size:34px 34px;-webkit-backdrop-filter:blur(9px) saturate(.6);backdrop-filter:blur(9px) saturate(.6)}
.fx-pixel img{filter:grayscale(.6)}
.st.pixel .st-title{font-size:clamp(44px,7.2cqw,104px);line-height:1.05}
.st.pixel .btn{border-radius:2px}
.st.trio{grid-template-columns:1fr 1.15fr 1fr;width:100%;max-width:1280px;margin:0 auto;padding:0;border-block:1px solid var(--line);gap:0;align-items:stretch}
.st.trio>*{padding:clamp(28px,4cqw,56px) clamp(16px,2.6cqw,36px)}
.st.trio .st-copy{border-right:1px solid var(--line);display:flex;flex-direction:column;justify-content:center}
.st.trio .st-title{font-size:clamp(34px,4.4cqw,60px)}
.st.trio .st-fig{border-radius:0;aspect-ratio:auto;min-height:420px;box-shadow:none;padding:0}
.st-side{border-left:1px solid var(--line);display:flex;flex-direction:column;justify-content:space-between;gap:30px}
.st-partners{border:1px solid var(--line);background:var(--surface)}.st-partners span{display:block;padding:10px 14px;border-bottom:1px solid var(--line);font-size:11px;letter-spacing:.12em;text-transform:uppercase}
.st-partners div{display:flex;flex-wrap:wrap;gap:16px;padding:18px 14px}.st-partners b{font:var(--fdw,700) 17px var(--fd);opacity:.8}
@container (max-width:700px){.st,.st.trio{grid-template-columns:minmax(0,1fr)}.st.trio .st-copy,.st-side{border:0}.st.trio .st-fig{min-height:300px}.st-stats{width:100%;justify-content:space-between}.st-stats div{padding:0 10px}}
/* ---- bento ---- */
.bn-head{text-align:center;margin-bottom:clamp(24px,3cqw,44px)}.bn-head .h2{margin:0}.bn-head .soft{color:var(--muted)}
.bn-kick{display:inline-flex;align-items:center;gap:10px;color:var(--accent);font-size:15px;margin:0 0 14px}.bn-kick::before{content:'';width:26px;height:26px;border-radius:50%;background:var(--surface);border:1px solid var(--line)}
.bn{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(190px,auto);grid-auto-flow:dense;gap:16px}.bn.c4{grid-template-columns:repeat(4,minmax(0,1fr))}
.bn-c{position:relative;overflow:hidden;border-radius:calc(var(--r) * 1.4);background:var(--surface);border:1px solid var(--line);padding:22px 24px;display:flex;flex-direction:column;justify-content:flex-end;gap:14px;box-shadow:var(--cardSh,none)}
.sz-tall{grid-row:span 2}.sz-wide{grid-column:span 2}.sz-big{grid-column:span 2;grid-row:span 2}
.lk-accent{background:var(--accent);color:var(--accentText);border-color:transparent}.lk-accent p{color:inherit;opacity:.7}
.lk-dark{background:var(--text);color:var(--bg);border-color:transparent}.lk-dark p{color:inherit;opacity:.7}
.lk-image{color:#fff;border-color:transparent;background:#111}.lk-image .bn-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.lk-image::after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 40%,rgba(0,0,0,.65))}.lk-image .bn-txt,.lk-image .bn-go{position:relative;z-index:2}.lk-image p{color:#eee}
.bn-txt h3{font:600 clamp(20px,2cqw,26px)/1.15 var(--fb);margin:0}.bn-txt p{color:var(--muted);margin:6px 0 0;font-size:15px}
.sz-big .bn-txt h3{font:var(--fdw,700) clamp(28px,3.6cqw,48px)/1.05 var(--fd);text-transform:var(--up)}
.bn-vis{flex:1;display:grid;place-items:center;min-height:90px;position:relative}
.bn-go{position:absolute;top:16px;right:16px;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,currentColor 12%,transparent);color:inherit}
.v-box{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:var(--r);padding:14px}.v-lab{color:var(--accent);font-size:15px}
.v-bars{display:flex;align-items:center;gap:5px;height:110px;margin-top:8px}.v-bars i{flex:1;height:var(--h);border-radius:9px;background:linear-gradient(var(--accent),color-mix(in srgb,var(--accent) 45%,#2fd6c4))}
.v-line{width:100%;height:130px;overflow:visible}.v-line path{stroke:var(--accent);filter:drop-shadow(0 0 10px var(--accent))}.v-line circle{fill:var(--accent)}.v-line .halo{fill:var(--accent);opacity:.25}
.v-tick{position:absolute;left:4px;top:30%;color:var(--muted);font-size:14px;font-weight:400}
.v-wave{width:52%;height:70px;margin-right:auto;align-self:flex-start}.v-wave path{stroke:currentColor}.v-big{position:absolute;right:6%;font:700 clamp(28px,3cqw,40px) var(--fb)}
.v-chart{width:100%;max-width:220px}.v-chart b{display:block;color:var(--accent);font-size:15px;margin-bottom:8px}.v-chart div{display:flex;align-items:flex-end;gap:8px;height:120px}.v-chart i{flex:1;height:var(--h);background:linear-gradient(var(--tile),transparent);border-top:3px solid var(--line)}.v-chart i.on{background:linear-gradient(var(--accent),transparent);border-color:#fff}
.v-av{display:flex;align-items:center;position:relative}.v-av i{width:62px;height:62px;border-radius:50%;margin-left:-12px;display:grid;place-items:center;font:700 22px var(--fb);font-style:normal;background:var(--tile);border:4px solid var(--accent)}.v-av i:nth-child(1){border-color:#7b4dff}.v-av i:nth-child(2){border-color:#2fc3e6}
.v-av b{position:absolute;right:-30px;bottom:-26px;background:var(--accent);color:var(--accentText);font-size:13px;padding:6px 14px;border-radius:99px}
.v-nt{width:100%;display:grid;gap:0}.v-nt>div{display:flex;gap:12px;align-items:center;background:var(--bg);border:1px solid var(--line);border-radius:var(--r);padding:12px;width:82%}
.v-nt i{width:44px;height:44px;border-radius:12px;background:#000;color:#fff;display:grid;place-items:center}.v-nt .n2 i{color:var(--accent)}.v-nt span{display:grid;gap:4px;flex:1}.v-nt small{font-size:10px;color:var(--muted);text-transform:uppercase}.v-nt .n2 small:first-child{color:var(--accent)}
.v-nt em{height:7px;border-radius:4px;background:var(--tile);width:90%}.v-nt em.s{width:60%}.v-nt .n2{margin:-10px 0 0 16%;background:var(--surface);box-shadow:0 10px 30px rgba(0,0,0,.25)}
.v-chat{display:flex;gap:12px;align-items:center}.v-chat>i{position:relative;width:62px;height:62px;border-radius:50%;background:var(--tile);display:grid;place-items:center;font-style:normal;border:6px solid var(--bg)}.v-chat em{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;background:var(--accent);color:var(--accentText);font:700 12px/22px var(--fb);text-align:center;font-style:normal}
.v-chat p{margin:0;background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:12px 16px;font-size:14px;max-width:170px}
.v-apps{display:grid;grid-template-columns:repeat(3,auto);gap:14px}.v-apps i{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:var(--bg);border:1px solid var(--line);color:var(--accent)}.v-apps i:nth-child(even){color:var(--text)}
.v-prog{width:100%}.v-prog>div{height:8px;border-radius:8px;background:color-mix(in srgb,currentColor 18%,transparent)}.v-prog>div i{display:block;height:100%;border-radius:8px;background:currentColor}.v-prog span{display:flex;justify-content:space-between;margin-top:10px;font-size:14px;opacity:.8}
.v-days{display:flex;gap:6px;width:100%}.v-days span{flex:1;display:grid;justify-items:center;gap:2px;background:var(--bg);border-radius:99px;padding:14px 0;font-size:12px;color:var(--muted)}.v-days b{font:400 18px var(--fb);color:var(--text)}.v-days .on{background:var(--accent);color:var(--accentText)}.v-days .on b{color:inherit}
.v-road{width:100%;display:grid;gap:10px}.v-road div{margin-left:var(--o);width:var(--w);max-width:calc(100% - var(--o));display:flex;justify-content:space-between;align-items:center;background:var(--tile);border-radius:99px;padding:10px 14px;font-size:13px}.v-road div.on{background:var(--accent);color:var(--accentText)}.v-road small{opacity:.7}
.v-num{font:400 clamp(44px,5cqw,64px)/1 var(--fb);align-self:end;justify-self:start}
.v-orb{width:120px;height:120px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0 4%,var(--accent) 30%,#2b6bff 62%,#000 100%);box-shadow:0 0 50px color-mix(in srgb,var(--accent) 60%,transparent)}
.v-globe{width:70px;height:70px;border-radius:50%;background:var(--accent);color:var(--accentText);display:grid;place-items:center;justify-self:start;align-self:start}
.v-dial{width:150px;height:150px;border-radius:50%;background:conic-gradient(from 200deg,#2f8cff,#2fd6c4 25%,transparent 25% 55%,var(--accent) 55% 72%,transparent 72%);display:grid;place-items:center}.v-dial b{width:126px;height:126px;border-radius:50%;background:var(--surface);display:grid;place-items:center;font:700 34px var(--fb)}
@container (max-width:900px){.bn,.bn.c4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container (max-width:600px){.bn,.bn.c4{grid-template-columns:minmax(0,1fr)}.sz-wide,.sz-big{grid-column:auto}.sz-tall{grid-row:span 1;min-height:300px}}
/* ---- app showcase + phone screens ---- */
.as{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(24px,4cqw,64px);align-items:center}.as.rev .as-copy{order:2}
.as-phones{display:flex;justify-content:center;gap:clamp(14px,2cqw,28px)}.as-phones.n2 .ph:nth-child(2){margin-top:60px}
.ph{flex:none;width:min(270px,66cqw);aspect-ratio:9/19;border-radius:46px;background:#0d0d0f;padding:9px;box-shadow:0 40px 80px -30px rgba(0,0,0,.55),inset 0 0 0 2px #2a2a2e}
.ph-scr{position:relative;height:100%;border-radius:38px;overflow:hidden;background:var(--bg);color:var(--text);padding:46px 14px 14px;font:13px/1.35 var(--fb);display:flex;flex-direction:column;gap:9px;text-align:left}
.ph-scr::before{content:'';position:absolute;z-index:5;top:11px;left:50%;width:78px;height:22px;margin-left:-39px;border-radius:20px;background:#000}
.ph-scr h4{margin:0;font:600 18px/1.15 var(--fb)}.ph-scr small{font-size:11px;color:var(--muted)}.ph-scr p{margin:0}
.sc-top{position:relative;z-index:2;display:flex;align-items:center;gap:10px}.sc-top>i{width:36px;height:36px;border-radius:50%;background:var(--surface);display:grid;place-items:center;flex:none;font-style:normal}.sc-top h4,.sc-top>span{flex:1}.sc-top h4 small{display:block;font-weight:400}
.sc-av{background:var(--tile)!important;color:var(--muted)}.sc-dot{background:radial-gradient(circle,var(--accent) 0 30%,var(--tile) 32%)!important}
.sc-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sc-two>div{background:var(--surface);border-radius:18px;padding:12px;display:grid;gap:18px}.sc-two b{font:400 20px var(--fb)}.sc-two em{font-style:normal;font-size:11px;color:var(--muted)}
.sc-acc,.sc-dark{border-radius:24px;padding:16px;display:grid;gap:6px;position:relative;overflow:hidden}.sc-acc{background:var(--accent);color:var(--accentText);min-height:150px;align-content:space-between}.sc-acc small,.sc-acc p{color:inherit;opacity:.7}
.sc-acc::after,.sc-dark::after{content:'';position:absolute;right:-50px;top:-40px;width:160px;height:160px;border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.12),0 0 0 14px transparent,0 0 0 15px rgba(0,0,0,.1),0 0 0 28px transparent,0 0 0 29px rgba(0,0,0,.08)}
.sc-acc b,.sc-dark b{font:700 22px var(--fb)}.sc-dark{background:var(--text);color:var(--bg);min-height:110px}.sc-dark small,.sc-dark p{color:inherit;opacity:.7}
.sc-knob{align-self:center;margin:-24px 0;z-index:2;width:42px;height:42px;border-radius:50%;background:var(--text);color:var(--bg);display:grid;place-items:center;border:5px solid var(--bg)}
.sc-grad{position:absolute;inset:0 0 40% 0;background:linear-gradient(var(--accent),transparent)}.sc-grad.b{background:linear-gradient(#2a5bff,transparent);inset:0 0 30% 0}
.sc-hello{position:relative;font-size:26px!important;line-height:1.15!important;margin-top:12px!important}.sc-hello em{font-style:normal;display:block;color:color-mix(in srgb,var(--text) 80%,var(--accent))}.sc-hello span{display:inline}
.sc-grow{flex:1}.sc-brand{display:flex;gap:8px;align-items:center;font-size:15px}
.sc-sugg{display:grid;grid-template-columns:1.2fr 1fr;gap:8px}.sc-sugg>div{background:var(--surface);border-radius:16px;padding:12px;min-height:96px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;font-size:12px}.sc-sugg i{width:26px;height:26px;border-radius:50%;background:var(--bg);display:grid;place-items:center;font-style:normal}
.sc-input{background:var(--surface);border-radius:18px;padding:14px;color:var(--muted);display:flex;justify-content:space-between;gap:8px;min-height:46px}.sc-input>span:last-child{display:flex;gap:8px}
.sc-msg{display:grid;gap:6px}.sc-msg b{display:flex;align-items:center;gap:8px;font-size:15px}.sc-acts{display:flex;gap:14px;margin-top:6px;color:var(--muted)}
.sc-pill{justify-self:center;text-align:center;background:var(--surface);border-radius:99px;padding:6px 12px;font-size:12px}
.sc-orb{display:block;align-self:center;width:118px;height:118px;margin:18px 0 8px;border-radius:50%;background:radial-gradient(circle at 30% 28%,#fff 0 5%,#ff6ec7 28%,#5b5bff 58%,#0b0820 100%);box-shadow:0 0 50px rgba(150,90,255,.6)}
.sc-poem{text-align:center;white-space:pre-line;font-size:14px}.sc-q{text-align:center;font-size:14px;margin-top:6px!important}
.sc-listen{align-self:center}.sc-mic{align-self:center;width:62px;height:62px;border-radius:50%;background:var(--accent);color:var(--accentText);display:grid;place-items:center;box-shadow:0 0 0 12px color-mix(in srgb,var(--accent) 18%,transparent)}
.sc-search{display:flex;align-items:center;gap:8px}.sc-search>span{flex:1;background:var(--surface);border-radius:99px;padding:9px 12px;color:var(--muted);display:flex;gap:6px;align-items:center}.sc-search i{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-style:normal}
.sc-wcard{position:relative;border-radius:22px;padding:14px;background:linear-gradient(120deg,#b63cf2,var(--accent) 60%,#ff9a3d);color:#fff;display:grid;gap:2px;min-height:170px}.sc-wcard h4{font:800 24px var(--fb)}.sc-wcard small{color:#fff;opacity:.8}.sc-wcard b{font:800 56px/1 var(--fb)}
.sc-sun{position:absolute;right:8px;bottom:8px;color:#ffd34d}
.sc-chips{display:flex;gap:6px;justify-content:flex-end}.sc-chips span{border:1px solid var(--line);border-radius:99px;padding:4px 10px;font-size:11px}.sc-chips .on{border-color:var(--accent)}
.sc-hours{display:flex;gap:8px}.sc-hours div{flex:1;background:color-mix(in srgb,var(--surface) 80%,#fff 6%);border:1px solid var(--line);border-radius:16px;padding:10px 6px;display:grid;justify-items:center;gap:4px}.sc-hours b{font:800 20px var(--fb)}.sc-hours svg{color:#cfe3ff}
.sc-tabbar{margin-top:auto;display:flex;justify-content:space-around;align-items:center;background:var(--surface);border-radius:99px;padding:6px}.sc-tabbar i{width:44px;height:36px;border-radius:99px;display:grid;place-items:center;color:var(--muted);font-style:normal}.sc-tabbar i.on{background:var(--accent);color:var(--accentText)}.sc-tabbar i.big{width:54px;height:54px;border-radius:50%;margin-top:-22px;box-shadow:0 0 0 5px var(--bg)}
.sc-dev{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.sc-dev div{background:var(--surface);border-radius:16px;padding:10px 8px;display:grid;justify-items:center;gap:6px;font-size:11px}.sc-dev .on{background:#2f9bff;color:#fff}
.sc-ring{align-self:center;width:170px;height:170px;border-radius:50%;margin:6px 0;background:conic-gradient(from 210deg,#2f8cff,#2fd6c4 22%,transparent 22% 60%,#ff4f8b 60% 78%,transparent 78%);display:grid;place-items:center}.sc-ring>div{width:146px;height:146px;border-radius:50%;background:radial-gradient(circle at 40% 30%,var(--tile),var(--surface));display:grid;place-items:center;align-content:center;box-shadow:inset 0 2px 10px rgba(0,0,0,.4)}.sc-ring b{font:700 36px var(--fb)}
.sc-wx{display:flex;align-items:center;justify-content:space-between;background:var(--surface);border-radius:20px;padding:12px 14px;color:#ffc24d}.sc-wx b{font:700 30px var(--fb);color:var(--text)}
.sc-energy{display:flex;justify-content:space-between;align-items:center;background:var(--surface);border-radius:18px;padding:8px}.sc-energy span{display:flex;gap:6px;align-items:center;background:#22c55e;color:#fff;border-radius:14px;padding:10px 12px;font-weight:700}.sc-energy b{padding-right:8px}
.sc-tog{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sc-tog div{position:relative;background:var(--surface);border-radius:18px;padding:30px 10px 12px;display:grid;justify-items:center;gap:6px;color:#ffc24d}.sc-tog div b{color:var(--text);font-size:12px}.sc-tog .on{background:#8b3dff;color:#fff}.sc-tog .on b{color:#fff}
.sc-tog i{position:absolute;top:9px;right:9px;width:26px;height:15px;border-radius:9px;background:var(--tile)}.sc-tog i::after{content:'';position:absolute;top:2px;left:2px;width:11px;height:11px;border-radius:50%;background:var(--muted)}.sc-tog .on i{background:#fff}.sc-tog .on i::after{left:13px;background:#8b3dff}
.sc-pbar{height:6px;background:rgba(0,0,0,.15);border-radius:6px;margin-top:10px}.sc-pbar i{display:block;width:34%;height:100%;border-radius:6px;background:currentColor}
.sc-days{display:flex;gap:5px}.sc-days span{flex:1;display:grid;justify-items:center;background:var(--surface);border-radius:99px;padding:10px 0;font-size:10px}.sc-days b{font:400 15px var(--fb)}.sc-days .on{background:var(--accent);color:var(--accentText)}
@container (max-width:700px){.as{grid-template-columns:minmax(0,1fr)}.as.rev .as-copy{order:0}.as-phones{justify-content:center;gap:12px;padding:10px 0 30px}.as-phones .ph{width:270px}.as-phones.n2 .ph:nth-child(2){margin-top:0}.as-phones.n2 .ph{zoom:.82}}
@container (max-width:560px){.as-phones.n2 .ph{zoom:.7}}
@container (max-width:480px){.as-phones.n2 .ph{zoom:.62}}
@container (max-width:420px){.as-phones.n2 .ph{zoom:.58}.as-phones.n2{gap:10px}}
@container (max-width:370px){.as-phones.n2 .ph{zoom:.53}.as-phones.n2{gap:8px}}
@container (max-width:340px){.as-phones .ph{zoom:.9}.as-phones.n2 .ph{zoom:.48}}
@container (max-width:700px){.as.mv-app{padding-top:0;padding-inline:0;gap:28px}.as.mv-app .as-copy{padding-inline:clamp(16px,3cqw,40px)}.as.mv-app .as-phones{order:-1;flex-direction:column;align-items:center;gap:0;padding:0;margin:0}.as.mv-app .as-phones .ph{--zw:1.15;--zh:9;--z:min(var(--zw),var(--zh));width:calc(100cqw / var(--z));zoom:var(--z);aspect-ratio:auto;height:calc(100svh / var(--z));min-height:calc(560px / var(--z));max-height:calc(100cqw / var(--z) * 19.5 / 9);border-radius:0;background:none;padding:0;box-shadow:none;margin:0}.as.mv-app .ph-scr{border-radius:0;padding-top:38px;padding-bottom:calc(18px + env(safe-area-inset-bottom))}.as.mv-app .ph-scr::before{display:none}.s-nav:has(.m-off){display:none}}
@container (min-width:320px) and (max-width:700px){.as.mv-app .as-phones .ph{--zw:1.1852}}
@container (min-width:340px) and (max-width:700px){.as.mv-app .as-phones .ph{--zw:1.2593}}
@container (min-width:360px) and (max-width:700px){.as.mv-app .as-phones .ph{--zw:1.3333}}
@container (min-width:375px) and (max-width:700px){.as.mv-app .as-phones .ph{--zw:1.3889}}
@container (min-width:390px) and (max-width:700px){.as.mv-app .as-phones .ph{--zw:1.4444}}
@container (min-width:400px) and (max-width:700px){.as.mv-app .as-phones .ph{--zw:1.4815}}
@container (min-width:414px) and (max-width:700px){.as.mv-app .as-phones .ph{--zw:1.5333}}
@container (min-width:428px) and (max-width:700px){.as.mv-app .as-phones .ph{--zw:1.5852}}
@container (min-width:460px) and (max-width:700px){.as.mv-app .as-phones .ph{--zw:1.7037}}
@container (min-width:500px) and (max-width:700px){.as.mv-app .as-phones .ph{--zw:1.8519}}
@container (min-width:560px) and (max-width:700px){.as.mv-app .as-phones .ph{--zw:2.0741}}
@container (min-width:640px) and (max-width:700px){.as.mv-app .as-phones .ph{--zw:2.3704}}
@media (max-height:840px){.as.mv-app .as-phones .ph{--zh:1.5}}
@media (max-height:760px){.as.mv-app .as-phones .ph{--zh:1.34}}
@media (max-height:700px){.as.mv-app .as-phones .ph{--zh:1.22}}
@media (max-height:620px){.as.mv-app .as-phones .ph{--zh:1.05}}
/* ---- component showcase ---- */
.kit{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.kt{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:16px;display:flex;flex-direction:column;gap:10px;align-items:flex-start;box-shadow:var(--cardSh,none)}.kt.wide{grid-column:span 2}
.kt h4{margin:0 0 4px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.k-b{display:block;width:100%;text-align:center;padding:11px;border-radius:calc(var(--r) * .6);font-weight:600;font-size:14px}.k-b.pri{background:var(--accent);color:var(--accentText);box-shadow:0 6px 20px color-mix(in srgb,var(--accent) 40%,transparent)}.k-b.sec{background:var(--tile);border:1px solid var(--accent)}.k-b.dis{background:var(--tile);opacity:.5}
.k-in{display:flex;justify-content:space-between;align-items:center;width:100%;padding:10px 12px;border-radius:calc(var(--r) * .6);background:var(--bg);border:1px solid color-mix(in srgb,var(--accent) 50%,var(--line));font-size:13px;color:var(--muted)}
.k-tg{display:flex;align-items:center;gap:8px;font-size:13px}.k-tg i{position:relative;width:44px;height:24px;border-radius:12px;background:var(--tile)}.k-tg i::after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:var(--muted)}.k-tg.on i{background:var(--accent)}.k-tg.on i::after{left:23px;background:var(--accentText)}
.k-tabs{display:flex;background:var(--bg);border-radius:10px;padding:3px;font-size:12px}.k-tabs>*{padding:6px 10px;border-radius:8px}.k-tabs b{background:var(--accent);color:var(--accentText)}.k-tabs .dim,.k-chips .dim{opacity:.45}
.k-chips{display:flex;flex-wrap:wrap;gap:6px;font-size:12px}.k-chips>*{padding:5px 10px;border-radius:99px;background:var(--tile)}.k-chips b{background:var(--accent);color:var(--accentText)}
.k-prog{width:100%;height:10px;border-radius:6px;background:var(--bg);overflow:hidden}.k-prog i{display:block;width:45%;height:100%;background:var(--accent)}
.k-cal{width:100%;font-size:11px}.k-cal>b{display:block;text-align:center;margin-bottom:8px}.k-cal>div{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center}.k-cal small{color:var(--muted)}.k-cal i{font-style:normal;padding:4px 0;border-radius:6px}.k-cal i.on{background:var(--accent);color:var(--accentText)}.k-cal i.ring{box-shadow:inset 0 0 0 1px var(--accent)}
.k-toast{display:flex;align-items:center;gap:8px;width:100%;padding:10px 12px;border-radius:calc(var(--r) * .6);border:1px solid #9ad66a;background:color-mix(in srgb,#9ad66a 12%,var(--bg));font-size:13px;color:#cdeeb0}.k-toast span{flex:1;color:var(--text)}.k-toast>i{font-style:normal;opacity:.6}
.k-badges{display:flex;gap:8px}.k-badges i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-style:normal;background:var(--tile);color:var(--accent)}
.k-pg{display:flex;gap:5px;font-size:12px}.k-pg>*{min-width:26px;height:26px;border-radius:6px;display:grid;place-items:center;background:var(--tile);font-style:normal}.k-pg b{background:var(--accent);color:var(--accentText)}
.k-card{width:100%;border:1px solid var(--accent);border-radius:var(--r);padding:14px;display:grid;gap:6px;box-shadow:6px 6px 0 -1px var(--tile)}.k-card small{color:var(--accent)}.k-card p{margin:0;color:var(--muted);font-size:13px}
.k-tab{width:100%;border-collapse:collapse;font-size:13px}.k-tab th{background:var(--accent);color:var(--accentText);text-align:left;padding:8px}.k-tab td{padding:8px;border-bottom:1px solid var(--line)}.k-tab .acc{color:var(--accent)}
@container (max-width:900px){.kit{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container (max-width:560px){.kit{grid-template-columns:minmax(0,1fr)}.kt.wide{grid-column:auto}}
/* ---- phone menu styles for the navigation bar ---- */
.nv-burger,.nv-tabs{display:none}
.nv-burger{width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--surface);color:var(--text);place-items:center;cursor:pointer;flex:none}
@container (max-width:700px){
  .m-menu .nv-burger,.m-drawer .nv-burger{display:grid;margin-left:auto}.m-menu .nv-burger~.btn,.m-drawer .nv-burger~.btn{margin-left:0}
  .m-menu.open .nv-links{display:flex;position:absolute;z-index:5;top:calc(100% + 8px);left:0;right:0;flex-direction:column;gap:4px;background:var(--surface);border:1px solid var(--line);border-radius:22px;padding:12px;font-size:17px;color:var(--text);box-shadow:0 20px 40px rgba(0,0,0,.2)}
  .m-menu.open .nv-links a{padding:10px 12px;border-radius:12px}.m-menu.open .nv-links a:hover{background:var(--tile)}
  .m-drawer.open .nv-links{display:flex;position:absolute;z-index:5;top:calc(100% + 8px);left:0;width:min(78%,300px);height:min(70vh,520px);flex-direction:column;gap:18px;background:var(--accent);color:var(--accentText);border-radius:0 24px 24px 0;padding:30px 26px;font:var(--fdw,700) 24px var(--fd);box-shadow:0 20px 50px rgba(0,0,0,.3)}
  .m-tabs .nv-links,.m-tabs .nv-logo{display:none}.m-tabs .nv-tabs{display:flex;flex:1;justify-content:space-around}.m-tabs{padding:6px}.m-tabs .btn{display:none}
  .nv-tabs a{display:grid;justify-items:center;gap:2px;padding:7px 10px;border-radius:99px;text-decoration:none;color:var(--muted);font-size:10px}.nv-tabs a:first-child{background:var(--accent);color:var(--accentText)}
}
/* LCD alarm clock screens */
.k-clock{background:var(--accent);color:#0c0d0b;padding:40px 10px 12px;gap:8px}.k-clock small{color:#2f3a27}
.lc-panel{background:#0c0d0b;border-radius:28px 28px 14px 14px;margin:-30px -2px 0;padding:34px 10px 0;color:var(--accent);display:grid;justify-items:center;gap:6px;overflow:hidden}
.lc-time{position:relative;font:400 54px/1 'DSEG7',monospace;letter-spacing:1px}.lc-time b{position:relative;font-weight:400}.lc-ghost{position:absolute;inset:0;opacity:.12}
.lc-sub{font:400 8px 'DSEG14',monospace;color:var(--accent)!important;opacity:.8;letter-spacing:.5px;text-align:center}
.lc-dots{display:flex;gap:16px;align-self:stretch;padding:8px 6px 0}.lc-dots i{width:4px;height:4px;border-radius:50%;background:#6b7a5f}.lc-dots i.r{width:0;height:0;border-radius:0;background:none;border:6px solid transparent;border-top:8px solid #ff3b2f;border-bottom:0;margin-top:-2px}
.lc-tape{position:relative;align-self:stretch;height:92px;margin:0 -10px;background:repeating-linear-gradient(90deg,#7f906f 0 2px,transparent 2px 6px)}.lc-tape i{position:absolute;left:12%;top:0;bottom:0;width:2px;background:#ff3b2f}
.lc-days{display:flex;justify-content:space-between;font:400 9px 'DSEG14',monospace;color:#3b4733;padding:0 2px}.lc-days .on{color:#0c0d0b;font-weight:700}
.lc-card{display:flex;align-items:center;gap:8px;border:1px dashed #5f6e52;border-radius:14px;padding:12px}.lc-card>div{flex:1}.lc-al{display:flex;align-items:flex-start;gap:2px;font:400 30px/1 'DSEG7',monospace}.lc-al sup{font:400 7px 'DSEG14',monospace}.lc-card small{display:block;margin-top:6px;font:400 7px 'DSEG14',monospace}
.lc-play{font-style:normal;color:#0c0d0b}.lc-play svg{fill:currentColor}
.lc-bar{display:flex;align-items:center;gap:6px}.lc-bar>i{width:36px;height:36px;border-radius:50%;background:#0c0d0b;color:var(--accent);display:grid;place-items:center;font-style:normal;flex:none}
.lc-mini{flex:1;height:36px;border-radius:99px;background:#0c0d0b;color:#8a9b7b;display:flex;align-items:center;justify-content:center;gap:16px;position:relative;font:400 8px 'DSEG14',monospace;background-image:repeating-linear-gradient(90deg,#3a4234 0 1px,transparent 1px 7px)}.lc-mini em{position:absolute;left:50%;top:6px;bottom:6px;width:2px;background:#ff3b2f}.lc-mini b{font-weight:400;color:var(--accent)}
.k-picker{background:#050605;color:var(--accent);padding:40px 12px 14px}
.lp-wheel{flex:1;display:grid;align-content:center;gap:6px}.lp-row{display:flex;justify-content:space-around;font:400 22px/1 'DSEG7',monospace}.lp-row.f1{opacity:.75}.lp-row.f2{opacity:.4}.lp-row.f3{opacity:.18}
.lp-row.on{justify-content:center;background:#2a3324;border-radius:12px;padding:10px 0;font-size:32px;margin:6px 6px}
.lp-opts{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;gap:4px;padding:6px 0}.lp-opts i{font-style:normal;display:block}.lp-opts b{display:block;font:400 9px 'DSEG14',monospace;margin-top:6px}.lp-opts small{font:400 6px 'DSEG14',monospace;color:#66765b!important}
.lp-foot{display:flex;align-items:center;justify-content:space-between}.lp-foot i{width:46px;height:46px;border-radius:50%;background:#181b16;display:grid;place-items:center;font-style:normal}.lp-foot i.ok{background:var(--accent);color:#0c0d0b}.lp-foot small{font:400 8px 'DSEG14',monospace;color:var(--accent)!important}

/* quest tracker (habit grids) */
.pix{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}.pix i{aspect-ratio:1;border-radius:2px;background:color-mix(in srgb,var(--c,#888) 22%,transparent)}.pix i.on{background:var(--c,#888)}
.pix.multi{grid-template-columns:repeat(14,1fr)}.pix.multi i{background:#222}
.k-quests,.k-recap{background:#000;color:#fff;padding:38px 10px 10px;gap:8px}
.q-top{display:flex;align-items:center;justify-content:space-between}.q-top h4{font-size:15px}.q-top>i{width:26px;height:26px;border-radius:50%;background:#1b1b1b;display:grid;place-items:center;font-style:normal}.q-add{font-size:10px;background:#1b1b1b;border-radius:99px;padding:4px 8px;display:flex;gap:3px;align-items:center}
.q-grid{flex:1;min-height:0;overflow:hidden;display:grid;grid-template-columns:1fr 1fr;gap:6px;align-content:start}
.q-t{border-radius:12px;padding:7px;background:linear-gradient(color-mix(in srgb,var(--c) 30%,#000),color-mix(in srgb,var(--c) 10%,#000));display:grid;gap:5px;border:1px solid color-mix(in srgb,var(--c) 35%,transparent)}
.q-t small{font-size:9.5px!important;color:#fff!important;display:flex;gap:3px;align-items:center;white-space:nowrap;overflow:hidden}.q-t b{font-size:9.5px;text-align:center;border-radius:8px;background:rgba(255,255,255,.75);color:#111;padding:4px;display:grid;place-items:center}
.q-tab{display:flex;gap:6px;align-items:center}.q-tab>span{flex:1;display:flex;justify-content:space-around;background:#1b1b1b;border-radius:99px;padding:5px}.q-tab i{font-style:normal;color:#888;width:34px;height:28px;display:grid;place-items:center;border-radius:99px}.q-tab i.on{background:#333;color:#fff}.q-plus{width:38px!important;height:38px!important;border-radius:50%!important;background:#1b1b1b}
.r-mosaic{flex:1;min-height:0;overflow:hidden;padding:4px}
.r-cards{display:grid;grid-template-columns:1fr 1fr;gap:6px}.r-cards>div{background:#1b1b1b;border-radius:14px;padding:9px;display:grid;gap:6px}.r-cards small{font-size:9.5px!important;color:#bbb!important}.r-cards b{font:700 34px/1 var(--fd)}.r-face{width:44px;height:44px;border-radius:50%;background:var(--accent);color:#06210a;display:grid;place-items:center;font-style:normal}
.r-btn{background:#fff;color:#000;border-radius:99px;text-align:center;padding:10px;font-weight:700;font-size:12px}
/* workout */
.k-workout,.k-timer{background:#0e0f0c;color:#f3f3ee;padding:36px 12px 10px;gap:9px}
.w-day small{display:block}.w-day h4{font:800 22px/1 var(--fd)}
.w-card{position:relative;flex:1;min-height:150px;border-radius:18px;overflow:hidden;padding:12px;display:flex;flex-direction:column;gap:4px;background:#1a1c16}
.w-card img,.t-img img,.f-pi img,.f-big img,.d-card img,.i-bg img,.g-imgs img,.l-scene img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.w-card img{opacity:.6}.w-card>*:not(img){position:relative}
.w-chip{align-self:flex-start;font-size:9.5px;border:1px solid var(--accent);color:var(--accent);border-radius:99px;padding:3px 8px;background:rgba(0,0,0,.4)}
.w-big{font:800 54px/1 var(--fd);display:flex;align-items:flex-end;gap:4px;margin-top:4px}.w-big em{font:700 11px var(--fb);font-style:normal;margin-bottom:8px}
.w-card p{font-size:11px;max-width:70%}
.w-dash{display:flex;gap:4px;margin-top:auto}.w-dash i{height:4px;flex:1;max-width:22px;border-radius:4px;background:rgba(255,255,255,.25)}.w-dash i.on{background:var(--accent)}.w-dash.top{margin:0}.w-dash.top i{max-width:none}
.w-start{background:var(--accent);color:#11140a;border-radius:14px;text-align:center;padding:12px;font-weight:700}
.w-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.w-stats div{background:#1a1c16;border-radius:10px;padding:7px}.w-stats b{display:block;font-size:16px}.w-stats small{font-size:9px!important}
.w-tab{display:flex;justify-content:space-around;font-size:9px;color:var(--muted)}.w-tab span{display:grid;justify-items:center;gap:3px}.w-tab i{width:14px;height:14px;border-radius:4px;background:#444}.w-tab .on{color:#fff}.w-tab .on i{background:var(--accent)}
.t-img{position:relative;flex:1;min-height:120px;margin:0 -12px;overflow:hidden;background:radial-gradient(circle at 20% 10%,color-mix(in srgb,var(--accent) 40%,transparent),transparent 60%)}.t-img img{opacity:.7}
.t-num{font:800 110px/.8 var(--fd);color:var(--accent);margin-top:-50px;position:relative}
.t-name{font:800 19px/1.1 var(--fd)!important}.t-txt{font-size:11px;color:var(--muted)}
.t-btns{display:grid;grid-template-columns:1fr 1fr;gap:8px}.t-btns span{border-radius:12px;padding:11px;text-align:center;font-weight:700;font-size:12px;background:#f3f3ee;color:#111}.t-btns span+span{background:#24261f;color:#fff}
/* fashion shop (light) */
.k-shop,.k-product{background:#fff;color:#111;padding:38px 11px 10px;gap:8px}.k-shop small,.k-product small{color:#777}
.f-hi{display:flex;align-items:center;gap:7px}.f-hi>span{flex:1;display:grid}.f-hi>span small{font-size:9.5px}.f-hi>span b{font-size:12px}.f-hi .c{text-align:center;font-weight:700;font-size:12px}
.f-av,.f-bell{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-style:normal;background:#eee;flex:none}.f-bell{border:1px solid #e3e3e3;background:#fff}
.f-h{font:700 21px/1.1 var(--fd)!important}.f-h em{display:block;font:italic 400 17px var(--fd)}
.f-search{display:flex;gap:6px}.f-search span{flex:1;border:1px solid #e3e3e3;border-radius:99px;padding:8px 11px;font-size:11px;color:#888;display:flex;gap:5px;align-items:center}.f-search i{width:34px;height:34px;border-radius:50%;background:#111;color:#fff;display:grid;place-items:center;font-style:normal}
.f-chips{display:flex;gap:5px;overflow:hidden}.f-chips span{border-radius:99px;background:#f1f1f1;padding:5px 12px;font-size:10.5px}.f-chips .on{background:#111;color:#fff}
.f-grid{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:8px;overflow:hidden}.f-p{display:flex;flex-direction:column;gap:4px;min-height:0}.f-p b{font-size:10.5px}
.f-pi{position:relative;flex:1;min-height:40px;border-radius:14px;overflow:hidden;background:#ddd}.f-pi i{position:absolute;top:6px;right:6px;width:22px;height:22px;border-radius:50%;background:#fff;display:grid;place-items:center;font-style:normal}.f-pi em{position:absolute;right:6px;bottom:6px;background:#111;color:#fff;border-radius:99px;padding:2px 7px;font-size:9.5px;font-style:normal}
.f-big{position:relative;flex:1;min-height:150px;border-radius:20px;overflow:hidden;background:#333}.f-big em{position:absolute;right:8px;bottom:8px;background:#111;color:#fff;border-radius:99px;padding:6px 12px;font-weight:700;font-style:normal}
.f-pt{font:700 17px var(--fd)!important}.f-rate{font-size:10px;color:#f5a623!important}.f-rate span{color:#777}
.f-sz{display:flex;gap:5px}.f-sz span{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:9.5px;font-weight:700}.f-sz .on{background:#111;color:#fff}
.f-cart{display:flex;align-items:center;gap:6px;background:#111;color:#fff;border-radius:99px;padding:5px}.f-cart .q{font-size:11px;padding:0 8px}.f-cart .add{background:#fff;color:#111;border-radius:99px;padding:8px 14px;font-weight:700;font-size:11px}.f-cart .ar{margin-left:auto;padding-right:10px;letter-spacing:-2px}
/* techwear drop */
.k-drop,.k-item{background:#2b2a33;color:#f1eef8;padding:38px 11px 11px;gap:8px}
.d-top{display:flex;align-items:center;justify-content:space-between;position:relative;z-index:2}.d-top i{font-style:normal}
.d-h{font:400 22px/1.05 var(--fd)!important;text-transform:uppercase;position:relative;z-index:2}
.d-tabs{display:flex;align-items:center;gap:12px;font-size:10px;color:var(--muted)}.d-tabs i{width:28px;height:28px;border-radius:9px;border:1px solid var(--line);display:grid;place-items:center;font-style:normal}
.d-card{position:relative;flex:1;min-height:110px;border-radius:18px;overflow:hidden;background:#3a3846;padding:10px;display:flex;flex-direction:column;justify-content:space-between}.d-card>*:not(img){position:relative}
.d-n{align-self:flex-start;font-size:9.5px;border:1px solid rgba(255,255,255,.35);border-radius:99px;padding:3px 8px;background:rgba(0,0,0,.25)}.d-card b{font:400 17px var(--fd);max-width:70%}.d-dot{position:absolute!important;right:10px;bottom:10px;width:26px;height:26px;border-radius:50%;background:var(--accent)}
.i-bg{position:absolute;inset:0}.i-bg::after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 40%,#2b2a33 88%)}
.i-sz,.i-try,.i-buy{position:relative;z-index:2}.i-sz{display:flex;gap:6px}.i-sz span{width:36px;height:36px;border-radius:10px;background:rgba(20,18,28,.7);display:grid;place-items:center;font-size:12px;font-weight:700}
.i-try{display:flex;align-items:center;gap:6px}.i-try span{flex:1;background:rgba(255,255,255,.15);border-radius:99px;padding:8px 12px;font-size:10.5px}.i-try i{width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.15);display:grid;place-items:center;font-style:normal}
.i-buy{display:flex;align-items:center;justify-content:space-between}.i-buy small{display:block}.i-buy b{font-size:20px}.btn-b{display:flex;align-items:center;gap:8px;border:1px solid rgba(255,255,255,.4);border-radius:99px;padding:4px 4px 4px 14px;font-weight:700;font-size:12px}.btn-b i{width:30px;height:30px;border-radius:50%;background:var(--accent);display:grid;place-items:center;font-style:normal}
/* adventure game */
.k-quest,.k-level{background:#141a33;color:#eef1ff;padding:38px 11px 10px;gap:8px}
.g-me{display:flex;align-items:center;gap:7px}.g-me>span{flex:1;display:grid}.g-me b{font-size:12px}.g-me .f-av{background:#232b4d;color:#fff}
.g-me>.g-tog{flex:none}.g-tog{width:40px;height:20px;border-radius:99px;background:#fff;position:relative}.g-tog i{position:absolute;right:3px;top:3px;width:14px;height:14px;border-radius:50%;background:#141a33}
.g-coin{width:28px;height:28px;border-radius:50%;background:var(--accent);color:#141a33;display:grid;place-items:center;font-style:normal}
.g-h{font:700 20px/1.15 var(--fd)!important}
.g-ic{display:flex;justify-content:space-between}.g-ic i{width:44px;height:44px;border-radius:50%;background:#232b4d;display:grid;place-items:center;font-style:normal}
.g-bar{display:flex;align-items:center;gap:7px}.g-bar>i{width:26px;height:26px;border-radius:50%;background:var(--accent);display:grid;place-items:center;font-style:normal}.g-bar span{flex:1;height:4px;border-radius:4px;background:#2c3560}.g-bar em{display:block;width:70%;height:100%;border-radius:4px;background:var(--accent)}
.g-l{font-weight:700;font-size:11px!important;color:#cfd5f5!important}
.g-two{display:grid;grid-template-columns:1fr 1fr;gap:7px}.g-two div{background:var(--accent);color:#2a1406;border-radius:14px;padding:9px}.g-two small{color:#5b2a0d!important;font-size:10px}.g-two b{display:block;font:700 28px/1 var(--fd)}
.g-imgs{flex:1;min-height:70px;display:grid;grid-template-columns:1fr 1fr;gap:7px}.g-imgs img{position:relative;border-radius:12px;height:100%}
.g-tab{display:flex;justify-content:space-around;align-items:center;background:#0f1428;border-radius:14px;padding:6px}.g-tab i{font-style:normal;color:#8890b5}.g-tab i.on{width:30px;height:30px;border-radius:50%;background:var(--accent);color:#141a33;display:grid;place-items:center}
.l-scene{position:relative;flex:1;min-height:170px;border-radius:18px;overflow:hidden}.l-moon{position:absolute;top:16%;left:50%;width:70px;height:70px;margin-left:-35px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#ffe9c7,#e9a86b);box-shadow:0 0 40px rgba(255,200,140,.5)}
.l-ch{display:flex;gap:5px}.l-ch span{font-size:9.5px;border-radius:99px;background:#232b4d;padding:4px 9px}
.l-pg{height:3px;border-radius:3px;background:#2c3560}.l-pg i{display:block;width:45%;height:100%;background:var(--accent);border-radius:3px}
.l-play{background:var(--accent);color:#2a1406;text-align:center;border-radius:99px;padding:11px;font-weight:700}
/* game wallet */
.k-wallet,.k-keypad{background:#0b0d12;color:#f1f3f6;padding:38px 11px 10px;gap:8px}
.m-top{display:flex;align-items:center;justify-content:space-between}.m-top h4{font-size:16px}.m-top>i{width:30px;height:30px;border-radius:50%;background:#1a1d24;display:grid;place-items:center;font-style:normal}.m-top.c h4{font-size:13px}
.m-card{position:relative;background:#1a1d24;border-radius:18px;padding:22px 12px 12px;display:grid;gap:3px;overflow:hidden}.m-strip{position:absolute;left:14px;right:14px;top:0;height:10px;border-radius:0 0 10px 10px;background:var(--accent)}
.m-card b{font:700 26px var(--fd)}.m-card em{font-style:normal;color:var(--accent);font-size:11px}.m-acts{display:flex;justify-content:space-around;margin-top:8px}.m-acts span{display:grid;justify-items:center;gap:4px;font-size:9.5px;color:var(--muted)}.m-acts i{width:32px;height:32px;border-radius:50%;border:1px solid #3a3d45;display:grid;place-items:center;font-style:normal;color:#fff}
.m-rh{display:flex;justify-content:space-between;font-size:11px}.m-rh small{font-size:10px}
.m-row{display:flex;align-items:center;gap:8px;background:#1a1d24;border-radius:12px;padding:7px}.m-row>i{width:30px;height:30px;border-radius:50%;background:color-mix(in srgb,var(--accent) 30%,#1a1d24);color:var(--accent);display:grid;place-items:center;font-style:normal;font-weight:700}.m-row span{flex:1;display:grid}.m-row b{font-size:11px}.m-row small{font-size:9px!important}.m-row em{font-style:normal;font-size:11px;font-weight:700}.m-row em.up{color:var(--accent)}
.m-tab{margin-top:auto;display:flex;justify-content:space-around;align-items:center}.m-tab i{font-style:normal;color:var(--muted)}.m-tab i.on{color:#fff}.m-tab i.plus{width:34px;height:34px;border-radius:50%;background:var(--accent);color:#0b0d12;display:grid;place-items:center}
.k-ppl{display:flex;gap:9px;overflow:hidden}.k-ppl span{display:grid;justify-items:center;gap:3px;font-size:9px;color:var(--muted)}.k-ppl i{width:34px;height:34px;border-radius:50%;background:#2a2d35;display:grid;place-items:center;font-style:normal;color:#fff;font-weight:700}.k-ppl i.add{background:none;border:1px dashed #555}
.k-amt{background:#1a1d24;border-radius:16px;padding:10px;text-align:center;display:grid;gap:3px}.k-amt b{font:700 28px var(--fd)}
.k-ch{display:flex;gap:5px;justify-content:space-between}.k-ch span{flex:1;text-align:center;border:1px solid #2f323a;border-radius:99px;padding:4px 0;font-size:10px}
.kp-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.kp-grid span{display:grid;place-items:center;background:#1a1d24;border-radius:10px;font-size:15px;min-height:30px}
.k-send{background:var(--accent);color:#0b0d12;border-radius:99px;text-align:center;padding:11px;font-weight:700}
/* match day lock screen */
.k-lock{background:#2b2c30;color:#c9ccd3;padding:36px 9px 12px;gap:8px}
.lo-dark{background:#151618;border-radius:22px;padding:12px 8px 6px;text-align:center}.lo-dark small{letter-spacing:.06em;color:#9da1aa!important}.lo-dark b{display:block;font:400 100px/1 var(--fd);letter-spacing:-2px;white-space:nowrap;color:#c3c7cf}
.lo-light{background:#c3c7cf;color:#111;border-radius:0 0 22px 22px;margin-top:-14px;padding:22px 14px 12px}.lo-light b{display:block;font:800 22px/1 var(--fd)}.lo-light small{color:#222!important;font-weight:700}.lo-light hr{border:0;border-top:1.5px solid #222;width:60px;margin:8px 0}.lo-light em{font-style:normal;font-weight:800;font-size:11px}.lo-light p{font-size:8px;margin:2px 0 0}
.lo-w{display:flex;align-items:center;gap:8px;background:#1b1c1f;border-radius:22px;padding:8px}.lo-cal{flex:1;display:flex;gap:6px;align-items:center}.lo-cal b{font-size:9px;line-height:1.2;text-align:center}.lo-cal span{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;font-size:7px;color:#999}.lo-cal i{font-style:normal;text-align:center}.lo-cal i.on{background:#666;border-radius:50%;color:#fff}
.lo-ring{width:40px;height:40px;border-radius:50%;border:3px solid #666;border-right-color:#ddd;display:grid;place-items:center;font-style:normal}.lo-ring b{font-size:13px}.lo-ring.o{border-color:#ddd}
.lo-btm{display:flex;justify-content:space-between;padding:0 12px}.lo-btm i{width:40px;height:40px;border-radius:50%;background:#3b3c41;display:grid;place-items:center;font-style:normal}
/* game pad */
.k-pad{background:#0d0d0e;color:#cfcfd2;padding:36px 8px 10px;gap:6px}
.p-head{display:grid;justify-items:center;gap:3px}.p-head>small{font-size:11px;color:#bbb!important}.p-head>b{font:800 46px/1 var(--fd);letter-spacing:-1px}
.p-row{display:flex;align-items:center;gap:8px;align-self:stretch;padding:0 10px}.p-row small{flex:1;font-size:9.5px}.p-row i{width:26px;height:26px;border-radius:50%;border:1.5px solid #888;display:grid;place-items:center;font-style:normal}
.p-ruler{align-self:stretch;height:12px;margin:4px 4px 0;background:repeating-linear-gradient(90deg,#777 0 1px,transparent 1px 9px) bottom/100% 6px no-repeat;position:relative}.p-ruler i{position:absolute;left:60%;top:0;width:6px;height:6px;border-radius:50%;background:#ff4b2b}
.p-lvl{align-self:stretch;display:grid;gap:2px;margin:0 4px}.p-lvl i{height:3px;background:linear-gradient(90deg,#ddd 0 22%,#ff4b2b 22% 62%,#444 62%)}.p-lvl i+i{background:linear-gradient(90deg,#ddd 0 30%,#5577dd 30% 70%,#444 70%)}
.p-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr;gap:3px;background:#1d1d1f;padding:3px;border-radius:6px}
.p-k{background:#2e2e31;border-radius:4px;display:grid;place-items:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}.p-k.w2{grid-column:span 2}.p-k.tall{grid-row:span 2}
.p-grille{width:80%;height:60%;background:radial-gradient(circle,#111 1.4px,transparent 1.6px) 0 0/7px 7px}
.p-knob{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#3a3a3d,#141416);box-shadow:0 3px 6px rgba(0,0,0,.6)}.p-sq{width:34px;height:34px;border-radius:7px;background:#3a3a3d;box-shadow:0 3px 6px rgba(0,0,0,.5)}
.p-btn{width:34px;height:34px;border-radius:50%;background:#1f1f21;display:grid;place-items:center;color:#bbb;box-shadow:0 2px 5px rgba(0,0,0,.6)}.p-btn.r::after{content:'';width:10px;height:10px;border-radius:50%;background:#ff4b2b}
.p-joy{width:70px;height:70px;border-radius:50%;background:#1a1a1c;display:grid;place-items:center;box-shadow:inset 0 2px 6px rgba(0,0,0,.8)}.p-joy::after{content:'';width:38px;height:38px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#9a9a9e,#5f5f63);box-shadow:0 4px 8px rgba(0,0,0,.6)}.p-joy.o::after{background:radial-gradient(circle at 40% 35%,#ff7a55,#e0401c)}

`;

/* ---------- Scroll runtime: shared by the preview and the exported site ---------- */
function RUNTIME(root, scroller){
  const win = !scroller || scroller === window; const sc = win ? window : scroller;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vh = () => win ? innerHeight : scroller.clientHeight;
  const top0 = () => win ? 0 : scroller.getBoundingClientRect().top;
  const clamp = (v,a=0,b=1) => Math.max(a, Math.min(b, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const $$ = s => Array.from(root.querySelectorAll(s));
  root.classList.add('live');
  const setVh = () => root.style.setProperty('--vh', vh() + 'px'); setVh();
  const counters = new WeakSet();
  function count(el){ if(counters.has(el)) return; counters.add(el); const n = parseFloat(el.dataset.count); if(isNaN(n) || reduce){ return; } const t0 = performance.now(), dec = (el.dataset.count.split('.')[1]||'').length; const step = now => { const t = clamp((now - t0) / 1200); el.textContent = (n * ease(t)).toFixed(dec); if(t < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  function frame(){
    const H = vh(), T = top0();
    for(const el of $$('[data-a]:not(.in),[data-sa]:not(.in)')){ const r = el.getBoundingClientRect(); if(r.top - T < H * .9 && r.bottom - T > 0) el.classList.add('in'); }
    for(const el of $$('[data-count]')){ const r = el.getBoundingClientRect(); if(r.top - T < H * .9) count(el); }
    if(!reduce) for(const el of $$('[data-par]')){ const r = el.getBoundingClientRect(); const c = r.top - T + r.height / 2 - H / 2; el.style.transform = `translate3d(0,${(-c * parseFloat(el.dataset.par)).toFixed(1)}px,0)`; }
    for(const ds of $$('.ds')){
      const r = ds.getBoundingClientRect(), n = +getComputedStyle(ds).getPropertyValue('--n') || 1;
      const p = clamp(-(r.top - T) / Math.max(1, r.height - H)); const pos = p * n * .9999; const i = Math.floor(pos), f = pos - i;
      ds.querySelectorAll('.ds-s').forEach((s, k) => {
        const on = k === i, nxt = k === i + 1; const fade = clamp((f - .78) / .22);
        s.style.opacity = on ? 1 : (nxt ? fade : 0); s.style.zIndex = nxt ? 2 : (on ? 1 : 0);
        if(reduce) return; const lf = on ? f : (nxt ? 0 : 0);
        const t = s.querySelector('.ds-t'), pl = s.querySelector('.ds-p'), cu = s.querySelector('.ds-c');
        if(t) t.style.transform = `translateY(${(lf * -10).toFixed(2)}%) scale(${(1.28 - .28 * ease(clamp(lf * 1.6))).toFixed(3)})`;
        if(pl) pl.style.transform = `scale(${(1.1 - .1 * lf).toFixed(3)})`;
        if(cu) cu.style.transform = `translateY(${(lf * -2.5).toFixed(2)}%) scale(${(1.06 - .04 * lf).toFixed(3)})`;
      });
      ds.querySelectorAll('.ds-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
    }
    for(const pt of $$('.pt')){
      const r = pt.getBoundingClientRect(), steps = pt.querySelectorAll('.pt-step'), n = steps.length;
      const p = clamp(-(r.top - T) / Math.max(1, r.height - H)); const pos = p * n * .9999, i = Math.floor(pos), f = pos - i;
      steps.forEach((s, k) => s.classList.toggle('on', k === i));
      const imgs = pt.querySelectorAll('.pt-phone img'); imgs.forEach((im, k) => im.classList.toggle('on', k === Math.min(i, imgs.length - 1)));
      const ph = pt.querySelector('.pt-phone'); if(ph && !reduce){ const y = -22 + 44 * p, end = i === n - 1; ph.style.transform = `rotateY(${(end ? 18 : y + Math.sin(f * Math.PI) * 6).toFixed(1)}deg) rotateX(${(6 - 4 * Math.sin(f * Math.PI)).toFixed(1)}deg) translateY(${(Math.sin(f * Math.PI) * -12).toFixed(1)}px)`; }
      const b = pt.querySelector('.pt-count b'); if(b) b.textContent = String(Math.min(i + 1, n - 1)).padStart(2, '0'); const u = pt.querySelector('.pt-count u'); if(u) u.style.width = (p * 100).toFixed(1) + '%';
    }
    const docH = win ? document.documentElement.scrollHeight : scroller.scrollHeight, st = win ? scrollY : scroller.scrollTop;
    for(const b of $$('[data-progress]')) b.style.width = `calc((100% - 44px) * ${clamp(st / Math.max(1, docH - H)).toFixed(4)})`;
  }
  let raf = 0; const req = () => { if(!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); };
  const onRes = () => { setVh(); req(); };
  sc.addEventListener('scroll', req, {passive:true}); addEventListener('resize', onRes);
  const cars = $$('.e-car').map(c => { const imgs = c.querySelectorAll('img'), dots = c.querySelectorAll('.e-dots i'); let i = 0; const go = d => { i = (i + d + imgs.length) % imgs.length; imgs.forEach((m, k) => m.classList.toggle('on', k === i)); dots.forEach((m, k) => m.classList.toggle('on', k === i)); }; c._go = go; return reduce || imgs.length < 2 ? 0 : setInterval(() => { if(!c.matches(':hover')) go(1); }, (+c.dataset.int || 3) * 1000); });
  const onClick = e => {
    const bu = e.target.closest('[data-burger]'); if(bu){ bu.closest('.nv').classList.toggle('open'); return; }
    const nl = e.target.closest('.nv.open .nv-links a'); if(nl) nl.closest('.nv').classList.remove('open');
    const nav = e.target.closest('.e-nav'); if(nav){ nav.parentNode._go(nav.classList.contains('next') ? 1 : -1); return; }
    const vid = e.target.closest('.e-video'); if(vid && !vid.querySelector('iframe,video')){ const u = vid.dataset.url || ''; let m;
      if((m = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/))) vid.insertAdjacentHTML('beforeend', `<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Video"></iframe>`);
      else if((m = u.match(/vimeo\.com\/(\d+)/))) vid.insertAdjacentHTML('beforeend', `<iframe src="https://player.vimeo.com/video/${m[1]}?autoplay=1" allow="autoplay; fullscreen" allowfullscreen title="Video"></iframe>`);
      else if(/\.(mp4|webm)(\?|$)/i.test(u) || /^data:video/.test(u)){ const v = document.createElement('video'); v.src = u; v.controls = true; v.autoplay = true; v.playsInline = true; vid.append(v); }
      return; }
    const car = e.target.closest('[data-car]'); if(car){ const c = car.closest('.sec').querySelector('.car'); c.scrollBy({left:(+car.dataset.car) * c.clientWidth * .8, behavior:'smooth'}); return; }
    const pv = e.target.closest('[data-pv]'); if(pv){ const box = pv.closest('.pv'); box.querySelectorAll('.pv-main img,.pv-th button').forEach(x => x.classList.remove('on')); box.querySelectorAll('.pv-main img')[+pv.dataset.pv].classList.add('on'); pv.classList.add('on'); return; }
    const add = e.target.closest('[data-add]'); if(add){ add.classList.add('added'); add.textContent = 'Added'; root.querySelectorAll('[data-cart]').forEach(c => c.textContent = +c.textContent + 1); return; }
    const fol = e.target.closest('[data-follow]'); if(fol){ fol.classList.toggle('ghost'); fol.dataset.t = fol.dataset.t || fol.textContent; fol.textContent = fol.classList.contains('ghost') ? 'Following' : fol.dataset.t; return; }
    const chip = e.target.closest('.chips button,.tabs a'); if(chip){ e.preventDefault(); chip.parentNode.querySelectorAll('.on').forEach(x => x.classList.remove('on')); chip.classList.add('on'); return; }
    const op = e.target.closest('.pv-opts button'); if(op){ op.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === op)); return; }
    const dot = e.target.closest('[data-ds-dot]'); if(dot){ const ds = dot.closest('.ds'); const r = ds.getBoundingClientRect(), n = ds.querySelectorAll('.ds-s').length; const y = (win ? scrollY : scroller.scrollTop) + r.top - top0() + (+dot.dataset.dsDot + .3) / n * (r.height - vh()); sc.scrollTo({top:y, behavior:'smooth'}); return; }
    const a = e.target.closest('a[href^="#"]'); if(a && a.getAttribute('href').length > 1){ const t = root.querySelector(a.getAttribute('href').replace(/[^#\w-]/g, '')); if(t){ e.preventDefault(); const y = (win ? scrollY : scroller.scrollTop) + t.getBoundingClientRect().top - top0() - 70; sc.scrollTo({top:y, behavior:reduce ? 'auto' : 'smooth'}); } else e.preventDefault(); }
  };
  const onSubmit = e => { const f = e.target.closest('[data-form]'); if(!f) return; e.preventDefault(); let m = f.parentNode.querySelector('.jf-ok'); if(!m){ m = document.createElement('p'); m.className = 'jf-ok'; f.after(m); } m.textContent = 'Thanks, you are on the list. (Demo: nothing was sent.)'; f.reset(); };
  root.addEventListener('click', onClick); root.addEventListener('submit', onSubmit);
  frame(); setTimeout(frame, 300);
  return () => { cars.forEach(t => t && clearInterval(t)); sc.removeEventListener('scroll', req); removeEventListener('resize', onRes); root.removeEventListener('click', onClick); root.removeEventListener('submit', onSubmit); };
}

/* ---------- Templates: whole pages to start from (Canva-style) ---------- */
const S = (type, over={}, elements=[]) => ({id:uid('s'), type, props:Object.assign(clone(SECTIONS[type].props), over), anim:'none', elements});
let zc = 1; const E = (kind, x, y, over={}, anim) => ({id:uid('e'), kind, x, y, w:over.w||ELEMENTS[kind].w, h:over.h||ELEMENTS[kind].h, z:zc++, props:Object.assign(clone(ELEMENTS[kind].props), over.p||{}), anim:anim||{type:'none'}});
const TEMPLATES = {
  ridanza:{name:'App launch', desc:'Depth hero, scroll scenes, 3D phone tour, features, FAQ', theme:'night', font:'ridanza',
    build:()=>[S('nav'),S('heroSplit'),S('depthStage'),S('phoneTour'),Object.assign(S('tiles'),{anchor:'features'}),S('stats'),Object.assign(S('splitCards'),{anchor:'about'}),S('quotes'),Object.assign(S('join'),{anchor:'join'}),Object.assign(S('faq'),{anchor:'faq'}),S('finalCta'),S('footer')]},
  product:{name:'Product page', desc:'Layered parallax hero, product view, carousel, sign-up', theme:'ember', font:'archivo',
    build:()=>[S('nav',{links:[{label:'Product',href:'#product'},{label:'Gallery',href:'#gallery'},{label:'FAQ',href:'#faq'}],cta:'Buy now',ctaHref:'#product'}),S('heroLayers'),Object.assign(S('product'),{anchor:'product'}),Object.assign(S('carousel'),{anchor:'gallery'}),S('photoTiles'),Object.assign(S('faq'),{anchor:'faq'}),S('footer')]},
  dashboard:{name:'Neon dashboard', desc:'Dark data look with glowing accents: hero, key numbers, features, reviews', theme:'neon', font:'dash',
    build:()=>[S('nav',{links:[{label:'Overview',href:'#overview'},{label:'Features',href:'#features'},{label:'Pricing',href:'#pricing'}],cta:'Start free',ctaHref:'#join'}),
      S('heroSplit',{eyebrow:'Your product · Live data',line1:'Your numbers,',line2:'at a glance.',lede:'Describe what your dashboard or service tracks, and who it helps. Replace this with your own words.',cta1:'Start free',cta2:'See a demo',word:'',cut:'',chip:'Live · Updated just now',mini:'',bg:'',plate:a('phones')}),
      Object.assign(S('stats',{items:[{num:'8097',unit:'usd',text:'your monthly figure'},{num:'312',unit:'k',text:'your yearly figure'},{num:'19',unit:'%',text:'your growth figure'},{num:'3',unit:'regions',text:'where you work'}]}),{anchor:'overview'}),
      Object.assign(S('tiles',{kicker:'Features',title:'What your product does'}),{anchor:'features'}),S('splitCards'),S('quotes'),Object.assign(S('join',{title:'Get early access'}),{anchor:'join'}),S('footer')]},
  retro:{name:'Retro products', desc:'Warm off-white and orange, like classic home electronics: shop, perks, collections', theme:'retro', font:'retro',
    build:()=>[S('announce'),S('nav',{links:[{label:'Shop',href:'#shop'},{label:'Collections',href:'#collections'},{label:'FAQ',href:'#faq'}],cta:'',search:true,cart:true}),
      S('heroSplit',{eyebrow:'Your shop · New collection',line1:'Simple things,',line2:'made well.',lede:'Describe your products in a sentence or two: what makes them simple, useful and built to last.',cta1:'Shop now',cta1Href:'#shop',cta2:'Our story',cta2Href:'#about',word:'',cut:'',chip:'Ships in 2 to 3 days',mini:'',bg:'',plate:a('forest')}),
      S('perks'),Object.assign(S('productGrid'),{anchor:'shop'}),Object.assign(S('photoTiles',{kicker:'Collections',title:'Shop by collection'}),{anchor:'collections'}),Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'10% off your first order',button:'Get the code'}),S('footer')]},
  studio:{name:'Studio gear', desc:'Light grey hardware panel look with dark screens: product view, video, specs', theme:'panel', font:'panel',
    build:()=>[S('nav',{links:[{label:'Product',href:'#product'},{label:'Video',href:'#video'},{label:'Specs',href:'#specs'}],cta:'Pre-order',ctaHref:'#product'}),
      S('heroSplit',{eyebrow:'Model 01 · Your product line',line1:'Your product',line2:'name here.',lede:'One or two sentences about the sound, feel or craft of what you make.',cta1:'Pre-order',cta1Href:'#product',cta2:'Watch the film',cta2Href:'#video',word:'',cut:'',chip:'Now playing · Your track',mini:'',bg:'',plate:a('phones')}),
      Object.assign(S('product'),{anchor:'product'}),Object.assign(S('videoFeature'),{anchor:'video'}),Object.assign(S('tiles',{kicker:'Specs',title:'What is inside'}),{anchor:'specs'}),S('stats'),S('faq'),S('finalCta'),S('footer')]},
  pixelAgent:{name:'Pixel AI agent', desc:'Mono pixel type, scan-line picture, features, how it works, pricing questions', theme:'mono', font:'pixel',
    build:()=>[S('nav',{logo:'YOUR AGENT',links:[{label:'Features',href:'#features'},{label:'How it works',href:'#how'},{label:'Pricing',href:'#faq'},{label:'Contact',href:'#join'}],cta:'',mobile:'menu'}),
      S('statement',{layout:'pixel',fx:'scan',small:'',kicker:'',title:'Your AI\nagent',text:'Your personal assistant: say in one line what it helps people do. Replace this with your own words.',cta1:'Get started',cta2:'See how it works',cta2Href:'#how',img:a('heroPhoto'),stats:[]}),
      Object.assign(S('tiles',{kicker:'Features',title:'What your agent does'}),{anchor:'features'}),
      Object.assign(S('bento',{kicker:'How it works',title:'Three steps,',title2:'no setup',items:[{size:'small',look:'dark',visual:'number',title:'Connect your tools',text:'',num:'01',img:'',href:''},{size:'small',look:'card',visual:'number',title:'Tell it what you need',text:'',num:'02',img:'',href:''},{size:'small',look:'card',visual:'number',title:'Get it done',text:'',num:'03',img:'',href:''}]}),{anchor:'how'}),
      S('stats'),Object.assign(S('faq'),{anchor:'faq'}),Object.assign(S('join',{title:'Try your agent free'}),{anchor:'join'}),S('footer',{logo:'YOUR AGENT'})]},
  pixelAgency:{name:'Pixel agency', desc:'Three-column hero with a pixel-mosaic picture, partner strip, services and results', theme:'agency', font:'pixelsans',
    build:()=>[S('nav',{logo:'YOUR AGENCY',links:[{label:'1 / About',href:'#about'},{label:'2 / Services',href:'#services'},{label:'3 / Clients',href:'#clients'},{label:'4 / Contact',href:'#join'}],cta:'Sign in',mobile:'drawer'}),
      S('statement',{layout:'trio',fx:'pixel',small:'',kicker:'',title:'Your bold\nstatement',title2:'For your\nkind of\ngrowth',text:'Bridge the gap between what you do and who needs it. Replace this with your own words.',cta1:'Join our network',cta2:'Contact us',cta2Href:'#join',img:a('s5'),stats:[]}),
      Object.assign(S('tiles',{kicker:'Services',title:'What we do'}),{anchor:'services'}),Object.assign(S('stats'),{anchor:'clients'}),S('quotes'),Object.assign(S('join',{title:'Start a project'}),{anchor:'join'}),S('footer',{logo:'YOUR AGENCY'})]},
  tradeBento:{name:'Trading bento', desc:'Dark lime bento hero: big photo card, accent card with a wave, about card and a growth chart', theme:'limeDark', font:'urbanist',
    build:()=>[S('nav',{logo:'YOUR BRAND',links:[{label:'Home',href:'#'},{label:'Services',href:'#services'},{label:'Contact',href:'#join'},{label:'FAQ',href:'#faq'}],cta:'Sign up',mobile:'menu'}),
      S('bento',{cols:'4',kicker:'',title:'',title2:'',items:[{size:'big',look:'image',visual:'globe',title:'Unlock new opportunities for your business',text:'',num:'',img:a('s4'),href:'#services'},{size:'wide',look:'accent',visual:'wave',title:'',text:'',num:'Trade',img:'',href:''},{size:'small',look:'image',visual:'none',title:'About us',text:'',num:'',img:a('topoCard'),href:'#about'},{size:'small',look:'card',visual:'chart',title:'',text:'',num:'+32.17%',img:'',href:''}]}),
      Object.assign(S('tiles',{kicker:'Services',title:'What you can do with us'}),{anchor:'services'}),S('stats'),Object.assign(S('splitCards'),{anchor:'about'}),Object.assign(S('faq'),{anchor:'faq'}),Object.assign(S('join',{title:'Open your account'}),{anchor:'join'}),S('footer')]},
  aiProduct:{name:'AI product', desc:'Silver hero with wide type, notched picture and a stats pill, then features and reviews', theme:'silver', font:'wide',
    build:()=>[S('nav',{logo:'Logo',links:[{label:'Product',href:'#features'},{label:'Solutions',href:'#solutions'},{label:'Resources',href:'#faq'},{label:'Pricing',href:'#join'}],cta:'Start building',mobile:'menu'}),
      S('statement',{layout:'split',fx:'notch',small:'Your product category for your audience',kicker:'Build smarter products powered by',title:'Your big\nidea',text:'Turn complex work into simple experiences. Say who it is for and what changes for them. Replace this with your own words.',cta1:'Start building',cta2:'Book a demo',img:a('scrMap3d')}),
      Object.assign(S('tiles',{kicker:'Features',title:'What your product does'}),{anchor:'features'}),Object.assign(S('splitCards',{kicker:'Solutions'}),{anchor:'solutions'}),S('quotes'),Object.assign(S('faq'),{anchor:'faq'}),Object.assign(S('finalCta'),{anchor:'join'}),S('footer')]},
  benefits:{name:'Bento benefits', desc:'Dark page built around a bento grid of benefits with charts, chat, avatars and app icons', theme:'limeDark', font:'urbanist',
    build:()=>[S('nav',{links:[{label:'Benefits',href:'#benefits'},{label:'Pricing',href:'#join'},{label:'FAQ',href:'#faq'}],cta:'Get started',mobile:'menu'}),
      S('statement',{layout:'split',fx:'plain',small:'',kicker:'',title:'Your creative\npartner',text:'Say what you offer and how fast you deliver it. Replace this with your own words.',cta1:'Get started',cta2:'See benefits',cta2Href:'#benefits',img:a('s1'),stats:[{num:'48h',label:'your first stat'},{num:'100+',label:'your second stat'},{num:'5.0',label:'your third stat'}]}),
      Object.assign(S('bento'),{anchor:'benefits'}),S('quotes'),Object.assign(S('faq'),{anchor:'faq'}),Object.assign(S('join',{title:'Start today'}),{anchor:'join'}),S('footer')]},
  workspace:{name:'Project dashboard', desc:'Sage and lime widgets: project progress, meetings calendar, roadmap, efficiency chart', theme:'sage', font:'inter',
    build:()=>[S('nav',{links:[{label:'Product',href:'#widgets'},{label:'Teams',href:'#features'},{label:'Pricing',href:'#join'}],cta:'Try it free',mobile:'tabs'}),
      S('statement',{layout:'split',fx:'notch',small:'',kicker:'Your workspace',title:'Every project\nin one place',text:'Plan, track and deliver with your team. Replace this with your own words.',cta1:'Try it free',cta2:'Watch the tour',img:a('phones'),stats:[{num:'34%',label:'your first stat'},{num:'645h',label:'your second stat'},{num:'+40%',label:'your third stat'}]}),
      Object.assign(S('bento',{kicker:'Widgets',title:'Your projects,',title2:'at a glance',items:[{size:'wide',look:'accent',visual:'progress',title:'Your project name',text:'Industry: your industry',num:'34%',img:'',href:''},{size:'small',look:'card',visual:'days',title:'Upcoming meetings',text:'3 calls this week',num:'',img:'',href:''},{size:'wide',look:'card',visual:'roadmap',title:'Project roadmap',text:'',num:'Intro 100, Audit 59, Research 75',img:'',href:''},{size:'small',look:'dark',visual:'line',title:'Efficiency',text:'This month',num:'+40%',img:'',href:''},{size:'small',look:'card',visual:'number',title:'Total project time',text:'',num:'645 h',img:'',href:''},{size:'small',look:'image',visual:'none',title:'Your smart assistant',text:'',num:'',img:a('s2'),href:'#'}]}),{anchor:'widgets'}),
      Object.assign(S('tiles',{kicker:'For teams',title:'Built for the way you work'}),{anchor:'features'}),Object.assign(S('join',{title:'Start your first project'}),{anchor:'join'}),S('footer')]},
  salesApp:{name:'Sales app', desc:'App landing page with two phone screens of a lime sales dashboard', theme:'limeLight', font:'urbanist',
    build:()=>[S('nav',{links:[{label:'App',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Get the app',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your sales app',title:'See your sales at a glance',screens:[{kind:'sales',title:'Sales analysis',sub:'$44,357 more than last month',a:'Purchase orders',b:'Gross profit',c:'$177,349.50',d:'Net profit',e:'$331,224.74'},{kind:'tasks',title:'Good morning',sub:'Your workspace',a:'Monthly target',b:'$48,200',c:'Orders today',d:'128'}]}),{anchor:'app'}),
      Object.assign(S('bento',{kicker:'Features',title:'Everything you track,',title2:'in your pocket',items:[{size:'wide',look:'accent',visual:'bars',title:'Live revenue',text:'',num:'This month',img:'',href:''},{size:'small',look:'dark',visual:'number',title:'Orders sent',text:'',num:'2,481',img:'',href:''},{size:'small',look:'card',visual:'progress',title:'Monthly goal',text:'',num:'72%',img:'',href:''},{size:'wide',look:'card',visual:'line',title:'Profit trend',text:'',num:'',img:'',href:''}]}),{anchor:'features'}),
      S('stats'),Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Get early access'}),S('footer')]},
  chatApp:{name:'AI chat app', desc:'Violet and blue chat screens: greeting, suggestions, answer view and prompt bar', theme:'violet', font:'inter',
    build:()=>[S('nav',{links:[{label:'App',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Download',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your assistant',title:'Ask anything, anywhere',screens:[{kind:'chat',title:'Hello there,',sub:'how can I help you?',a:'Your assistant',b:'Suggest places to see on an upcoming trip',c:'Find the nearest store',d:'Enter a prompt here',e:''},{kind:'answer',title:'',sub:'',a:'What is (a+b)²?',b:'Your assistant',c:'(a+b)² = a² + 2ab + b²',d:'Enter a prompt here',e:''}]}),{anchor:'app'}),
      Object.assign(S('tiles',{kicker:'Features',title:'Built to help'}),{anchor:'features'}),S('quotes'),Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Join the waitlist'}),S('footer')]},
  voiceApp:{name:'Voice assistant', desc:'Afterglow purple: glowing orb voice screen and chat screen', theme:'afterglow', font:'inter',
    build:()=>[S('nav',{links:[{label:'Voice',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Try it',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'left',kicker:'Voice and chat',title:'Talk to your assistant',screens:[{kind:'voice',title:'Your assistant 1.0',sub:'What do you think?',a:'Write a short line here,\nthe assistant reads it\nback in its own voice.',b:'Listening',c:'',d:'',e:''},{kind:'answer',title:'Chat',sub:'',a:'Can you change my schedule?',b:'Your assistant',c:'Yes, of course. Follow the link and we will continue there.',d:'Enter message',e:''}]}),{anchor:'app'}),
      Object.assign(S('bento',{kicker:'Features',title:'A voice that',title2:'understands',items:[{size:'tall',look:'card',visual:'orb',title:'Natural voice',text:'Speak the way you talk.',num:'',img:'',href:''},{size:'small',look:'accent',visual:'none',title:'Works offline',text:'Your words stay on your phone.',num:'',img:'',href:''},{size:'small',look:'card',visual:'chat',title:'Picks up where you left off',text:'',num:'Shall we continue?',img:'',href:''}]}),{anchor:'features'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Get early access'}),S('footer')]},
  weatherApp:{name:'Weather app', desc:'Glassy gradient weather screen with hourly cards and a floating tab bar', theme:'sunrise', font:'nunito',
    build:()=>[S('nav',{links:[{label:'Today',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Get the app',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your weather app',title:'Know the sky before you step out',screens:[{kind:'weather',title:'Your city',sub:'Wednesday, Sep 25',a:'24°',b:'Max 27° · Min 23°',c:'Your city, City two, City three',d:'12:00 23°, 13:00 24°, 14:00 27°',e:''}]}),{anchor:'app'}),
      Object.assign(S('tiles',{kicker:'Features',title:'Weather, made simple',tiles:[{icon:'cloud-sun',title:'Hour by hour',text:'Describe this feature in one line.'},{icon:'map-pin',title:'Every city you love',text:'Describe this feature in one line.'},{icon:'bell',title:'Rain alerts',text:'Describe this feature in one line.'}]}),{anchor:'features'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Get the forecast first'}),S('footer')]},
  smartHome:{name:'Smart home', desc:'Dark soft-shadow home control: thermostat dial, device tiles, energy and toggles', theme:'smarthome', font:'poppins',
    build:()=>[S('nav',{links:[{label:'App',href:'#app'},{label:'Devices',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Get the app',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your smart home',title:'Your whole home in one app',screens:[{kind:'home',title:'Living room',sub:'Temperature',a:'AC, Light, Climate',b:'20°',c:'69 m²',d:'First floor',e:'46 m'},{kind:'rooms',title:'Hey there',sub:'Manage your home',a:'23° / 13°',b:'15.2 kWh',c:'Light, Climate',d:'',e:''}]}),{anchor:'app'}),
      Object.assign(S('bento',{kicker:'Devices',title:'Everything at home,',title2:'one tap away',items:[{size:'tall',look:'card',visual:'dial',title:'Climate',text:'Set the perfect temperature.',num:'20°',img:'',href:''},{size:'small',look:'accent',visual:'number',title:'Energy today',text:'',num:'15.2 kWh',img:'',href:''},{size:'small',look:'card',visual:'progress',title:'Battery',text:'',num:'80%',img:'',href:''},{size:'wide',look:'card',visual:'bars',title:'Weekly use',text:'',num:'',img:'',href:''}]}),{anchor:'features'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Get the app'}),S('footer')]},
  alarmApp:{name:'Alarm clock app', desc:'Green LCD alarm clock: big segment digits, tape dial, alarm card and a time picker', theme:'lcd', font:'lcd',
    build:()=>[S('nav',{logo:'YOUR APP',links:[{label:'App',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Get the app',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your alarm app',title:'Wake up the way you like',text:'Say what makes your alarm different. Replace this with your own words.',cta1:'Get the app',cta2:'See features',screens:[{kind:'clock',title:'09:40',sub:'The next alarm in 19 min',a:'09:50',b:'Your song · Your artist',c:'MON,TUE,WED,THU,FRI,SAT,SUN',d:'9:41',e:''},{kind:'picker',title:'09:50',sub:'Choose time',a:'Sound, Wake up',b:'Snooze, Every 10 min',c:'Repeat, No',d:'',e:''}]}),{anchor:'app'}),
      Object.assign(S('tiles',{kicker:'Features',title:'Everything an alarm should do',tiles:[{icon:'alarm-clock',title:'Smart alarms',text:'Describe this feature in one line.'},{icon:'music',title:'Wake to your music',text:'Describe this feature in one line.'},{icon:'bell',title:'Gentle snooze',text:'Describe this feature in one line.'}]}),{anchor:'features'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Never miss a morning'}),S('footer')]},
  questApp:{name:'Quest tracker', desc:'Gaming: daily quest grids, streaks and a colourful year recap on black', theme:'questNeon', font:'dmsans',
    build:()=>[S('nav',{logo:'YOUR APP',links:[{label:'App',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Get the app',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your game companion',title:'Level up every single day',text:'Track daily quests, streaks and wins with your squad. Replace this with your own words.',cta1:'Get the app',cta2:'See features',screens:[{kind:'quests',title:'Daily quests',sub:'',a:'Win 3 matches, Log in daily, Play 20 min, Build a base, Stay calm, Team up',b:'',c:'',d:'',e:''},{kind:'recap',title:'2026 Recap',sub:'Share',a:'Best rank',b:'Total wins',c:'366',d:'',e:''}]}),{anchor:'app'}),
      Object.assign(S('tiles',{kicker:'Features',title:'Built for players',tiles:[{icon:'trophy',title:'Daily quests',text:'Describe this feature in one line.'},{icon:'flame',title:'Win streaks',text:'Describe this feature in one line.'},{icon:'users',title:'Squad goals',text:'Describe this feature in one line.'}]}),{anchor:'features'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Start your streak'}),S('footer')]},
  adventureGame:{name:'Adventure game', desc:'Gaming: night-sky adventure hub with rewards, worlds and a level screen in navy and orange', theme:'nightQuest', font:'poppins',
    build:()=>[S('nav',{logo:'YOUR APP',links:[{label:'App',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Get the app',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your adventure game',title:'A new world every night',text:'Explore worlds, collect rewards and play with friends. Replace this with your own words.',cta1:'Get the app',cta2:'See features',screens:[{kind:'quest',title:'Adventure hub',sub:'Daily rewards',a:'Player one',b:'150',c:'60',d:'',e:''},{kind:'level',title:'Moon valley',sub:'Level 12 · World two',a:'Player one',b:'Play',c:'',d:'',e:'Easy, 3 players, Co-op'}]}),{anchor:'app'}),
      Object.assign(S('tiles',{kicker:'Features',title:'Made to explore',tiles:[{icon:'map',title:'Open worlds',text:'Describe this feature in one line.'},{icon:'gift',title:'Daily rewards',text:'Describe this feature in one line.'},{icon:'users',title:'Play with friends',text:'Describe this feature in one line.'}]}),{anchor:'features'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Join the adventure'}),S('footer')]},
  gameWallet:{name:'Game wallet', desc:'Gaming: coin wallet with balance card, recent purchases and a send-coins keypad in black and lime', theme:'coinLime', font:'urbanist',
    build:()=>[S('nav',{logo:'YOUR APP',links:[{label:'App',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Get the app',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your game wallet',title:'All your coins in one place',text:'Top up, send coins to friends and track every purchase. Replace this with your own words.',cta1:'Get the app',cta2:'See features',screens:[{kind:'wallet',title:'Home',sub:'+$4,560.50 this season',a:'$6,324.49',b:'Withdraw, Top up, Exchange',c:'Season pass -26.81, Skin pack -100.00, Prize payout +250.00',d:'',e:''},{kind:'keypad',title:'$6,324.49',sub:'Send coins',a:'Add, Sam, Ria, Jo, Vi',b:'$50, $100, $500, $1000',c:'Send coins',d:'',e:''}]}),{anchor:'app'}),
      Object.assign(S('tiles',{kicker:'Features',title:'Safe and simple',tiles:[{icon:'wallet',title:'One wallet',text:'Describe this feature in one line.'},{icon:'send',title:'Send to friends',text:'Describe this feature in one line.'},{icon:'shield-check',title:'Secure payments',text:'Describe this feature in one line.'}]}),{anchor:'features'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Get your wallet'}),S('footer')]},
  gamePad:{name:'Game controller', desc:'Gaming: hardware-style control pad with knobs, joysticks and big time display', theme:'padDark', font:'grotesk',
    build:()=>[S('nav',{logo:'YOUR APP',links:[{label:'App',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Get the app',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your controller app',title:'Every button, right in your hand',text:'Turn your phone into a game pad. Replace this with your own words.',cta1:'Get the app',cta2:'See features',screens:[{kind:'pad',title:'18:18',sub:'Sunday, August 18',a:'Ready, player one',b:'',c:'',d:'',e:''}]}),{anchor:'app'}),
      Object.assign(S('tiles',{kicker:'Features',title:'Feels like hardware',tiles:[{icon:'gamepad-2',title:'Twin sticks',text:'Describe this feature in one line.'},{icon:'sliders-horizontal',title:'Custom layouts',text:'Describe this feature in one line.'},{icon:'zap',title:'Low latency',text:'Describe this feature in one line.'}]}),{anchor:'features'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Grab the controller'}),S('footer')]},
  workoutApp:{name:'Workout app', desc:'Sports: black and volt training app with a big minute count and an exercise timer', theme:'volt', font:'archivo',
    build:()=>[S('nav',{logo:'YOUR APP',links:[{label:'App',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Get the app',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your training app',title:'Five minutes. Every day.',text:'Short workouts that fit any day. Replace this with your own words.',cta1:'Get the app',cta2:'See features',screens:[{kind:'workout',title:'Today',sub:'Thursday',a:'Warm-up · 5 moves',b:'5',c:'Legs, core and a quick sprint. No equipment.',d:'Start',e:'3 days in a row, 12 minutes this week, 9 workouts'},{kind:'timer',title:'24',sub:'Drive the knees high and keep your arms loose.',a:'High knees',b:'Pause',c:'Skip',d:'',e:''}]}),{anchor:'app'}),
      Object.assign(S('tiles',{kicker:'Features',title:'Train smarter',tiles:[{icon:'timer',title:'Quick sessions',text:'Describe this feature in one line.'},{icon:'chart-line',title:'Track progress',text:'Describe this feature in one line.'},{icon:'flame',title:'Streaks',text:'Describe this feature in one line.'}]}),{anchor:'features'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Start training'}),S('footer')]},
  matchDay:{name:'Match day', desc:'Sports: big condensed match clock and score lock screen in concrete grey', theme:'matchday', font:'oswald',
    build:()=>[S('nav',{logo:'YOUR APP',links:[{label:'App',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Get the app',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your team app',title:'Never miss a kick-off',text:'Live scores, match times and team news on your lock screen. Replace this with your own words.',cta1:'Get the app',cta2:'See features',screens:[{kind:'lock',title:'12:58',sub:'WED 09 · MATCH DAY',a:'MATCH DAY',b:'YOUR TEAM',c:'Game on.',d:'28',e:''},{kind:'lock',title:'2-1',sub:'FULL TIME · HOME vs AWAY',a:'YOU WON',b:'YOUR TEAM',c:'Next match Sat.',d:'3',e:''}]}),{anchor:'app'}),
      Object.assign(S('tiles',{kicker:'Features',title:'Live on your phone',tiles:[{icon:'clock',title:'Kick-off times',text:'Describe this feature in one line.'},{icon:'trophy',title:'Live scores',text:'Describe this feature in one line.'},{icon:'bell',title:'Goal alerts',text:'Describe this feature in one line.'}]}),{anchor:'features'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Follow your team'}),S('footer')]},
  fashionShop:{name:'Fashion shop', desc:'Fashion: clean white shop with product grid, filters and a product page with sizes and cart', theme:'atelier', font:'editorial',
    build:()=>[S('nav',{logo:'YOUR APP',links:[{label:'App',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Get the app',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your fashion shop',title:'Tailored trends, handpicked for you',text:'Your latest collections in a calm, simple shop. Replace this with your own words.',cta1:'Get the app',cta2:'See features',screens:[{kind:'shop',title:'Tailored trends,',sub:'Handpicked for you.',a:'Your name',b:'',c:'All, Women, Men, Kids',d:'Black crop top, Soft sweater, Street jacket, Evening dress',e:'$45, $85, $195, $145'},{kind:'product',title:'Black crop top',sub:'(4.5/5 · 256 reviews)',a:'$45',b:'XS,S,M,L,XL,XXL',c:'Add to cart',d:'',e:''}]}),{anchor:'app'}),
      Object.assign(S('tiles',{kicker:'Features',title:'Shop with ease',tiles:[{icon:'shirt',title:'New arrivals',text:'Describe this feature in one line.'},{icon:'truck',title:'Fast delivery',text:'Describe this feature in one line.'},{icon:'rotate-ccw',title:'Easy returns',text:'Describe this feature in one line.'}]}),{anchor:'features'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Shop the collection'}),S('footer')]},
  techwearDrop:{name:'Techwear drop', desc:'Fashion: violet techwear store with collection cards, size picker and buy button', theme:'techwear', font:'wide',
    build:()=>[S('nav',{logo:'YOUR APP',links:[{label:'App',href:'#app'},{label:'Features',href:'#features'},{label:'FAQ',href:'#faq'}],cta:'Get the app',mobile:'off'}),
      Object.assign(S('appShow',{phoneView:'app screen',side:'right',kicker:'Your streetwear label',title:'New wave techwear',text:'Limited drops for the city. Replace this with your own words.',cta1:'Get the app',cta2:'See features',screens:[{kind:'drop',title:'New wave techwear',sub:'',a:'New releases, Most viewed',b:'The winter puffer',c:'Rain shell',d:'',e:''},{kind:'item',title:'Cutting edge poncho',sub:'',a:'40,42,44,46',b:'Try this wear',c:'$500',d:'Buy now',e:''}]}),{anchor:'app'}),
      Object.assign(S('tiles',{kicker:'Features',title:'Built for the street',tiles:[{icon:'cloud-rain',title:'Weatherproof',text:'Describe this feature in one line.'},{icon:'sparkles',title:'Limited drops',text:'Describe this feature in one line.'},{icon:'truck',title:'Free shipping',text:'Describe this feature in one line.'}]}),{anchor:'features'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('join',{title:'Get the next drop'}),S('footer')]},
  uiKit:{name:'Design system', desc:'Coral and teal component board: buttons, inputs, toggles, calendar, toast, table and cards', theme:'coral', font:'inter',
    build:()=>[S('nav',{links:[{label:'Components',href:'#kit'},{label:'Patterns',href:'#patterns'},{label:'Docs',href:'#faq'}],cta:'Get the kit',mobile:'menu'}),
      S('statement',{layout:'split',fx:'notch',small:'',kicker:'Your design system',title:'One kit,\nevery screen',text:'Tokens, components and patterns your team can build with. Replace this with your own words.',cta1:'Get the kit',cta2:'Read the docs',img:a('topoBlue'),stats:[{num:'60+',label:'components'},{num:'12',label:'patterns'},{num:'2',label:'themes'}]}),
      Object.assign(S('kit'),{anchor:'kit'}),Object.assign(S('bento',{kicker:'Patterns',title:'Navigation',title2:'patterns',items:[{size:'small',look:'card',visual:'apps',title:'Card menu',text:'',num:'',img:'',href:''},{size:'small',look:'accent',visual:'none',title:'Side drawer',text:'Slides in from the side.',num:'',img:'',href:''},{size:'small',look:'card',visual:'days',title:'Tab bar',text:'',num:'',img:'',href:''}]}),{anchor:'patterns'}),
      Object.assign(S('faq'),{anchor:'faq'}),S('footer')]},
  club:{name:'Club or community', desc:'Light and simple: free-form intro canvas, photo tiles, sign-up', theme:'glacier', font:'grotesk',
    build:()=>[S('nav',{logo:'Your Club',links:[{label:'Events',href:'#events'},{label:'Join',href:'#join'}],cta:'Join us',ctaHref:'#join'}),
      S('blank',{height:620,color:'bg'},[E('heading',60,120,{w:620,p:{text:'Your club headline',fs:84}},{type:'rise'}),E('text',60,330,{w:480,p:{text:'Say who your club is for, when you meet and what members get. Replace this with your own words.',fs:20}},{type:'rise',delay:.1}),E('button',60,450,{p:{text:'See the next event',href:'#events'}},{type:'rise',delay:.2}),E('shape',700,70,{w:440,h:480,p:{fill:'accent',radius:200}}),E('depth',760,40,{w:330,h:520,p:{word:'Club'}},{type:'zoom'}),E('badge',650,470,{w:250,p:{text:'Next event · Your date'}},{type:'pop',delay:.3})]),
      Object.assign(S('photoTiles',{kicker:'Events',title:'What we do'}),{anchor:'events'}),Object.assign(S('join',{title:'Join the club',text:'Tell people how to join and what they get.'}),{anchor:'join'}),S('footer',{logo:'Your Club'})]},
  vlog:{name:'Vlog', desc:'Featured episode, episode list, video grid, newsletter', theme:'ember', font:'archivo',
    build:()=>[S('nav',{logo:'Your Channel',links:[{label:'Latest',href:'#latest'},{label:'Episodes',href:'#episodes'},{label:'Videos',href:'#videos'}],cta:'Get new episodes',ctaHref:'#join'}),Object.assign(S('videoFeature'),{anchor:'latest'}),Object.assign(S('episodes'),{anchor:'episodes'}),Object.assign(S('videoGrid',{title:'More videos'}),{anchor:'videos'}),Object.assign(S('join',{title:'Get every new episode',text:'One email when a new episode goes up. No spam, unsubscribe any time.',img:a('s5')}),{anchor:'join'}),S('footer',{logo:'Your Channel',cols:[{title:'Watch',links:'Latest, Episodes, Shorts'},{title:'Work with me',links:'Sponsorships, Contact'},{title:'Follow',links:'YouTube, Instagram'}]})]},
  shop:{name:'Online shop', desc:'Announcement bar, search and cart, hero, perks, product grid, categories, reviews, FAQ', theme:'paper', font:'grotesk',
    build:()=>[S('announce'),S('nav',{logo:'Your Shop',links:[{label:'Shop',href:'#shop'},{label:'Collections',href:'#collections'},{label:'FAQ',href:'#faq'}],cta:'',search:true,cart:true}),S('heroSplit',{eyebrow:'Your shop · Your tagline',line1:'Your shop',line2:'headline here.',lede:'Describe what you sell and why people love it, in one or two sentences.',cta1:'Shop best sellers',cta1Href:'#shop',cta2:'Browse collections',cta2Href:'#collections',word:'Shop',chip:'Ships in 3 to 5 days',mini:''}),S('perks'),Object.assign(S('productGrid'),{anchor:'shop'}),Object.assign(S('photoTiles',{kicker:'Collections',title:'Shop by collection',tiles:[{img:a('s1'),title:'Collection one',text:'12 products'},{img:a('forest'),title:'Collection two',text:'8 products'},{img:a('group'),title:'Collection three',text:'10 products'}]}),{anchor:'collections'}),S('quotes'),Object.assign(S('faq',{title:'Shipping and returns',items:[{q:'How long does shipping take?',a:'Your shipping times go here.'},{q:'Can I return an order?',a:'Your returns policy goes here.'},{q:'Do you sell gift cards?',a:'Your answer goes here.'}]}),{anchor:'faq'}),S('join',{title:'10% off your first order',text:'Join the list for new products and offers.',button:'Get the code',img:a('topoCard')}),S('footer',{logo:'Your Shop',cols:[{title:'Shop',links:'All products, Collections, Gift cards'},{title:'Help',links:'Shipping, Returns, Contact'},{title:'Company',links:'About, Press'}]})]},
  social:{name:'Link in bio', desc:'Social profile: avatar, stats, link buttons, photo feed, highlights', theme:'night', font:'grotesk',
    build:()=>[S('profile'),S('postGrid'),S('carousel',{title:'Highlights'}),S('footer',{logo:'@yourhandle',cols:[{title:'Find me',links:'Instagram, YouTube, TikTok'}],fine:'© Your Name'})]},
  channel:{name:'Video channel', desc:'Channel page: banner, avatar and subscribe, featured video, shorts, video grids', theme:'night', font:'grotesk',
    build:()=>[S('nav',{logo:'Your Channel',links:[{label:'Videos',href:'#videos'},{label:'Shorts',href:'#shorts'},{label:'About',href:'#about'}],cta:'Subscribe',ctaHref:'https://www.youtube.com/'}),S('channelHeader'),S('videoFeature',{kicker:'Featured'}),Object.assign(S('shorts'),{anchor:'shorts'}),Object.assign(S('videoGrid'),{anchor:'videos'}),S('videoGrid',{kicker:'Popular',title:'Most watched'}),Object.assign(S('splitCards',{kicker:'About',title:'Why this channel',cards:[{icon:'play',title:'Your schedule',text:'When new videos go up.'},{icon:'users',title:'Your community',text:'How viewers can take part.'},{icon:'heart',title:'Your values',text:'What you stand for.'}],note:'Business enquiries: add your email here.'}),{anchor:'about'}),S('footer',{logo:'Your Channel'})]},
  blank:{name:'Blank page', desc:'Navigation, one empty canvas and a footer', theme:'paper', font:'grotesk',
    build:()=>[S('nav',{logo:'My site',links:[{label:'About',href:'#'},{label:'Contact',href:'#'}],cta:'Contact'}),S('blank',{height:600,color:'bg'}),S('footer',{logo:'My site',fine:'© My site'})]},
};
/* template groups for the carousels: type, style, and whether it was designed phone-first */
const TPL_META = {
  ridanza:['Apps','Dark'], product:['Shop and products','Bold colour'], dashboard:['Dashboards and data','Neon and glow'], retro:['Shop and products','Retro and pixel'], studio:['Shop and products','Light'],
  pixelAgent:['AI and tech','Retro and pixel'], pixelAgency:['Business and agency','Retro and pixel'], tradeBento:['Business and agency','Dark'], aiProduct:['AI and tech','Light'], benefits:['Business and agency','Dark'], workspace:['Dashboards and data','Light'],
  salesApp:['Apps','Light',1], questApp:['Gaming','Neon and glow',1], adventureGame:['Gaming','Dark',1], gameWallet:['Gaming','Dark',1], gamePad:['Gaming','Retro and pixel',1], workoutApp:['Sports','Dark',1], matchDay:['Sports','Light',1], fashionShop:['Shop and products','Light',1], techwearDrop:['Shop and products','Bold colour',1], chatApp:['Apps','Bold colour',1], voiceApp:['AI and tech','Neon and glow',1], weatherApp:['Apps','Glass and gradient',1], smartHome:['Apps','Dark',1], alarmApp:['Apps','Retro and pixel',1], uiKit:['Design kits','Bold colour'],
  club:['Creators and social','Light'], vlog:['Creators and social','Bold colour'], shop:['Shop and products','Light'], social:['Creators and social','Dark',1], channel:['Creators and social','Dark'], blank:['Basics','Light'],
};
for(const [k, t] of Object.entries(TEMPLATES)){ const m = TPL_META[k] || ['Basics','Light']; t.type = m[0]; t.style = m[1]; t.phone = !!m[2]; }


function blankSite(tpl='ridanza') /* key kept for saved projects; shown as App launch */{
  const t = TEMPLATES[tpl];
  return {version:1, name:'My site', theme:Object.assign(clone(THEMES[t.theme]), {key:t.theme, font:t.font, radius:THEMES[t.theme].radius != null ? THEMES[t.theme].radius : 14}), uploads:[],
    pages:[{id:uid('p'), title:'Home', slug:'index', sections:t.build()}]};
}

function exportHTML(site, page, opts={}){
  const css = SITE_CSS + (opts.extraCss||'');
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(page.title === 'Home' ? site.name : page.title + ' · ' + site.name)}</title>
${fontLinks(site)}<style>${css}
html,body{margin:0;background:${esc(site.theme.bg)}}</style></head>
<body><div class="site" style="${themeVars(site.theme)}">${renderPage(site, page, {})}</div>
<script>${RUNTIME.toString()}
RUNTIME(document.querySelector('.site'), window);</script></body></html>`;
}
