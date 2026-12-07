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
  panel:{name:'Studio panel', bg:'#d9dadd', surface:'#eceef0', tile:'#e3e4e7', text:'#1c1d20', muted:'#5d6066', accent:'#1c1d20', accentText:'#f4f5f6', line:'#c4c6ca', font:'panel', radius:10, cardSh:'inset 0 1px 0 rgba(255,255,255,.9),inset 0 -2px 0 rgba(0,0,0,.06),0 14px 28px -16px rgba(0,0,0,.35)', btnSh:'inset 0 -3px 0 rgba(0,0,0,.4)'},
};
const themeVars = t => `--bg:${t.bg};--surface:${t.surface};--tile:${t.tile};--text:${t.text};--muted:${t.muted};--accent:${t.accent};--accentText:${t.accentText};--line:${t.line};--r:${t.radius==null?14:t.radius}px;--fd:${(FONTS[t.font]||FONTS.ridanza).d};--fb:${(FONTS[t.font]||FONTS.ridanza).b};--up:${(FONTS[t.font]||FONTS.ridanza).upper?'uppercase':'none'};--fdw:${(FONTS[t.font]||FONTS.ridanza).w||400};--cardSh:${t.cardSh||'none'};--btnSh:${t.btnSh||'none'}`;

/* ---------- Sections (editable blocks) ----------
   fields: k key, l label, t type (text|area|img|list|select|bool|num), of: sub fields for lists */
const T = (k,l,t='text',x={}) => Object.assign({k,l,t},x);
const L = (k,l,of,x={}) => Object.assign({k,l,t:'list',of},x);
const ed = (path) => `data-f="${path}"`;   // marks inline-editable text in the editor
const img = (sec, k) => `data-img="${k}"`;

const SECTIONS = {
  nav:{name:'Navigation bar', group:'Basics', desc:'Floating pill with logo, links and a button',
    props:{logo:'YOUR BRAND', links:[{label:'About',href:'#about'},{label:'Features',href:'#features'},{label:'Pricing',href:'#pricing'},{label:'FAQ',href:'#faq'}], cta:'Get started', ctaHref:'#join', search:false, cart:false},
    fields:[T('logo','Logo text'), L('links','Links',[T('label','Label'),T('href','Link')]), T('cta','Button (leave empty to hide)'), T('ctaHref','Button link'), T('search','Show a search box','bool'), T('cart','Show a cart','bool')],
    render:(p)=>`<nav class="nv"><b class="nv-logo" ${ed('logo')}>${esc(p.logo)}</b><span class="nv-links">${p.links.map((l,i)=>`<a href="${esc(safeHref(l.href))}" ${ed('links.'+i+'.label')}>${esc(l.label)}</a>`).join('')}</span>${p.search?`<label class="nv-search">${icon('search',16)}<input placeholder="Search" aria-label="Search"></label>`:''}${p.cart?`<a class="nv-cart" href="#" aria-label="Cart">${icon('cart',20)}<b data-cart>0</b></a>`:''}${p.cta?`<a class="btn sm" href="${esc(safeHref(p.ctaHref))}" ${ed('cta')}>${esc(p.cta)}</a>`:''}<i class="nv-bar" data-progress></i></nav>`},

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

function renderSection(sec, site, ctx={}){
  const def = SECTIONS[sec.type]; if(!def) return '';
  const els = (sec.elements||[]).slice().sort((x,y)=>x.y-y.y);
  const anim = sec.anim && sec.anim!=='none' ? ` data-sa="${sec.anim}"` : '';
  const bg = sec.bgImg ? `<div class="secbg"><img src="${esc(src(sec.bgImg,site))}" alt="" data-par="${+(sec.bgPar==null?.2:sec.bgPar)}"><i style="opacity:${+(sec.bgDim==null?.4:sec.bgDim)}"></i></div>` : '';
  return `<section class="sec s-${sec.type}${bg?' hasbg':''}" id="${esc(sec.anchor||sec.id)}" data-sid="${sec.id}"${anim}>${bg}${def.render(sec.props, site, ctx)}${els.length?`<div class="els">${els.map(e=>renderElement(e,site)).join('')}</div>`:''}</section>`;
}
function renderPage(site, page, ctx={}){
  return page.sections.map(s => renderSection(s, site, Object.assign({}, ctx, {slide:(ctx.slides||{})[s.id]}))).join('');
}
function fontLinks(site){
  const f = FONTS[site.theme.font]; return f && f.g ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${f.g}&display=swap">` : '';
}

/* ---------- Site CSS (used in the editor frame, the preview and the export) ---------- */
const SITE_CSS = `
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
