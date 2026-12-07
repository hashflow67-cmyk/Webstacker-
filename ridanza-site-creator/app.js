/* Web Stacker: the editor. Drag-and-drop, no code. Depends on lib.js. */
{
'use strict';
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const LIST = 'ws-projects', PK = id => 'ws-proj-' + id;
const TEXTY = ['heading','text','button','badge','title'];

{ const st = document.createElement('style'); st.textContent = SITE_CSS; document.head.prepend(st); }

/* ---------- state ---------- */
/* projects: a list of {id, name, updated, tpl} plus one stored site per project */
const store = { get(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e) { return null; } }, set(k, v){ localStorage.setItem(k, JSON.stringify(v)); }, del(k){ try { localStorage.removeItem(k); } catch(e) {} } };
let projects = store.get(LIST) || [];
{ const old = store.get('rsc-site-v1'); if(old && old.pages && !projects.length){ const id = uid('w'); try { store.set(PK(id), old); projects.push({id, name:old.name || 'My site', updated:Date.now()}); store.set(LIST, projects); store.del('rsc-site-v1'); } catch(e) {} } }
let media = store.get('ws-media') || []; globalThis.WS_MEDIA = media;   // uploads shared by every project
function saveMedia(){ try { store.set('ws-media', media); return true; } catch(e) { toast('Browser storage is full: the image is kept until you close the page.'); return false; } }
const allUploads = () => [...media, ...((site && site.uploads) || []).filter(u => !media.some(m => m.id === u.id))];
function siteForExport(s){ const c = clone(s); c.uploads = c.uploads || []; const ids = new Set((JSON.stringify(c.pages).match(/up:[\w]+/g) || []).map(x => x.slice(3))); for(const id of ids) if(!c.uploads.some(u => u.id === id)){ const m = media.find(u => u.id === id); if(m) c.uploads.push(m); } return c; }
let projId = null, memOnly = {};       // memOnly keeps projects when browser storage is unavailable
let site = blankSite('blank');
let pageId = site.pages[0].id;
let sel = null;                 // {sid} or {sid, eid}
let view = 'desktop';
let zoom = 'fit', scale = 1;
let tab = 'sections';
let focusField = null;
const slides = {};              // which scene is shown in the editor, per section
const undoS = [], redoS = [];
let editing = null;             // element being edited inline

const page = () => site.pages.find(p => p.id === pageId) || site.pages[0];
const secById = id => page().sections.find(s => s.id === id);
const elById = (sid, eid) => (secById(sid)?.elements || []).find(e => e.id === eid);
const getPath = (o, path) => path.split('.').reduce((a, k) => a == null ? a : a[k], o);
const setPath = (o, path, v) => { const ks = path.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; };

/* ---------- history and saving ---------- */
function snap(){ undoS.push(JSON.stringify(site)); if(undoS.length > 80) undoS.shift(); redoS.length = 0; updUndo(); }
function restore(from, to){ if(!from.length) return; to.push(JSON.stringify(site)); site = JSON.parse(from.pop()); if(!site.pages.find(p => p.id === pageId)) pageId = site.pages[0].id; if(sel && !secById(sel.sid)) sel = null; if(sel && sel.eid && !elById(sel.sid, sel.eid)) sel = {sid:sel.sid}; renderAll(); save(); updUndo(); }
function updUndo(){ $('#undo').disabled = !undoS.length; $('#redo').disabled = !redoS.length; }
let saveT;
function save(){ clearTimeout(saveT); $('#saved').textContent = 'Saving…'; saveT = setTimeout(() => { if(!projId) return; const meta = projects.find(p => p.id === projId); if(meta){ meta.name = site.name; meta.updated = Date.now(); } memOnly[projId] = JSON.stringify(site); try { store.set(PK(projId), site); store.set(LIST, projects); $('#saved').textContent = 'Saved in this browser'; } catch(e) { $('#saved').textContent = 'Not saved: browser storage is full or off. Export JSON to keep your work.'; } }, 400); }
function change(fn, opts={}){ if(!opts.noSnap) snap(); fn(); save(); if(opts.canvasOnly) renderCanvas(); else renderAll(); }
function toast(msg){ const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 2600); }

/* ---------- rendering ---------- */
function applyTheme(el){ el.setAttribute('style', themeVars(site.theme)); const f = FONTS[site.theme.font]; $('#gf').href = f && f.g ? `https://fonts.googleapis.com/css2?family=${f.g}&display=swap` : ''; }
function renderAll(){ renderTop(); renderCanvas(); renderDrawer(); renderInsp(); }
function renderTop(){
  $('#siteName').value = site.name;
  $('#pageSel').innerHTML = site.pages.map(p => `<option value="${p.id}"${p.id === pageId ? ' selected' : ''}>${esc(p.title)}</option>`).join('');
  $('#vD').setAttribute('aria-pressed', view === 'desktop'); $('#vM').setAttribute('aria-pressed', view === 'mobile');
}
const frame = $('#frame'), fwrap = $('#fwrap'), ov = $('#ov'), stage = $('#stage');
function renderCanvas(){
  if(editing) return;
  applyTheme(frame); frame.style.width = (view === 'desktop' ? 1200 : 390) + 'px';
  frame.classList.toggle('mob', view === 'mobile');
  frame.innerHTML = renderPage(site, page(), {slides, editor:true}) || '';
  if(!page().sections.length) frame.innerHTML = `<div style="padding:120px 40px;text-align:center;color:var(--muted)"><h2 class="h2">An empty page</h2><p>Drag a section from the right-hand panel, or pick a template.</p></div>`;
  layout();
}
function layout(){
  const fw = view === 'desktop' ? 1200 : 390; const avail = stage.clientWidth - (isPhone() ? 20 : 64);
  scale = zoom === 'fit' ? Math.min(1, avail / fw) : zoom === 'page' ? Math.max(.05, Math.min(1, avail / fw, (stage.clientHeight - 60) / Math.max(1, frame.offsetHeight))) : zoom;
  frame.style.transform = `scale(${scale})`;
  fwrap.style.width = fw * scale + 'px'; fwrap.style.height = frame.offsetHeight * scale + 'px';
  $('#zLbl').textContent = Math.round(scale * 100) + '%';
  drawOv();
}
new ResizeObserver(() => { if(!editing) layout(); }).observe(frame);
new ResizeObserver(() => layout()).observe(stage);

/* overlay: selection boxes, handles, toolbars, guides */
let hoverSid = null, guides = [], dropUI = null;
function rel(node){ const r = node.getBoundingClientRect(), w = fwrap.getBoundingClientRect(); return {x:r.left - w.left, y:r.top - w.top, w:r.width, h:r.height}; }
function drawOv(){
  let h = '';
  if(hoverSid && (!sel || sel.sid !== hoverSid || sel.eid)){ const n = frame.querySelector(`[data-sid="${hoverSid}"]`); if(n){ const r = rel(n); h += `<div class="box hov" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"></div>`; } }
  if(hoverPart && hoverSid && !(sel && sel.sid === hoverSid && sel.part === hoverPart)){ const n = partNode(hoverSid, hoverPart); if(n){ const r = rel(n); h += `<div class="box phov" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"></div>`; } }
  if(sel){
    const sn = frame.querySelector(`[data-sid="${sel.sid}"]`);
    if(sn && !sel.eid && !sel.part){ const r = rel(sn), s = secById(sel.sid), d = SECTIONS[s.type]; const idx = page().sections.indexOf(s);
      h += `<div class="box sec" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"><div class="tag${r.y < 34 ? ' in' : ''}"><b>${esc(d.name)}</b>${isPhone() ? '<button data-act="props">Edit</button>' : ''}<button data-act="up" title="Move up" ${idx ? '' : 'disabled'}>↑</button><button data-act="down" title="Move down">↓</button><button data-act="dup" title="Duplicate">Copy</button><button data-act="del" title="Delete">Delete</button></div></div>`; }
    if(sel.part && !sel.eid){ const pn = partNode(sel.sid, sel.part); if(pn){ const r = rel(pn), o = getPO(secById(sel.sid), sel.part);
      h += `<div class="box part" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"><div class="tag${r.y < 34 ? ' in' : ''}"><b>${esc(partName(pn))}</b>${isPhone() ? '<button data-act="props">Edit</button>' : ''}<button data-act="parent" title="Select what holds this">Up a level</button><button data-act="hide" title="${o.hide ? 'Show' : 'Hide'}">${o.hide ? 'Show' : 'Hide'}</button><button data-act="reset" title="Back to the original size and place">Reset</button></div></div>`;
      const pos = {n:[.5,0],s:[.5,1],w:[0,.5],e:[1,.5],nw:[0,0],ne:[1,0],sw:[0,1],se:[1,1]};
      for(const k of Object.keys(pos)) h += `<i class="h${k.length === 2 ? ' hc' : ''}" data-hp="${k}" title="${k.length === 2 ? 'Scale' : 'Width or height'}" style="left:${r.x + r.w * pos[k][0]}px;top:${r.y + r.h * pos[k][1]}px;cursor:${k}-resize"></i>`; } }
    if(sel.eid){ const en = frame.querySelector(`[data-eid="${sel.eid}"]`); if(en){ const r = rel(en), el = elById(sel.sid, sel.eid);
      h += `<div class="box" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"><div class="tag${r.y < 34 ? ' in' : ''}"><b>${esc(ELEMENTS[el.kind].name)}</b>${isPhone() ? '<button data-act="props">Edit</button>' : ''}<button data-act="front" title="Bring forward">Up</button><button data-act="back" title="Send backward">Down</button><button data-act="dup" title="Duplicate">Copy</button><button data-act="del" title="Delete">Delete</button></div></div>`;
      if(view === 'desktop'){ const hs = TEXTY.includes(el.kind) ? ['w','e','nw','ne','sw','se'] : ['n','s','w','e','nw','ne','sw','se'];
        const pos = {n:[.5,0],s:[.5,1],w:[0,.5],e:[1,.5],nw:[0,0],ne:[1,0],sw:[0,1],se:[1,1]};
        for(const k of hs) h += `<i class="h" data-h="${k}" style="left:${r.x + r.w * pos[k][0]}px;top:${r.y + r.h * pos[k][1]}px;cursor:${k}-resize"></i>`; } } }
  }
  for(const g of guides) h += g;
  if(dropUI) h += dropUI;
  ov.innerHTML = h;
}


/* ---------- theme generator: colour harmonies + font pairings ---------- */
const HARMS = [['complementary','Complementary'],['analogous','Analogous'],['triad','Triad'],['split','Split complementary'],['mono','One colour']];
const gen = {base:'#a6d83a', harmony:'complementary', mode:'dark', font:'ridanza', ideas:[]};
function hexToHsl(hex){ let r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if(mx !== mn){ const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s * 100, l * 100]; }
function hsl(h, s, l){ h = ((h % 360) + 360) % 360; s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l); const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); }
function lum(hex){ const c = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function makePalette(base, harmony, mode){
  const [h, s] = hexToHsl(base); const sh = {complementary:h + 180, analogous:h + 30, triad:h + 120, split:h + 150, mono:h}[harmony] ?? h;
  const ss = Math.min(s, 40), dark = mode === 'dark';
  const p = dark ? {bg:hsl(sh, ss * .55, 7), surface:hsl(sh, ss * .5, 11), tile:hsl(sh, ss * .45, 15), text:hsl(sh, 15, 94), muted:hsl(sh, 8, 68), line:hsl(sh, ss * .4, 21)}
                 : {bg:hsl(sh, ss * .7, 97), surface:'#ffffff', tile:hsl(sh, ss * .6, 92), text:hsl(sh, 30, 10), muted:hsl(sh, 10, 38), line:hsl(sh, ss * .5, 85)};
  let L = hexToHsl(base)[2], acc = base, tries = 0; // keep the accent readable on the background
  while(contrast(acc, p.bg) < 3 && tries++ < 30){ L += dark ? 2 : -2; acc = hsl(h, Math.max(s, 55), Math.max(5, Math.min(95, L))); }
  p.accent = acc; p.accentText = contrast(acc, '#111111') >= contrast(acc, '#ffffff') ? '#111111' : '#ffffff';
  p.name = 'Generated'; return p;
}
function randomIdea(){ const f = Object.keys(FONTS), hm = HARMS.map(x => x[0]); const base = hsl(Math.random() * 360, 55 + Math.random() * 35, 45 + Math.random() * 15); const harmony = hm[Math.floor(Math.random() * hm.length)], mode = Math.random() < .5 ? 'dark' : 'light'; return {base, harmony, mode, font:f[Math.floor(Math.random() * f.length)], pal:makePalette(base, harmony, mode)}; }
function applyGen(base, harmony, mode, font){ change(() => { site.theme = Object.assign(makePalette(base, harmony, mode), {key:'gen', font, radius:site.theme.radius}); }); }
let fontsLoaded = false;
function loadAllFonts(){ if(fontsLoaded) return; fontsLoaded = true; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?' + Object.values(FONTS).filter(f => f.g).map(f => 'family=' + f.g).join('&') + '&display=swap'; document.head.append(l); }

/* ---------- left rail and drawer ---------- */
const TABS = [
  ['edit','Edit','<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'],
  ['templates','Templates','<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>'],
  ['sections','Sections','<rect x="3" y="4" width="18" height="5" rx="1.5"/><rect x="3" y="11" width="18" height="9" rx="1.5"/>'],
  ['elements','Elements','<circle cx="8" cy="8" r="4.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M15 3h6v6"/>'],
  ['photos','Photos','<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m3 18 6-5 4 3 3-2 5 4"/>'],
  ['theme','Theme','<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.3"/><circle cx="12" cy="7.5" r="1.3"/><circle cx="16" cy="10" r="1.3"/><path d="M12 21a3 3 0 0 1 0-6h2"/>'],
  ['layers','Layers','<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'],
];
function renderRail(){
  $('#rail').innerHTML = TABS.map(([k, l, p]) => `<button role="tab" data-tab="${k}" aria-selected="${tab === k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>${l}</button>`).join('') +
''; showPanel();
}
function thumbSite(html){ return `<div class="site" style="${themeVars(site.theme)}">${html}</div>`; }
let elIcQ = '';
const POPULAR = ['star','heart','check','arrow','phone','mail','map-pin','calendar','clock','shopping-bag','cart','music','camera','video','play','user','users','bolt','gift','globe','instagram','youtube','message-circle','chart-line','trending-up','shield-check','truck','coffee','sparkles','sun','moon','leaf','home','search','bell','lock','route','map','alert','sos'];
function elIconsHTML(){ const q = elIcQ.trim().toLowerCase(), tags = typeof LUCIDE_TAGS === 'object' ? LUCIDE_TAGS : {};
  const all = Object.keys(ICONS); const keys = q ? [...all.filter(k => k.includes(q)), ...all.filter(k => !k.includes(q) && (tags[k] || '').includes(q))].slice(0, 60) : POPULAR.filter(k => ICONS[k]);
  return keys.length ? keys.map(k => `<div class="et" style="height:48px" data-lib="element" data-type="icon" data-icon="${k}" title="${k}">${icon(k, 20)}</div>`).join('') : '<p class="sub" style="grid-column:1/-1">No icons match.</p>'; }
/* free photo search: Openverse needs no key; Unsplash, Pexels and Pixabay need the user's own free key */
const PROV = {
  openverse:{name:'Openverse', key:false, note:'Creative Commons and public-domain photos (commercial use filter on). Each photo has its own licence: keep the credit shown.'},
  unsplash:{name:'Unsplash', key:true, keyUrl:'https://unsplash.com/developers', note:'Free under the Unsplash License. Credit the photographer. Needs a free access key.'},
  pexels:{name:'Pexels', key:true, keyUrl:'https://www.pexels.com/api/', note:'Free under the Pexels License. Credit is appreciated. Needs a free API key.'},
  pixabay:{name:'Pixabay', key:true, keyUrl:'https://pixabay.com/api/docs/', note:'Free under the Pixabay Content License. Needs a free API key. Photos are copied into your uploads because Pixabay does not allow hotlinking.'},
};
const ps = {prov:'openverse', q:'', res:[], msg:'', busy:false};
const pkey = p => { try { return localStorage.getItem('ws-key-' + p) || ''; } catch(e) { return ''; } };
async function photoSearch(){
  const p = ps.prov, q = ps.q.trim(); if(!q) return; const k = pkey(p);
  if(PROV[p].key && !k){ ps.msg = `Add your free ${PROV[p].name} key first.`; renderDrawer(); return; }
  ps.busy = true; ps.msg = 'Searching…'; renderDrawer(); const e = encodeURIComponent(q);
  try {
    let r, j;
    if(p === 'openverse'){ r = await fetch(`https://api.openverse.org/v1/images/?q=${e}&page_size=24&license_type=commercial`); j = await r.json(); ps.res = (j.results || []).map(x => ({thumb:x.thumbnail || x.url, full:x.url, credit:`${x.title || 'Photo'} by ${x.creator || 'unknown'}, ${(x.license || '').toUpperCase()} ${x.license_version || ''}`.trim(), link:x.foreign_landing_url})); }
    if(p === 'unsplash'){ r = await fetch(`https://api.unsplash.com/search/photos?query=${e}&per_page=24`, {headers:{Authorization:'Client-ID ' + k}}); j = await r.json(); ps.res = (j.results || []).map(x => ({thumb:x.urls.small, full:x.urls.regular, credit:`Photo by ${x.user.name} on Unsplash`, link:x.links.html})); }
    if(p === 'pexels'){ r = await fetch(`https://api.pexels.com/v1/search?query=${e}&per_page=24`, {headers:{Authorization:k}}); j = await r.json(); ps.res = (j.photos || []).map(x => ({thumb:x.src.medium, full:x.src.large2x || x.src.large, credit:`Photo by ${x.photographer} on Pexels`, link:x.url})); }
    if(p === 'pixabay'){ r = await fetch(`https://pixabay.com/api/?key=${encodeURIComponent(k)}&q=${e}&image_type=photo&per_page=24&safesearch=true`); j = await r.json(); ps.res = (j.hits || []).map(x => ({thumb:x.webformatURL, full:x.largeImageURL, credit:`Image by ${x.user} from Pixabay`, link:x.pageURL, copy:true})); }
    if(!r.ok) throw new Error(r.status);
    ps.msg = ps.res.length ? `${ps.res.length} results. Drag one onto the page, or tap to add it.` : 'No photos found. Try another word.';
  } catch(err) { ps.res = []; ps.msg = 'Photo search could not reach the internet here. Inside the Claude viewer every outside request is blocked: open Web Stacker in a normal browser tab (or your exported copy) to search.'; }
  ps.busy = false; renderDrawer();
}
async function copyToUploads(url, credit){
  try { const b = await (await fetch(url)).blob(); const f = new File([b], (credit || 'photo').replace(/\W+/g, '-').slice(0, 40) + '.jpg', {type:b.type || 'image/jpeg'}); readFiles([f]); } catch(e) { toast('That photo could not be copied here. Try it in a normal browser tab.'); }
}
/* ---------- template carousels, grouped by type or style; phone-first templates show in a phone ---------- */
let tplGroup = (() => { try { return localStorage.getItem('ws-tplgroup') || 'type'; } catch(e) { return 'type'; } })();
const TPL_GROUPS = [['type','By type'],['style','By style'],['device','Phone or desktop']];
const tplTheme = t => Object.assign(clone(THEMES[t.theme]), {font:t.font, radius:THEMES[t.theme].radius != null ? THEMES[t.theme].radius : 14});
function tplThumb(k){
  const t = TEMPLATES[k], th = tplTheme(t), tmp = {uploads:(site && site.uploads) || [], theme:th}, secs = t.build().slice(0, t.phone ? 2 : 3).map(x => renderSection(x, tmp)).join('');
  if(t.phone) return `<div class="tphone" aria-hidden="true" inert><div class="tph-scr" style="background:${th.bg}"><div class="site" data-w="390" style="${themeVars(th)}">${secs}</div></div></div>`;
  return `<div class="hthumb" aria-hidden="true" inert><div class="site" data-w="1200" style="${themeVars(th)}">${secs}</div></div>`;
}
function tplInfo(k){
  const t = TEMPLATES[k], th = THEMES[t.theme], f = FONTS[t.font], n = t.build().length;
  return `<div class="tinfo"><b>${esc(t.name)}</b><small>${esc(t.desc)}</small><span class="tchips">${t.phone ? `<em class="mfp">${icon('smartphone', 12)} Made for phone</em>` : ''}<em>${esc(t.type)}</em><em>${esc(t.style)}</em></span>` +
    (t.phone ? `<span class="tsw">${['bg','surface','accent','text','muted'].map(c => `<i style="background:${th[c]}"></i>`).join('')}</span><small class="tmeta">${esc(th.name || t.theme)} theme · ${esc(f ? f.label.replace(/\s*\(.*\)/, '') : t.font)} · ${n} sections</small>` : '') + `</div>`;
}
function tplCard(k, where){
  const t = TEMPLATES[k];
  if(k === 'blank' && where === 'home') return `<div class="tcard blankc" data-new="blank" tabindex="0" role="button"><span class="hthumb plus"><b>+</b></span><div class="tside"><div class="tinfo"><b>Blank site</b><small>Start from nothing and add sections</small></div></div></div>`;
  const attr = where === 'home' ? `data-new="${k}" tabindex="0" role="button"` : `data-tpl="${k}"`;
  const acts = where === 'home' ? '' : `<div class="acts"><button class="btn2 sm pri" data-usetpl="${k}">Use for this page</button><button class="btn2 sm" data-addtpl="${k}">Add its sections</button></div>`;
  return `<div class="tcard${t.phone ? ' isph' : ''}" ${attr}>${tplThumb(k)}<div class="tside">${tplInfo(k)}${acts}</div></div>`;
}
function tplCarousels(where){
  const keyOf = t => tplGroup === 'device' ? (t.phone ? 'Made for phone' : 'Desktop and phone') : t[tplGroup] || 'Other';
  const order = ['blank', ...Object.keys(TEMPLATES).filter(k => k !== 'blank')], groups = {};
  for(const k of order) (groups[keyOf(TEMPLATES[k])] = groups[keyOf(TEMPLATES[k])] || []).push(k);
  return `<div class="seg tgrp" role="group" aria-label="Group templates">${TPL_GROUPS.map(([k, l]) => `<button data-tgroup="${k}" aria-pressed="${tplGroup === k}">${l}</button>`).join('')}</div>` +
    Object.entries(groups).map(([g, ks]) => `<section class="crow"><div class="crow-h"><b>${esc(g)}</b><small>${ks.length}</small><span class="grow"></span><button class="ib" data-cs="-1" aria-label="Scroll ${esc(g)} left">${icon('chevron-left', 16)}</button><button class="ib" data-cs="1" aria-label="Scroll ${esc(g)} right">${icon('chevron-right', 16)}</button></div><div class="ctrack">${ks.map(k => tplCard(k, where)).join('')}</div></section>`).join('');
}
function fitIn(root){ requestAnimationFrame(() => $$('.hthumb .site, .tph-scr .site', root).forEach(x => { const w = x.parentNode.clientWidth; if(w) x.style.transform = `scale(${w / (+x.dataset.w || 1200)})`; })); }
document.addEventListener('click', e => {
  const cs = e.target.closest('[data-cs]'); if(cs){ const tr = cs.closest('.crow').querySelector('.ctrack'); tr.scrollBy({left:+cs.dataset.cs * tr.clientWidth * .85, behavior:'smooth'}); return; }
  const tg = e.target.closest('[data-tgroup]'); if(tg){ tplGroup = tg.dataset.tgroup; try { localStorage.setItem('ws-tplgroup', tplGroup); } catch(err) {} if(!home.hidden) renderHome(); else renderDrawer(); }
});
function renderDrawer(){
  const d = $('#drawer'); let h = '';
  if(tab === 'templates'){
    h = `<h3 class="pt">Templates</h3><p class="sub">A whole page to start from. Every part stays editable. Swipe each row.</p>` + tplCarousels('drawer');
  }
  if(tab === 'sections'){
    const groups = {}; for(const [k, s] of Object.entries(SECTIONS)) (groups[s.group] = groups[s.group] || []).push([k, s]);
    h = `<h3 class="pt">Sections</h3><p class="sub">Drag onto the page, or click to add below the selected section.</p>` +
      Object.entries(groups).map(([g, items]) => `<p class="grp">${esc(g)}</p><div class="lib">` + items.map(([k, s]) => { const demo = {id:'demo', type:k, props:clone(s.props), elements:[]};
        return `<div class="libcard" data-lib="section" data-type="${k}" tabindex="0"><div class="th">${thumbSite(renderSection(demo, site))}</div><div class="meta"><b>${esc(s.name)}</b><small>${esc(s.desc)}</small></div></div>`; }).join('') + `</div>`).join('');
  }
  if(tab === 'elements'){
    const g = {heading:'<span class="g" style="font:400 26px Anton,Impact">Aa</span>', text:'<span class="g">¶ Text</span>', button:'<span class="g" style="background:#a6d83a;color:#10140a;border-radius:99px;padding:4px 12px">Button</span>', badge:'<span class="g">● Chip</span>', image:'<span class="g">▣</span>', phone:'<span class="g" style="border:2px solid;border-radius:6px;width:18px;height:30px;display:block"></span>', depth:'<span class="g" style="font:400 18px Anton">DEPTH</span>', shape:'<span class="g" style="width:30px;height:30px;border-radius:8px;background:currentColor;display:block"></span>', icon:'<span class="g">★</span>', divider:'<span class="g" style="width:44px;height:3px;background:currentColor;display:block"></span>', title:'<span class="g" style="font:400 24px Anton,Impact;color:transparent;-webkit-text-stroke:1px currentColor">TITLE</span>', carousel:'<span class="g">‹ ▭ ›</span>', video:'<span class="g" style="width:40px;height:26px;border-radius:5px;background:currentColor;display:grid;place-items:center"><i style="border-left:9px solid var(--ui2);border-top:6px solid transparent;border-bottom:6px solid transparent"></i></span>', parallax:'<span class="g">⇅ ▣</span>'};
    h = `<h3 class="pt">Elements</h3><p class="sub">Drop anywhere on any section. They snap to the centre and to each other, and stack neatly on phones.</p><div class="eg">` +
      Object.entries(ELEMENTS).map(([k, e]) => `<div class="et" data-lib="element" data-type="${k}" tabindex="0">${g[k]}<span>${esc(e.name)}</span></div>`).join('') + `</div>
      <p class="grp">Icons</p><input class="icq" id="elIcQ" placeholder="Search ${Object.keys(ICONS).length.toLocaleString()} free icons" value="${esc(elIcQ)}" autocomplete="off"><div class="eg" id="elIcons" style="grid-template-columns:repeat(5,1fr)">${elIconsHTML()}}</div>`;
  }
  if(tab === 'photos'){
    h = `<h3 class="pt">Photos</h3><p class="sub">Drag a photo onto any picture to swap it, or onto empty space to add it.</p>
      <label class="drop" id="dropZone" tabindex="0">Upload your images<br><small>PNG, JPG, WebP or GIF. Kept in this browser.</small></label>
      ${allUploads().length ? `<p class="grp">Your uploads</p><div class="imgs">${allUploads().map(u => `<button class="im" data-lib="image" data-ref="up:${u.id}" style="background-image:url('${u.src}')" title="${esc(u.label)}"></button>`).join('')}</div>` : ''}
      <p class="grp">Free photo search</p><div class="psr"><select id="psProv" class="sel">${Object.entries(PROV).map(([k, x]) => `<option value="${k}"${ps.prov === k ? ' selected' : ''}>${x.name}</option>`).join('')}</select><input id="psQ" class="icq" style="margin:0" placeholder="Search photos" value="${esc(ps.q)}"><button class="btn2 sm" id="psGo"${ps.busy ? ' disabled' : ''}>Search</button></div>
      ${PROV[ps.prov].key ? `<input id="psKey" class="icq" type="password" placeholder="Your ${PROV[ps.prov].name} key (saved in this browser)" value="${esc(pkey(ps.prov))}"><p class="sub">Get a free key at <a href="${PROV[ps.prov].keyUrl}" target="_blank" rel="noopener">${PROV[ps.prov].keyUrl.replace(/^https:\/\//, '')}</a>.</p>` : ''}
      <p class="sub">${esc(PROV[ps.prov].note)}</p>${ps.msg ? `<p class="sub"><b>${esc(ps.msg)}</b></p>` : ''}
      ${ps.res.length ? `<div class="imgs">${ps.res.map((x, i) => x.copy ? `<button class="im" data-pscopy="${i}" style="background-image:url('${esc(x.thumb)}')" title="${esc(x.credit)}"></button>` : `<button class="im" data-lib="image" data-ref="${esc(x.full)}" style="background-image:url('${esc(x.thumb)}')" title="${esc(x.credit)}"></button>`).join('')}</div><p class="sub">Hover a photo to see its credit. Put credits in your footer when the licence asks for it.</p>` : ''}
      <p class="grp">Backgrounds</p><p class="sub">Drawn in your theme colours, so they change when the theme changes. Drop one on a section background or any picture.</p><div class="imgs">${Object.entries(BGS).map(([k, l]) => `<button class="im" data-lib="image" data-ref="bg:${k}" style="background-image:url('${src('bg:' + k, site)}')" title="${esc(l)}"></button>`).join('')}</div>
      <p class="grp">Sample photos</p><div class="imgs">${Object.entries(A).map(([k, x]) => `<button class="im" data-lib="image" data-ref="asset:${k}" style="background-image:url('${IMG + x.f}.webp')" title="${esc(x.l)}"></button>`).join('')}</div>
      <p class="sub" style="margin-top:12px">Sample photos are for trying layouts only. Swap in your own before publishing.</p>`;
  }
  if(tab === 'theme'){
    const t = site.theme;
    if(!gen.ideas.length) gen.ideas = Array.from({length:6}, () => randomIdea());
    loadAllFonts();
    h = `<h3 class="pt">Theme</h3><p class="sub">Colours, fonts and corners for the whole site.</p>
      <p class="grp">Theme generator</p>
      <div class="row2"><div class="f"><label for="gBase">Main colour</label><input type="color" id="gBase" value="${gen.base}" style="width:100%;height:38px;border:1px solid var(--ln);border-radius:8px;background:none"></div>
      <div class="f"><label for="gHarm">Colour harmony</label><select id="gHarm">${HARMS.map(([k, l]) => `<option value="${k}"${gen.harmony === k ? ' selected' : ''}>${l}</option>`).join('')}</select></div></div>
      <div class="f"><span>Mood</span><div class="seg">${['dark','light'].map(m => `<button data-gmode="${m}" aria-pressed="${gen.mode === m}">${m === 'dark' ? 'Dark' : 'Light'}</button>`).join('')}</div></div>
      <div class="f"><label for="gFont">Font pairing</label><select id="gFont">${Object.entries(FONTS).map(([k, f]) => `<option value="${k}"${gen.font === k ? ' selected' : ''}>${esc(f.label)}</option>`).join('')}</select></div>
      <div class="acts"><button class="btn2 sm pri" id="gApply">Apply to site</button><button class="btn2 sm" id="gRand">Surprise me</button></div>
      <p class="grp">Ideas</p><div class="pal gen">${gen.ideas.map((x, i) => `<button data-idea="${i}"><span class="sw">${['bg','surface','text','accent'].map(c => `<i style="background:${x.pal[c]}"></i>`).join('')}</span><b style="font-family:${FONTS[x.font].d};font-weight:${FONTS[x.font].w || 400};font-size:17px;display:block;line-height:1.1">${esc(FONTS[x.font].label.split(' + ')[0])}</b><small>${esc(HARMS.find(h => h[0] === x.harmony)[1])}, ${x.mode}</small></button>`).join('')}</div>
      <div class="acts"><button class="btn2 sm" id="gMore">More ideas</button></div>
      <p class="grp">Ready-made</p><div class="pal">` +
      Object.entries(THEMES).map(([k, x]) => `<button data-theme="${k}" aria-pressed="${t.key === k}"><span class="sw">${['bg','surface','text','accent'].map(c => `<i style="background:${x[c]}"></i>`).join('')}</span>${esc(x.name)}</button>`).join('') + `</div>
      <p class="grp">Colours</p>${['bg','surface','tile','text','muted','accent','accentText','line'].map(c => `<div class="f" style="grid-template-columns:1fr auto;align-items:center"><label for="tc-${c}">${({bg:'Background',surface:'Surface',tile:'Tile',text:'Text',muted:'Soft text',accent:'Accent',accentText:'Text on accent',line:'Lines'})[c]}</label><input type="color" id="tc-${c}" data-tc="${c}" value="${t[c]}"></div>`).join('')}
      <p class="grp">Fonts</p><div class="f"><select id="fontSel">${Object.entries(FONTS).map(([k, f]) => `<option value="${k}"${t.font === k ? ' selected' : ''}>${esc(f.label)}</option>`).join('')}</select></div>
      <div class="f"><label for="rad">Corner radius: ${t.radius}px</label><input type="range" id="rad" min="0" max="32" value="${t.radius}"></div>`;
  }
  if(tab === 'edit') return;
  if(tab === 'layers'){
    h = `<h3 class="pt">Layers</h3><p class="sub">Every section on this page, top to bottom, with its free elements.</p>` + page().sections.map((s, i) => {
      const on = sel && sel.sid === s.id && !sel.eid;
      return `<div class="layer${on ? ' on' : ''}" data-ls="${s.id}"><span>${i + 1}. ${esc(SECTIONS[s.type].name)}</span><button data-lmove="${s.id}:-1" aria-label="Move up">↑</button><button data-lmove="${s.id}:1" aria-label="Move down">↓</button></div>` +
        (s.elements || []).slice().sort((a, b) => (b.z || 1) - (a.z || 1)).map(e => `<div class="layer child${sel && sel.eid === e.id ? ' on' : ''}" data-ls="${s.id}" data-le="${e.id}"><span>${esc(ELEMENTS[e.kind].name)}${e.props.text ? ': ' + esc(String(e.props.text).slice(0, 24)) : ''}</span></div>`).join(''); }).join('');
  }
  d.innerHTML = h;
  if(tab === 'templates') fitIn(d);
}

/* ---------- inspector ---------- */
const SEC_ANIMS = [['none','None'],['rise','Fade up'],['fade','Fade'],['zoom','Zoom in'],['slideL','Slide from left'],['slideR','Slide from right'],['blur','Blur in'],['wipe','Wipe down'],['curtain','Curtain open']];
const SWATCH = ['text','muted','accent','bg','surface','tile','line'];
function colorField(path, val, label){
  return `<div class="f"><span>${label}</span><div class="cols">${SWATCH.map(c => `<button data-color="${path}" data-v="${c}" title="${c}" aria-pressed="${val === c}" style="background:${site.theme[c]}"></button>`).join('')}<input type="color" data-colorc="${path}" value="${/^#/.test(val) ? val : '#ffffff'}" title="Custom colour"></div></div>`;
}
function imgField(path, val, label){
  return `<div class="f"><span>${label}</span><div class="imgf${focusField === path ? ' flash' : ''}" data-imgf="${path}"><span class="pv" style="background-image:url('${esc(src(val, site))}')"></span><button class="btn2 sm" data-pick="${path}">Change</button>${val ? `<button class="btn2 sm" data-clear="${path}">Remove</button>` : ''}</div></div>`;
}
function iconField(path, v, label){ return `<div class="f"><span>${esc(label)}</span><button class="btn2 icpick" data-icpick="${esc(path)}">${icon(v, 18)}<span>${esc(v)}</span><small>Change</small></button></div>`; }
function iconDlg(path){
  openDlg(`<h2>Choose an icon</h2><p class="sub">${Object.keys(ICONS).length.toLocaleString()} icons from Lucide (ISC licence, free for any use). Search by name or meaning.</p><input id="icQ" class="icq" placeholder="Search icons, e.g. phone, music, chart" autocomplete="off"><div class="icgrid" id="icG"></div><div class="acts"><button class="btn2" id="dNo">Cancel</button></div>`);
  const tags = typeof LUCIDE_TAGS === 'object' ? LUCIDE_TAGS : {};
  const draw = () => { const q = $('#icQ').value.trim().toLowerCase(); const all = Object.keys(ICONS); const keys = (q ? [...all.filter(k => k.includes(q)), ...all.filter(k => !k.includes(q) && (tags[k] || '').includes(q))] : all).slice(0, 240);
    $('#icG').innerHTML = keys.length ? keys.map(k => `<button data-ic="${k}" title="${k}">${icon(k, 24)}<small>${k}</small></button>`).join('') : '<p class="sub">No icons match.</p>'; };
  $('#icQ').oninput = draw; draw(); $('#dNo').onclick = closeDlg;
  $('#icG').onclick = e => { const b = e.target.closest('[data-ic]'); if(!b) return; const tg = selTarget(); closeDlg(); if(!tg) return; focusField = path; change(() => setPath(tg, path, b.dataset.ic)); };
}
function fieldHTML(f, base, v){
  const path = base + f.k, id = 'f_' + path.replace(/\W/g, '_');
  if(f.t === 'img') return imgField(path, v, esc(f.l));
  if(f.t === 'area') return `<div class="f"><label for="${id}">${esc(f.l)}</label><textarea id="${id}" data-path="${path}">${esc(v)}</textarea></div>`;
  if(f.t === 'num') return `<div class="f"><label for="${id}">${esc(f.l)}</label><input type="number" id="${id}" data-path="${path}" data-num value="${esc(v)}" step="${f.step || 1}" ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''}></div>`;
  if(f.t === 'bool') return `<div class="f"><label><input type="checkbox" data-path="${path}" data-bool ${v ? 'checked' : ''}> ${esc(f.l)}</label></div>`;
  if(f.t === 'select' && f.k === 'icon') return iconField(path, v, f.l);
  if(f.t === 'select') return `<div class="f"><label for="${id}">${esc(f.l)}</label><select id="${id}" data-path="${path}">${f.opts.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
  if(f.t === 'list'){
    const showable = ['depthStage','phoneTour'].includes(secById(sel.sid).type);
    return `<p class="grp">${esc(f.l)}</p>` + v.map((it, i) => `<details class="li"${(focusField || '').startsWith(path + '.' + i + '.') ? ' open' : ''}><summary><span>${esc(it.title || it.label || it.q || it.cap || it.num || ('Item ' + (i + 1)))}</span>${showable ? `<button data-show="${i}" title="Show this one in the editor">Show</button>` : ''}<button data-lm="${path}:${i}:-1" aria-label="Move up">↑</button><button data-lm="${path}:${i}:1" aria-label="Move down">↓</button><button data-ld="${path}:${i}" aria-label="Remove">✕</button></summary><div class="lb">${f.of.map(sf => fieldHTML(sf, path + '.' + i + '.', it[sf.k])).join('')}</div></details>`).join('') + `<button class="btn2 sm" data-la="${path}">+ Add ${esc(f.l.toLowerCase().replace(/s(,.*)?$/, ''))}</button><hr>`;
  }
  return `<div class="f"><label for="${id}">${esc(f.l)}</label><input type="text" id="${id}" data-path="${path}" value="${esc(v)}"></div>`;
}
const CATS = {text:['Text','type'], links:['Links','link'], lists:['Lists','list'], media:['Pictures','image'], style:['Style','palette'], motion:['Motion','sparkles'], position:['Position','move']};
let inspCat = 'text';
function fieldCat(f){ if(f.t === 'list') return 'lists'; if(f.t === 'img' || (f.t === 'select' && f.k === 'icon')) return 'media'; if(/href|link|url/i.test(f.k)) return 'links'; if(['select','bool','num'].includes(f.t)) return 'style'; return 'text'; }
function catsHTML(C){
  const keys = Object.keys(CATS).filter(k => C[k]); if(!keys.length) return ''; const a = keys.includes(inspCat) ? inspCat : keys[0];
  return `<div class="icats" role="tablist" aria-label="Edit menus">${keys.map(k => `<button role="tab" data-cat="${k}" aria-selected="${k === a}" title="${CATS[k][0]}">${icon(CATS[k][1], 18)}<span>${CATS[k][0]}</span></button>`).join('')}</div>` +
    keys.map(k => `<div class="icat" data-catp="${k}"${k === a ? '' : ' hidden'}>${C[k]}</div>`).join('');
}
function showCat(k){ const i = $('#insp'); if(!i.querySelector(`[data-catp="${k}"]`)) return; inspCat = k; $$('[data-cat]', i).forEach(b => b.setAttribute('aria-selected', b.dataset.cat === k)); $$('[data-catp]', i).forEach(p => p.hidden = p.dataset.catp !== k); }
function renderInsp(){
  const i = $('#insp'); let h = '';
  if(!sel){
    const p = page();
    h = `<h3 class="pt">Page</h3><p class="sub">Select anything on the page to edit it here.</p>
      <div class="f"><label for="pTitle">Page name</label><input type="text" id="pTitle" value="${esc(p.title)}"></div>
      <div class="f"><label for="pSlug">File name when exported</label><input type="text" id="pSlug" value="${esc(p.slug)}"></div>
      <div class="acts"><button class="btn2 sm" id="dupPage">Duplicate page</button>${site.pages.length > 1 ? '<button class="btn2 sm danger" id="delPage">Delete page</button>' : ''}</div><hr>
      <p class="sub"><b>How it works.</b> A site is pages; a page is a stack of sections; any section can also hold free elements you place by hand. Templates fill a page with sections. On phones, sections reflow and free elements stack in reading order.</p>
      <p class="sub">Shortcuts: Delete removes, arrows nudge (Shift for 10px), Ctrl+D duplicates, Ctrl+Z undoes, Esc deselects.</p>`;
  } else if(sel.part && !sel.eid){
    const s = secById(sel.sid), d = SECTIONS[s.type], pn = partNode(sel.sid, sel.part), o = getPO(s, sel.part); const z0 = o.z || (pn && parseFloat(getComputedStyle(pn).zoom)) || 1;
    const tf = pn && (pn.dataset.f ? pn : pn.querySelectorAll('[data-f]').length === 1 ? pn.querySelector('[data-f]') : null), im = pn && (pn.closest('[data-img]') || pn.querySelector('[data-img]'));
    const C = {text:'', media:'', style:'', position:''};
    if(tf){ const fp = 'props.' + tf.dataset.f; C.text = `<div class="f"><label for="ptx">Text</label><textarea id="ptx" data-path="${esc(fp)}" style="min-height:56px">${esc(getPath(s, fp) == null ? '' : getPath(s, fp))}</textarea></div><p class="sub">Or tap the text on the page again to type in place.</p>`; }
    if(im) C.media = imgField('props.' + im.dataset.img, getPath(s, 'props.' + im.dataset.img) || '', 'Picture');
    const num = (k, l, v, ph) => `<label class="f"><span>${l}</span><input type="number" data-pp="${k}" value="${v == null ? '' : v}" placeholder="${ph}"></label>`;
    C.style = `<div class="f"><label for="pz">Scale: ${Math.round(z0 * 100)}%</label><input type="range" id="pz" min="0.2" max="3" step="0.01" data-pp="z" value="${z0}"></div>
      <div class="row2">${num('w', 'Width (px)', o.w, pn ? Math.round(pn.offsetWidth) : '')}${num('h', 'Height (px)', o.h, pn ? Math.round(pn.offsetHeight) : '')}</div><p class="sub">Leave width or height empty to let it size itself. Corner handles scale it; side handles change width or height.</p>`;
    C.position = `<div class="row2">${num('dx', 'Move right (px)', o.dx || 0, 0)}${num('dy', 'Move down (px)', o.dy || 0, 0)}</div><p class="sub">Drag the selected part on the page to move it. Arrow keys nudge it.</p>
      <div class="acts"><button class="btn2 sm" data-act="hide">${o.hide ? 'Show it' : 'Hide it'}</button><button class="btn2 sm" data-act="reset">Reset size and place</button></div>`;
    h = `<h3 class="pt">${esc(partName(pn))}</h3><p class="sub">Part of the ${esc(d.name)}. Changes here apply to the <b>${view === 'mobile' ? 'phone' : 'desktop'}</b> layout${view === 'mobile' ? '' : ' and carry to phones unless you change them there'}.</p>
      <div class="acts"><button class="btn2 sm" data-act="parent">Up a level</button><button class="btn2 sm" data-act="section">Whole section</button></div>` + catsHTML(C);
  } else if(!sel.eid){
    const s = secById(sel.sid), d = SECTIONS[s.type];
    const C = {text:'', links:'', lists:'', media:'', style:'', motion:''};
    for(const f of d.fields) C[fieldCat(f)] += fieldHTML(f, 'props.', s.props[f.k]);
    C.links += `<div class="f"><label for="sAnchor">Link name (#), so buttons can jump here</label><input type="text" id="sAnchor" value="${esc(s.anchor || '')}" placeholder="${s.id}"></div>`;
    C.media += `<p class="grp">Parallax background</p>` + imgField('bgImg', s.bgImg || '', 'Background image behind this section');
    C.motion = `<div class="f"><label for="sAnim">Transition in</label><select id="sAnim">${SEC_ANIMS.map(([k, l]) => `<option value="${k}"${(s.anim || 'none') === k ? ' selected' : ''}>${l}</option>`).join('')}</select></div>` +
      (s.bgImg ? `<div class="f"><label for="sBgPar">Parallax depth: ${s.bgPar == null ? .2 : s.bgPar}</label><input type="range" id="sBgPar" min="0" max="0.5" step="0.05" data-path="bgPar" data-num value="${s.bgPar == null ? .2 : s.bgPar}"></div><div class="f"><label for="sBgDim">Tint over the image: ${s.bgDim == null ? .4 : s.bgDim}</label><input type="range" id="sBgDim" min="0" max="0.9" step="0.05" data-path="bgDim" data-num value="${s.bgDim == null ? .4 : s.bgDim}"></div>` : '<p class="sub">Add a background image under Pictures and it slides slower than the page as you scroll. See it in Preview.</p>');
    h = `<h3 class="pt">${esc(d.name)}</h3><p class="sub">${esc(d.desc)}</p>
      <div class="acts"><button class="btn2 sm" data-act="up">Move up</button><button class="btn2 sm" data-act="down">Move down</button><button class="btn2 sm" data-act="dup">Duplicate</button><button class="btn2 sm danger" data-act="del">Delete</button></div>` + catsHTML(C);
  } else {
    const e = elById(sel.sid, sel.eid), p = e.props, an = e.anim || {type:'none'};
    const C = {text:'', links:'', media:'', style:'', motion:'', position:''};
    h = `<h3 class="pt">${esc(ELEMENTS[e.kind].name)}</h3><p class="sub">Drag to move, pull the handles to resize. ${TEXTY.includes(e.kind) ? 'Double-click to type.' : ''}</p><div class="acts"><button class="btn2 sm" data-act="dup">Duplicate</button><button class="btn2 sm danger" data-act="del">Delete</button></div>`;
    if('text' in p) C.text += `<div class="f"><label for="eText">Text</label><textarea id="eText" data-path="props.text" style="min-height:56px">${esc(p.text)}</textarea></div>`;
    if('word' in p) C.text += `<div class="f"><label for="eWord">Word behind the subject</label><input type="text" id="eWord" data-path="props.word" value="${esc(p.word)}"></div>`;
    if('url' in p) C.links += `<div class="f"><label for="eUrl">Video link (YouTube, Vimeo or an .mp4 address)</label><input type="text" id="eUrl" data-path="props.url" value="${esc(p.url)}"></div><p class="sub">The video plays when a visitor clicks it on the published page. This viewer blocks other sites, so it shows the cover only.</p>` , C.text += `<div class="f"><label for="eCap">Caption</label><input type="text" id="eCap" data-path="props.caption" value="${esc(p.caption)}"></div>`;
    if('href' in p) C.links += `<div class="f"><label for="eHref">Link (#section, page.html or https://)</label><input type="text" id="eHref" data-path="props.href" value="${esc(p.href)}"></div>`;
    if('items' in p) C.media += fieldHTML(L('items','Slides',[T('src','Image','img')]), 'props.', p.items) + `<div class="f"><label for="eInt">Change every: ${p.interval}s</label><input type="range" id="eInt" min="1.5" max="8" step=".5" data-path="props.interval" data-num value="${p.interval}"></div>`;
    if('src' in p) C.media += imgField('props.src', p.src, e.kind === 'phone' ? 'Screen' : e.kind === 'video' ? 'Cover image' : 'Image');
    if('plate' in p) C.media += imgField('props.plate', p.plate, 'Photo') + imgField('props.cut', p.cut, 'Cut-out in front of the word');
    if('icon' in p) C.media += iconField('props.icon', p.icon, 'Icon');
    if('style' in p && e.kind === 'title') C.style += `<div class="f"><span>Title style</span><div class="seg">${['solid','outline','accent','gradient','highlight'].map(o => `<button data-set="props.style" data-v="${o}" aria-pressed="${p.style === o}">${o}</button>`).join('')}</div></div>`;
    if('fs' in p) C.style += `<div class="f"><label for="eFs">Size: ${p.fs}px</label><input type="range" id="eFs" min="10" max="220" data-path="props.fs" data-num value="${p.fs}"></div>`;
    if('font' in p) C.style += `<div class="f"><span>Font</span><div class="seg">${['display','body'].map(o => `<button data-set="props.font" data-v="${o}" aria-pressed="${p.font === o}">${o === 'display' ? 'Headline' : 'Body'}</button>`).join('')}</div></div>`;
    if('align' in p) C.style += `<div class="f"><span>Align</span><div class="seg">${['left','center','right'].map(o => `<button data-set="props.align" data-v="${o}" aria-pressed="${p.align === o}">${o}</button>`).join('')}</div></div>`;
    if('color' in p) C.style += colorField('props.color', p.color, e.kind === 'icon' ? 'Colour' : 'Text colour');
    if('fill' in p) C.style += colorField('props.fill', p.fill, 'Fill');
    if('style' in p && e.kind !== 'title') C.style += `<div class="f"><span>Style</span><div class="seg">${['solid','ghost'].map(o => `<button data-set="props.style" data-v="${o}" aria-pressed="${p.style === o}">${o}</button>`).join('')}</div></div>`;
    if('fit' in p) C.style += `<div class="f"><span>Fit</span><div class="seg">${['cover','contain'].map(o => `<button data-set="props.fit" data-v="${o}" aria-pressed="${p.fit === o}">${o === 'cover' ? 'Fill box' : 'Whole image'}</button>`).join('')}</div></div>`;
    if('shape' in p) C.style += `<div class="f"><span>Shape</span><div class="seg">${['rect','circle'].map(o => `<button data-set="props.shape" data-v="${o}" aria-pressed="${p.shape === o}">${o === 'rect' ? 'Rectangle' : 'Circle'}</button>`).join('')}</div></div>`;
    if('radius' in p) C.style += `<div class="f"><label for="eRad">Corners: ${p.radius}px</label><input type="range" id="eRad" min="0" max="240" data-path="props.radius" data-num value="${p.radius}"></div>`;
    C.style += `<div class="f"><label for="eOp">Opacity: ${Math.round((p.opacity == null ? 1 : p.opacity) * 100)}%</label><input type="range" id="eOp" min="0.1" max="1" step="0.05" data-path="props.opacity" data-num value="${p.opacity == null ? 1 : p.opacity}"></div>`;
    if('speed' in p) C.motion += `<div class="f"><label for="eSpd">Parallax depth: ${p.speed}</label><input type="range" id="eSpd" min="-0.4" max="0.4" step="0.05" data-path="props.speed" data-num value="${p.speed}"></div><p class="sub">The picture drifts inside its frame as the page scrolls. Higher is deeper; negative moves the other way. See it in Preview.</p>`;
    C.motion += `<div class="f"><label for="eAnim">Animation</label><select id="eAnim">${[['none','None'],['fade','Fade in'],['rise','Rise in'],['zoom','Zoom in'],['pop','Pop in'],['slide','Slide in from left'],['parallax','Parallax while scrolling']].map(([k, l]) => `<option value="${k}"${an.type === k ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
      ${an.type === 'parallax' ? `<div class="f"><label for="eSp">Speed: ${an.speed || .1}</label><input type="range" id="eSp" min="-0.4" max="0.4" step="0.02" data-path="anim.speed" data-num value="${an.speed || .1}"></div>` : an.type !== 'none' ? `<div class="f"><label for="eDl">Delay: ${an.delay || 0}s</label><input type="range" id="eDl" min="0" max="1.2" step="0.1" data-path="anim.delay" data-num value="${an.delay || 0}"></div>` : ''}`;
    C.position = `<p class="sub">Position on a 1200px-wide page</p><div class="row4">${['x','y','w','h'].filter(k => k !== 'h' || !TEXTY.includes(e.kind)).map(k => `<label class="f"><span>${k.toUpperCase()}</span><input type="number" data-path="${k}" data-num value="${Math.round(e[k] || 0)}"></label>`).join('')}</div>
      <div class="acts"><button class="btn2 sm" data-act="front">Bring forward</button><button class="btn2 sm" data-act="back">Send backward</button></div>`;
    h += catsHTML(C);
  }
  i.innerHTML = h;
  if(focusField){ const f = i.querySelector(`[data-imgf="${focusField}"],[data-path="${focusField}"],[data-icpick="${focusField}"]`) || i.querySelector(`details.li[open]`); const c = f && f.closest('[data-catp]'); if(c) showCat(c.dataset.catp); if(f) f.scrollIntoView({block:'center'}); }
}
function selTarget(){ if(!sel) return null; return sel.eid ? elById(sel.sid, sel.eid) : secById(sel.sid); }

/* ---------- actions ---------- */
function select(s){ sel = s; focusField = null; if(editing) endEdit(); if(s && tab !== 'edit' && tab !== 'layers'){ tab = 'edit'; renderRail(); } drawOv(); renderInsp(); if(tab === 'layers') renderDrawer(); showPanel(); }
function showPanel(){ $('#insp').hidden = tab !== 'edit'; $('#drawer').hidden = tab === 'edit'; document.body.classList.toggle('sheet', sheet); const t = TABS.find(x => x[0] === tab); $('#pName').textContent = t ? t[1] : ''; }
/* panel: docked (default), small, floating (undocked) or minimized; remembered in this browser */
const pst = Object.assign({mode:'dock', compact:false}, (() => { try { return JSON.parse(localStorage.getItem('ws-panel')) || {}; } catch(e) { return {}; } })());
function applyPanel(){
  const b = document.body, pn = $('#panel');
  b.classList.toggle('p-compact', !!pst.compact); b.classList.toggle('p-float', pst.mode === 'float'); b.classList.toggle('p-min', pst.mode === 'min');
  $('#pCompact').setAttribute('aria-pressed', !!pst.compact); $('#pCompact').title = pst.compact ? 'Full-size panel' : 'Small panel';
  $('#pFloat').title = pst.mode === 'float' ? 'Dock the panel on the right' : 'Undock: float the panel over the page';
  if(pst.mode === 'float'){ const w = Math.min(pst.w || 340, innerWidth - 20), h = Math.min(pst.h || Math.round(innerHeight * .72), innerHeight - 20); pn.style.setProperty('--pw', w + 'px'); pn.style.setProperty('--ph', h + 'px'); pn.style.setProperty('--px', Math.max(4, Math.min(innerWidth - w - 4, pst.x == null ? innerWidth - w - 90 : pst.x)) + 'px'); pn.style.setProperty('--py', Math.max(4, Math.min(innerHeight - 60, pst.y == null ? 64 : pst.y)) + 'px'); }
  try { localStorage.setItem('ws-panel', JSON.stringify(pst)); } catch(e) {}
  requestAnimationFrame(() => { layout(); if(tab === 'templates') fitIn($('#drawer')); });
}
$('#pCompact').onclick = () => { pst.compact = !pst.compact; applyPanel(); };
$('#pFloat').onclick = () => { pst.mode = pst.mode === 'float' ? 'dock' : 'float'; applyPanel(); };
$('#pMin').onclick = () => { pst.mode = 'min'; applyPanel(); const t = document.createElement('div'); t.className = 'pmin-tip'; t.textContent = 'Panel minimized. Click any icon on the right to open it.'; document.body.append(t); setTimeout(() => t.remove(), 2600); };
{ let pd = null; const pn = $('#panel');
  $('#pbar').addEventListener('pointerdown', e => { if(pst.mode !== 'float' || e.target.closest('button') || isPhone()) return; const r = pn.getBoundingClientRect(); pd = {dx:e.clientX - r.left, dy:e.clientY - r.top}; $('#pbar').setPointerCapture(e.pointerId); e.preventDefault(); });
  $('#pbar').addEventListener('pointermove', e => { if(!pd) return; pst.x = Math.round(Math.max(0, Math.min(innerWidth - 120, e.clientX - pd.dx))); pst.y = Math.round(Math.max(0, Math.min(innerHeight - 40, e.clientY - pd.dy))); pn.style.setProperty('--px', pst.x + 'px'); pn.style.setProperty('--py', pst.y + 'px'); });
  $('#pbar').addEventListener('pointerup', () => { if(pd){ pd = null; applyPanel(); } });
  $('#pbar').addEventListener('dblclick', e => { if(!e.target.closest('button') && !isPhone()){ pst.mode = pst.mode === 'float' ? 'dock' : 'float'; applyPanel(); } });
  new ResizeObserver(() => { if(pst.mode !== 'float' || isPhone()) return; const r = pn.getBoundingClientRect(); if(r.width && (Math.abs(r.width - (pst.w || 0)) > 2 || Math.abs(r.height - (pst.h || 0)) > 2)){ pst.w = Math.round(r.width); pst.h = Math.round(r.height); try { localStorage.setItem('ws-panel', JSON.stringify(pst)); } catch(e) {} } }).observe(pn); }
const isPhone = () => matchMedia('(max-width:760px)').matches;
let sheet = false;
$('#sheetX').onclick = () => { sheet = false; showPanel(); };
function act(kind){
  if(sel && sel.part && !sel.eid) return partAct(kind);
  if(kind === 'props'){ tab = 'edit'; sheet = true; renderRail(); renderInsp(); return; }
  if(!sel) return; const secs = page().sections;
  if(sel.eid){
    const s = secById(sel.sid), e = elById(sel.sid, sel.eid);
    if(kind === 'del') change(() => { s.elements = s.elements.filter(x => x !== e); sel = {sid:s.id}; });
    if(kind === 'dup') change(() => { const c = clone(e); c.id = uid('e'); c.x += 24; c.y += 24; c.z = maxZ(s) + 1; s.elements.push(c); sel = {sid:s.id, eid:c.id}; });
    if(kind === 'front') change(() => { e.z = (e.z || 1) + 1; });
    if(kind === 'back') change(() => { e.z = Math.max(0, (e.z || 1) - 1); });
    return;
  }
  const i = secs.findIndex(x => x.id === sel.sid);
  if(kind === 'up' && i > 0) change(() => { [secs[i - 1], secs[i]] = [secs[i], secs[i - 1]]; });
  if(kind === 'down' && i < secs.length - 1) change(() => { [secs[i + 1], secs[i]] = [secs[i], secs[i + 1]]; });
  if(kind === 'dup') change(() => { const c = clone(secs[i]); c.id = uid('s'); c.anchor = ''; (c.elements || []).forEach(e => e.id = uid('e')); secs.splice(i + 1, 0, c); sel = {sid:c.id}; });
  if(kind === 'del') change(() => { secs.splice(i, 1); sel = null; });
  requestAnimationFrame(() => { const n = sel && frame.querySelector(`[data-sid="${sel.sid}"]`); if(n && (kind === 'up' || kind === 'down' || kind === 'dup')) n.scrollIntoView({block:'nearest', behavior:'smooth'}); });
}
const maxZ = s => Math.max(0, ...(s.elements || []).map(e => e.z || 1));
function addSection(type, index){
  const s = {id:uid('s'), type, props:clone(SECTIONS[type].props), anim:'none', elements:[]};
  const secs = page().sections; if(index == null){ const i = sel ? secs.findIndex(x => x.id === sel.sid) : -1; index = i >= 0 ? i + 1 : secs.length; }
  change(() => { secs.splice(index, 0, s); sel = {sid:s.id}; });
  requestAnimationFrame(() => frame.querySelector(`[data-sid="${s.id}"]`)?.scrollIntoView({block:'center', behavior:'smooth'}));
  toast(`${SECTIONS[type].name} added`);
}
function addElement(kind, sid, x, y, extra={}){
  const secs = page().sections; if(!secs.length){ addSection('blank'); sid = page().sections[0].id; }
  if(!sid){ sid = sel ? sel.sid : visibleSection(); }
  const s = secById(sid), def = ELEMENTS[kind]; const sn = frame.querySelector(`[data-sid="${sid}"]`);
  const w = def.w, hgt = def.h || 80; const secH = sn ? sn.offsetHeight * 1200 / frame.offsetWidth : 600;
  if(x == null){ x = 600 - w / 2; y = Math.max(20, Math.min(secH - hgt - 20, secH / 2 - hgt / 2)); let n = 0; while(n < 12 && (s.elements || []).some(o => Math.abs(o.x - x) < 8 && Math.abs(o.y - y) < 8)){ x += 32; y += 32; n++; } }
  const e = {id:uid('e'), kind, x:Math.round(x), y:Math.round(y), w, h:def.h, z:maxZ(s) + 1, props:Object.assign(clone(def.props), extra), anim:{type:'none'}};
  if(view === 'mobile') toast('Added. Switch to Desktop to place it freely; on phones elements stack.');
  change(() => { (s.elements = s.elements || []).push(e); sel = {sid, eid:e.id}; });
}
function visibleSection(){
  const mid = stage.getBoundingClientRect().top + stage.clientHeight / 2; let best = null, bd = 1e9;
  for(const n of $$('.sec', frame)){ const r = n.getBoundingClientRect(); const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid)); if(d < bd){ bd = d; best = n.dataset.sid; } }
  return best || page().sections[0].id;
}

/* ---------- parts: any piece inside a section can be selected, resized, scaled, moved or hidden ---------- */
const pKey = () => view === 'mobile' ? 'partsM' : 'parts';
function partOf(n, sn){ // the piece the pointer is on, or null for the section itself
  if(!n || !sn) return null; if(n.closest('svg')) n = n.closest('svg');
  if(n === sn || n.closest('.els,.secbg') || !sn.contains(n)) return null;
  const ids = []; let c = n;
  while(c && c !== sn){ const p = c.parentElement; let kids = [...p.children]; if(p === sn) kids = kids.filter(k => !k.matches('.secbg,style,.els')); ids.unshift(kids.indexOf(c) + 1); c = p; }
  return ids.length > 1 ? ids.join('/') : null;
}
const partNode = (sid, path) => { try { return frame.querySelector(partSel(sid, path)); } catch(e) { return null; } };
function partName(n){
  if(!n) return 'Part'; const c = n.classList;
  if(c.contains('ph')) return 'Phone'; if(c.contains('ph-scr')) return 'Phone screen'; if(n.tagName === 'svg') return 'Icon'; if(n.tagName === 'IMG' || n.dataset.img) return 'Picture';
  if(n.matches('a.btn,.btn,button,.k-b')) return 'Button'; if(n.matches('h1,h2,h3,h4')) return 'Heading'; if(n.dataset.f || n.matches('p,small,span,b,em,label')) return 'Text';
  if(n.matches('li,article,[class*=card],[class*=-c],.kt,.tile')) return 'Card'; return 'Box';
}
const getPO = (sec, path, make) => { const k = pKey(); if(make){ sec[k] = sec[k] || {}; sec[k][path] = sec[k][path] || {}; } return (sec[k] || {})[path] || {}; };
function cleanPO(sec, path){ const k = pKey(), o = sec[k] && sec[k][path]; if(o && !Object.keys(o).some(x => o[x] != null && o[x] !== false && o[x] !== 0 && !(x === 'z' && o[x] === 1))){ delete sec[k][path]; if(!Object.keys(sec[k]).length) delete sec[k]; } }
function partAct(kind){
  const s = secById(sel.sid), path = sel.part;
  if(kind === 'del' || kind === 'hide') change(() => { const o = getPO(s, path, true); o.hide = !o.hide; cleanPO(s, path); });
  if(kind === 'reset') change(() => { const k = pKey(); if(s[k]){ delete s[k][path]; if(!Object.keys(s[k]).length) delete s[k]; } });
  if(kind === 'parent'){ const segs = path.split('/'); segs.pop(); select(segs.length > 1 ? {sid:s.id, part:segs.join('/')} : {sid:s.id}); }
  if(kind === 'section') select({sid:s.id});
  if(kind === 'props'){ tab = 'edit'; sheet = true; renderRail(); renderInsp(); showPanel(); }
}

/* ---------- pointer: select, move, resize on the canvas ---------- */
let drag = null;
frame.addEventListener('click', e => { if(!e.target.closest('[contenteditable]')) e.preventDefault(); });
frame.addEventListener('submit', e => e.preventDefault());
frame.addEventListener('pointerdown', e => {
  if(e.button !== 0 || e.target.closest('[contenteditable]')) return;
  const dot = e.target.closest('[data-ds-dot]'); const sn = e.target.closest('.sec'); if(!sn) { select(null); return; }
  const sid = sn.dataset.sid;
  if(dot){ slides[sid] = +dot.dataset.dsDot; renderCanvas(); select({sid}); return; }
  const en = e.target.closest('.el');
  if(en){ const eid = en.dataset.eid; if(!sel || sel.eid !== eid) select({sid, eid});
    if(view !== 'desktop') return; const el = elById(sid, eid);
    drag = {mode:'move', sid, eid, sx:e.clientX, sy:e.clientY, ox:el.x, oy:el.y, before:JSON.stringify(site), moved:false, node:en}; frame.setPointerCapture(e.pointerId); e.preventDefault(); return; }
  const im = e.target.closest('[data-img]'), pp = partOf(e.target, sn);
  if(pp && sel && sel.sid === sid && sel.part && !sel.eid){ const cur = partNode(sid, sel.part);
    if(cur && cur.contains(e.target)){ const o = getPO(secById(sid), sel.part); drag = {mode:'pmove', sid, part:sel.part, deeper:pp, sx:e.clientX, sy:e.clientY, o:{dx:o.dx || 0, dy:o.dy || 0}, before:JSON.stringify(site), moved:false, node:cur}; frame.setPointerCapture(e.pointerId); if(e.pointerType === 'mouse') e.preventDefault(); return; } }
  if(pp){ if(!sel || sel.sid !== sid || sel.part !== pp) select({sid, part:pp}); }
  else if(!sel || sel.sid !== sid || sel.eid || sel.part) select({sid});
  if(im){ focusField = 'props.' + im.dataset.img; renderInsp(); }
  else { const tf = e.target.closest('[data-f]'); if(tf){ focusField = 'props.' + tf.dataset.f; renderInsp(); } }
});
ov.addEventListener('pointerdown', e => {
  const hp = e.target.closest('[data-hp]');
  if(hp && sel && sel.part){ const node = partNode(sel.sid, sel.part); if(!node) return; const s = secById(sel.sid), o = getPO(s, sel.part), r = node.getBoundingClientRect(), cs = getComputedStyle(node);
    const cw = parseFloat(cs.width) || node.offsetWidth || 1, ch = parseFloat(cs.height) || node.offsetHeight || 1;
    drag = {mode:'presize', dir:hp.dataset.hp, sid:sel.sid, part:sel.part, sx:e.clientX, sy:e.clientY, o:{w:cw, h:ch, z:o.z || parseFloat(cs.zoom) || 1, kx:r.width / scale / cw || 1, ky:r.height / scale / ch || 1, sw:r.width, sh:r.height, inl:cs.display === 'inline'}, before:JSON.stringify(site), moved:false, node};
    ov.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); return; }
  const hd = e.target.closest('[data-h]'); if(!hd || !sel || !sel.eid) return;
  const el = elById(sel.sid, sel.eid), node = frame.querySelector(`[data-eid="${sel.eid}"]`);
  drag = {mode:'resize', dir:hd.dataset.h, sid:sel.sid, eid:sel.eid, sx:e.clientX, sy:e.clientY, o:{x:el.x, y:el.y, w:el.w, h:el.h || node.offsetHeight * 1200 / frame.offsetWidth, fs:el.props.fs}, before:JSON.stringify(site), node};
  ov.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation();
});
ov.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if(b) act(b.dataset.act); });
function partMove(e){
  const d = drag, s = secById(d.sid); const dxs = e.clientX - d.sx, dys = e.clientY - d.sy; if(Math.abs(dxs) + Math.abs(dys) > 4) d.moved = true; if(!d.moved) return;
  const o = getPO(s, d.part, true);
  if(d.mode === 'pmove'){ const k = d.node.getBoundingClientRect().width / scale / (d.node.offsetWidth || 1) || 1; o.dx = Math.round(d.o.dx + dxs / scale / k); o.dy = Math.round(d.o.dy + dys / scale / k); d.node.style.translate = `${o.dx}px ${o.dy}px`; }
  else { const D = d.dir, O = d.o;
    if(D.length === 2){ const f = Math.max(.1, Math.max((O.sw + (D.includes('e') ? dxs : -dxs)) / O.sw, (O.sh + (D.includes('s') ? dys : -dys)) / O.sh)); o.z = Math.round(O.z * f * 100) / 100; d.node.style.zoom = o.z; }
    else { if(O.inl) o.ib = true; if(D === 'e' || D === 'w') o.w = Math.max(10, Math.round(O.w + (D === 'e' ? dxs : -dxs) / scale / O.kx)); if(D === 's' || D === 'n') o.h = Math.max(6, Math.round(O.h + (D === 's' ? dys : -dys) / scale / O.ky));
      if(o.ib) d.node.style.display = 'inline-block'; if(o.w != null) d.node.style.setProperty('width', o.w + 'px', 'important'), d.node.style.setProperty('max-width', 'none', 'important'), d.node.style.setProperty('flex', 'none', 'important'); if(o.h != null) d.node.style.setProperty('height', o.h + 'px', 'important'), d.node.style.setProperty('min-height', '0', 'important'); } }
  drawOv();
}
function onMove(e){
  if(!drag) return;
  if(drag.mode === 'pmove' || drag.mode === 'presize') return partMove(e);
  const unit = (view === 'desktop' ? 1 : 1200 / 390) / scale;
  const dx = (e.clientX - drag.sx) * unit, dy = (e.clientY - drag.sy) * unit;
  const el = elById(drag.sid, drag.eid); const s = secById(drag.sid); if(!el) return;
  if(Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true;
  guides = [];
  if(drag.mode === 'move'){
    let x = drag.ox + dx, y = drag.oy + dy; const w = el.w, h = el.h || drag.node.offsetHeight;
    const th = 6 / scale; const sn = frame.querySelector(`[data-sid="${drag.sid}"]`); const secH = sn.offsetHeight;
    if(!e.shiftKey){
      const xs = [[0, 0], [600, 600], [1200, 1200]], ys = [[secH / 2, secH / 2]];
      for(const o of s.elements) if(o.id !== el.id){ const oh = o.h || frame.querySelector(`[data-eid="${o.id}"]`).offsetHeight; xs.push([o.x, o.x], [o.x + o.w, o.x + o.w], [o.x + o.w / 2, o.x + o.w / 2]); ys.push([o.y, o.y], [o.y + oh, o.y + oh], [o.y + oh / 2, o.y + oh / 2]); }
      let gx = null, gy = null;
      for(const [v] of xs){ for(const [off] of [[0], [w / 2], [w]]){ if(gx == null && Math.abs(x + off - v) < th){ x = v - off; gx = v; } } }
      for(const [v] of ys){ for(const [off] of [[0], [h / 2], [h]]){ if(gy == null && Math.abs(y + off - v) < th){ y = v - off; gy = v; } } }
      const sr = rel(sn);
      if(gx != null) guides.push(`<div class="guide" style="left:${sr.x + gx * scale}px;top:${sr.y}px;width:1px;height:${sr.h}px"></div>`);
      if(gy != null) guides.push(`<div class="guide" style="left:${sr.x}px;top:${sr.y + gy * scale}px;width:${sr.w}px;height:1px"></div>`);
    }
    el.x = Math.round(x); el.y = Math.round(y);
    drag.node.style.setProperty('--x', el.x); drag.node.style.setProperty('--y', el.y);
  } else {
    const o = drag.o, d = drag.dir, texty = TEXTY.includes(el.kind);
    let x = o.x, y = o.y, w = o.w, h = o.h;
    if(d.includes('e')) w = o.w + dx; if(d.includes('w')){ w = o.w - dx; x = o.x + dx; }
    if(d.includes('s')) h = o.h + dy; if(d.includes('n')){ h = o.h - dy; y = o.y + dy; }
    w = Math.max(30, w); h = Math.max(4, h);
    if(d.length === 2 && !texty && !e.shiftKey){ const r = o.w / o.h; if(Math.abs(dx) > Math.abs(dy)) h = w / r; else w = h * r; if(d.includes('w')) x = o.x + o.w - w; if(d.includes('n')) y = o.y + o.h - h; }
    el.x = Math.round(x); el.y = Math.round(y); el.w = Math.round(w);
    if(texty){ if(d.length === 2 && o.fs) el.props.fs = Math.max(8, Math.round(o.fs * w / o.w)); }
    else el.h = Math.round(h);
    const n = drag.node; n.style.setProperty('--x', el.x); n.style.setProperty('--y', el.y); n.style.setProperty('--w', el.w); if(el.h) n.style.setProperty('--h', el.h); if(el.props.fs) n.style.setProperty('--fs', el.props.fs);
  }
  drawOv();
}
function onUp(){
  if(!drag) return; const d = drag; drag = null; guides = [];
  if(d.mode === 'pmove' || d.mode === 'presize'){
    if(d.moved){ undoS.push(d.before); redoS.length = 0; updUndo(); cleanPO(secById(d.sid), d.part); save(); renderCanvas(); renderInsp(); }
    else if(d.mode === 'pmove' && d.deeper && d.deeper !== d.part && d.deeper.startsWith(d.part + '/')) select({sid:d.sid, part:d.deeper});
    return; }
  if(d.moved){ undoS.push(d.before); redoS.length = 0; updUndo(); save(); renderInsp(); }
  layout();
}
frame.addEventListener('pointermove', onMove); ov.addEventListener('pointermove', onMove);
frame.addEventListener('pointerup', onUp); ov.addEventListener('pointerup', onUp);
frame.addEventListener('pointercancel', onUp); ov.addEventListener('pointercancel', onUp);
let hoverPart = null;
frame.addEventListener('pointerover', e => { const s = e.target.closest('.sec'); const id = s ? s.dataset.sid : null; const hp = s && e.pointerType === 'mouse' ? partOf(e.target, s) : null; if(id !== hoverSid || hp !== hoverPart){ hoverSid = id; hoverPart = hp; if(!drag) drawOv(); } });
frame.addEventListener('pointerleave', () => { hoverSid = null; hoverPart = null; if(!drag) drawOv(); });
stage.addEventListener('pointerdown', e => { if(e.target === stage || e.target === fwrap) select(null); });

/* inline text editing (double-click) */
frame.addEventListener('dblclick', e => { const t = (document.elementFromPoint(e.clientX, e.clientY) || e.target); startEdit(t.closest && t.closest('#frame [data-f], #frame [data-ef]')); });
let tapT = null;
frame.addEventListener('pointerdown', e => { if(e.pointerType !== 'mouse'){ const t = e.target.closest('[data-f],[data-ef]'); const sn = t && t.closest('.sec'), en = t && t.closest('.el'); const pn = t && sel && sel.part ? partNode(sel.sid, sel.part) : null; tapT = t && sel && sel.sid === sn.dataset.sid && (sel.eid || null) === (en ? en.dataset.eid : null) && !editing && (en || (pn && (pn === t || t.contains(pn)))) ? {t, x:e.clientX, y:e.clientY} : null; } }, true);
frame.addEventListener('pointerup', e => { if(tapT && e.pointerType !== 'mouse' && Math.hypot(e.clientX - tapT.x, e.clientY - tapT.y) < 8 && !(drag && drag.moved)){ const t = tapT.t; tapT = null; setTimeout(() => startEdit(t), 0); } else tapT = null; }, true);
function startEdit(t){
  if(!t || editing) return;
  const sn = t.closest('.sec'), en = t.closest('.el'); const sid = sn.dataset.sid, eid = en ? en.dataset.eid : null;
  if(!sel || sel.sid !== sid || (sel.eid || null) !== eid) select(eid ? {sid, eid} : {sid});
  editing = {node:t, sid, eid, path:t.dataset.f ? 'props.' + t.dataset.f : 'props.text', before:t.textContent};
  try { t.contentEditable = 'plaintext-only'; } catch(_) { t.contentEditable = 'true'; }
  if(t.contentEditable !== 'plaintext-only') t.contentEditable = 'true';
  t.focus(); const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  t.addEventListener('blur', endEdit, {once:true});
  t.addEventListener('keydown', k => { if(k.key === 'Escape'){ t.textContent = editing.before; t.blur(); } if(k.key === 'Enter' && !k.shiftKey && !(editing.eid && editing.path === 'props.text' && elById(editing.sid, editing.eid).kind === 'text')){ k.preventDefault(); t.blur(); } });
  t.addEventListener('input', () => layout());
}
function endEdit(){
  if(!editing) return; const ed = editing; editing = null; ed.node.removeAttribute('contenteditable');
  let v = ed.node.innerText.replace(/\n{3,}/g, '\n\n').trim(); if(ed.path.endsWith('.q')) v = v.replace(/^“|”$/g, '');
  const target = ed.eid ? elById(ed.sid, ed.eid) : secById(ed.sid);
  if(target && v !== String(getPath(target, ed.path))){ snap(); setPath(target, ed.path, v); save(); }
  renderCanvas(); renderInsp();
}

/* ---------- drag from the library (sections, elements, photos) ---------- */
let ldrag = null;
document.addEventListener('pointerdown', e => {
  const it = e.target.closest('[data-lib]'); if(!it || e.button !== 0 || e.pointerType === 'touch') return;
  ldrag = {kind:it.dataset.lib, type:it.dataset.type, ref:it.dataset.ref, icon:it.dataset.icon, sx:e.clientX, sy:e.clientY, started:false, label:it.dataset.lib === 'section' ? SECTIONS[it.dataset.type].name : it.dataset.lib === 'image' ? 'Photo' : ELEMENTS[it.dataset.type].name};
  e.preventDefault();
});
document.addEventListener('pointermove', e => {
  if(!ldrag) return;
  if(!ldrag.started){ if(Math.hypot(e.clientX - ldrag.sx, e.clientY - ldrag.sy) < 5) return; ldrag.started = true; ldrag.g = document.createElement('div'); ldrag.g.className = 'dragGhost'; ldrag.g.textContent = ldrag.label; document.body.append(ldrag.g); }
  ldrag.g.style.left = e.clientX + 'px'; ldrag.g.style.top = e.clientY + 'px';
  ldrag.target = dropTarget(e.clientX, e.clientY); drawOv();
});
document.addEventListener('pointerup', e => {
  if(!ldrag) return; const d = ldrag; ldrag = null; dropUI = null; if(d.g) d.g.remove();
  if(!d.started){ // a click adds it
    if(d.kind === 'section') addSection(d.type);
    else if(d.kind === 'element') addElement(d.type, null, null, null, d.icon ? {icon:d.icon} : {});
    else if(d.kind === 'image'){ const t = sel && sel.eid && elById(sel.sid, sel.eid); if(t && ('src' in t.props)) change(() => t.props.src = d.ref); else addElement('image', null, null, null, {src:d.ref}); }
    drawOv(); return;
  }
  const t = d.target; drawOv(); if(!t) return;
  if(t.type === 'section') addSection(d.type, t.index);
  else if(t.type === 'slot') change(() => { const s = secById(t.sid); setPath(s, 'props.' + t.path, d.ref); sel = {sid:s.id}; focusField = 'props.' + t.path; });
  else if(t.type === 'elimg') change(() => { const el = elById(t.sid, t.eid); if('src' in el.props) el.props.src = d.ref; else el.props.plate = d.ref; sel = {sid:t.sid, eid:t.eid}; });
  else if(t.type === 'place'){ const k = d.kind === 'image' ? 'image' : d.type; const def = ELEMENTS[k]; addElement(k, t.sid, t.x - def.w / 2, t.y - (def.h || 60) / 2, d.kind === 'image' ? {src:d.ref} : d.icon ? {icon:d.icon} : {}); }
});
function dropTarget(cx, cy){
  dropUI = null; const sr = stage.getBoundingClientRect();
  if(cx < sr.left || cx > sr.right || cy < sr.top || cy > sr.bottom) return null;
  const secs = $$('.sec', frame);
  if(ldrag.kind === 'section'){
    let idx = secs.length, y = secs.length ? rel(secs[secs.length - 1]).y + rel(secs[secs.length - 1]).h : 0;
    for(let i = 0; i < secs.length; i++){ const r = secs[i].getBoundingClientRect(); if(cy < r.top + r.height / 2){ idx = i; y = rel(secs[i]).y; break; } }
    dropUI = `<div class="insline" style="top:${y}px"></div>`; return {type:'section', index:idx};
  }
  const under = document.elementsFromPoint(cx, cy); const sn = under.map(n => n.closest && n.closest('.sec')).find(Boolean); if(!sn) return null;
  const sid = sn.dataset.sid;
  if(ldrag.kind === 'image'){
    const en = under.map(n => n.closest && n.closest('.el')).find(Boolean);
    if(en){ const el = elById(sid, en.dataset.eid); if(el && ('src' in el.props || 'plate' in el.props)){ const r = rel(en); dropUI = `<div class="secTarget" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"></div>`; return {type:'elimg', sid, eid:el.id}; } }
    const slots = under.filter(n => n.dataset && n.dataset.img != null && sn.contains(n)); const slot = slots.find(n => !/cut/.test(n.dataset.img)) || slots[0];
    if(slot){ const r = rel(slot); dropUI = `<div class="secTarget" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"></div>`; return {type:'slot', sid, path:slot.dataset.img}; }
  }
  const r = rel(sn), sb = sn.getBoundingClientRect(); dropUI = `<div class="secTarget" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"></div>`;
  const u = (view === 'desktop' ? 1 : 1200 / 390) / scale;
  return {type:'place', sid, x:(cx - sb.left) * u, y:(cy - sb.top) * u};
}

/* ---------- drawer and inspector events ---------- */
$('#rail').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if(!b) return; if(pst.mode === 'min' && !isPhone()){ pst.mode = 'dock'; applyPanel(); } if(isPhone()){ if(sheet && tab === b.dataset.tab){ sheet = false; showPanel(); return; } sheet = true; } tab = b.dataset.tab; renderRail(); if(tab === 'edit') renderInsp(); else renderDrawer(); showPanel(); });
$('#drawer').addEventListener('click', e => {
  if(e.target.closest('#psGo')){ ps.q = $('#psQ').value; photoSearch(); return; }
  const pc = e.target.closest('[data-pscopy]'); if(pc){ const x = ps.res[+pc.dataset.pscopy]; copyToUploads(x.full, x.credit); return; }
  const u = e.target.closest('[data-usetpl]'), ad = e.target.closest('[data-addtpl]'), th = e.target.closest('[data-theme]'), ls = e.target.closest('[data-ls]'), lm = e.target.closest('[data-lmove]');
  if(u){ const k = u.dataset.usetpl; confirmDlg(`Use “${TEMPLATES[k].name}” for this page?`, 'This replaces the sections on this page and the site theme. You can undo it.', 'Use template', () => change(() => { const t = TEMPLATES[k]; page().sections = t.build(); site.theme = Object.assign(clone(THEMES[t.theme]), {key:t.theme, font:t.font, radius:THEMES[t.theme].radius != null ? THEMES[t.theme].radius : site.theme.radius}); sel = null; })); }
  if(ad){ const t = TEMPLATES[ad.dataset.addtpl]; change(() => { page().sections.push(...t.build()); }); toast(`${t.name}: sections added at the end`); }
  const gm = e.target.closest('[data-gmode]'), gi = e.target.closest('[data-idea]');
  if(gm){ gen.mode = gm.dataset.gmode; gen.ideas = []; renderDrawer(); return; }
  if(gi){ const x = gen.ideas[+gi.dataset.idea]; Object.assign(gen, {base:x.base, harmony:x.harmony, mode:x.mode, font:x.font}); applyGen(x.base, x.harmony, x.mode, x.font); return; }
  if(e.target.closest('#gApply')){ applyGen(gen.base, gen.harmony, gen.mode, gen.font); toast('Theme applied to the whole site'); return; }
  if(e.target.closest('#gRand')){ const x = randomIdea(); Object.assign(gen, {base:x.base, harmony:x.harmony, mode:x.mode, font:x.font}); applyGen(x.base, x.harmony, x.mode, x.font); return; }
  if(e.target.closest('#gMore')){ gen.ideas = []; renderDrawer(); return; }
  if(th){ change(() => { const k = th.dataset.theme; site.theme = Object.assign(clone(THEMES[k]), {key:k, font:THEMES[k].font || site.theme.font, radius:THEMES[k].radius != null ? THEMES[k].radius : site.theme.radius}); }); }
  if(lm){ e.stopPropagation(); const [sid, dir] = lm.dataset.lmove.split(':'); sel = {sid}; act(+dir < 0 ? 'up' : 'down'); return; }
  if(ls){ select(ls.dataset.le ? {sid:ls.dataset.ls, eid:ls.dataset.le} : {sid:ls.dataset.ls}); frame.querySelector(`[data-${ls.dataset.le ? 'eid' : 'sid'}="${ls.dataset.le || ls.dataset.ls}"]`)?.scrollIntoView({block:'center', behavior:'smooth'}); }
  if(e.target.closest('#dropZone')) $('#fileIn').click();
});
$('#drawer').addEventListener('keydown', e => { if(e.target.id === 'psQ' && e.key === 'Enter'){ ps.q = e.target.value; photoSearch(); } });
$('#drawer').addEventListener('input', e => {
  if(e.target.id === 'elIcQ'){ elIcQ = e.target.value; $('#elIcons').innerHTML = elIconsHTML(); return; }
  if(e.target.id === 'psQ'){ ps.q = e.target.value; return; }
  if(e.target.id === 'psKey'){ try { localStorage.setItem('ws-key-' + ps.prov, e.target.value.trim()); } catch(err) {} return; }
  const t = e.target;
  if(t.dataset.tc){ site.theme[t.dataset.tc] = t.value; site.theme.key = 'custom'; applyTheme(frame); save(); }
  if(t.id === 'rad'){ site.theme.radius = +t.value; t.previousElementSibling.textContent = `Corner radius: ${t.value}px`; applyTheme(frame); save(); }
});
$('#drawer').addEventListener('change', e => {
  if(e.target.id === 'psProv'){ ps.prov = e.target.value; ps.res = []; ps.msg = ''; renderDrawer(); return; }
  const t = e.target; if(t.dataset.tc || t.id === 'rad'){ undoS.push(JSON.stringify(site)); renderDrawer(); layout(); }
  if(t.id === 'fontSel') change(() => { site.theme.font = t.value; });
  if(t.id === 'gBase'){ gen.base = t.value; } if(t.id === 'gHarm'){ gen.harmony = t.value; } if(t.id === 'gFont'){ gen.font = t.value; }
});
$('#drawer').addEventListener('dragover', e => { const z = e.target.closest('#dropZone'); if(z){ e.preventDefault(); z.classList.add('over'); } });
$('#drawer').addEventListener('drop', e => { const z = e.target.closest('#dropZone'); if(z){ e.preventDefault(); readFiles(e.dataTransfer.files); } });
$('#fileIn').addEventListener('change', e => { readFiles(e.target.files); e.target.value = ''; });
function readFiles(files){
  const list = Array.from(files).filter(f => /^image\/(png|jpeg|webp|gif)$/.test(f.type)); if(!list.length) return toast('Use PNG, JPG, WebP or GIF images.');
  let left = list.length;
  for(const f of list){ shrink(f).then(srcUrl => { media.push({id:uid('u'), src:srcUrl, label:f.name}); if(--left === 0){ saveMedia(); if(!home.hidden){ renderHome(); toast(list.length + ' image' + (list.length > 1 ? 's' : '') + ' added to your media'); return; } tab = 'photos'; renderRail(); renderDrawer(); if(pending){ const p = pending; pending = null; setImg(p, 'up:' + media[media.length - 1].id); closeDlg(); } toast(list.length + ' image' + (list.length > 1 ? 's' : '') + ' added to Photos'); } }); }
}
function shrink(file){ // keep uploads small enough for browser storage
  return new Promise(res => { const r = new FileReader(); r.onload = () => { if(file.type === 'image/gif') return res(r.result); const im = new Image(); im.onload = () => { const m = 1600, k = Math.min(1, m / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/webp', .85)); }; im.onerror = () => res(r.result); im.src = r.result; }; r.readAsDataURL(file); });
}

const insp = $('#insp'); let inspBefore = null;
insp.addEventListener('focusin', e => { if(e.target.matches('input,textarea,select')) inspBefore = JSON.stringify(site); });
insp.addEventListener('input', e => {
  const t = e.target, tg = selTarget();
  if(t.id === 'pTitle'){ page().title = t.value || 'Untitled'; renderTop(); save(); return; }
  if(t.id === 'pSlug'){ page().slug = t.value.replace(/[^\w-]/g, '-').toLowerCase() || 'page'; save(); return; }
  if(t.id === 'sAnchor'){ secById(sel.sid).anchor = t.value.replace(/[^\w-]/g, '-'); save(); renderCanvas(); return; }
  if(t.dataset.pp && sel && sel.part){ const s = secById(sel.sid), o = getPO(s, sel.part, true), k = t.dataset.pp, v = parseFloat(t.value); if(t.value === '' || isNaN(v)) delete o[k]; else o[k] = v; if(k === 'w'){ const pn = partNode(sel.sid, sel.part); if(pn && getComputedStyle(pn).display === 'inline') o.ib = true; } cleanPO(s, sel.part); save(); renderCanvas(); if(k === 'z'){ const lb = t.previousElementSibling; if(lb) lb.textContent = 'Scale: ' + Math.round((v || 1) * 100) + '%'; } return; }
  if(t.dataset.colorc && tg){ setPath(tg, t.dataset.colorc, t.value); save(); renderCanvas(); return; }
  if(!t.dataset.path || !tg) return;
  let v = t.dataset.bool != null ? t.checked : t.value; if(t.dataset.num != null){ v = parseFloat(v); if(isNaN(v)) return; }
  if(sel.eid && !tg.anim) tg.anim = {type:'none'};
  setPath(tg, t.dataset.path, v); save(); renderCanvas();
  if(t.type === 'range'){ const lb = t.previousElementSibling; if(lb) lb.textContent = lb.textContent.replace(/:.*/, ': ' + (t.id === 'eOp' ? Math.round(v * 100) + '%' : v + (t.id === 'eDl' || t.id === 'eInt' ? 's' : t.id === 'eSp' || t.id === 'eSpd' || t.id === 'sBgPar' ? '' : t.id === 'sBgDim' ? '' : 'px'))); }
});
insp.addEventListener('change', e => {
  const t = e.target;
  if(inspBefore && inspBefore !== JSON.stringify(site)){ undoS.push(inspBefore); redoS.length = 0; updUndo(); } inspBefore = JSON.stringify(site);
  if(t.id === 'sAnim') change(() => { secById(sel.sid).anim = t.value; }, {noSnap:true});
  if(t.id === 'eAnim') change(() => { const el = selTarget(); el.anim = {type:t.value, delay:0, speed:.1}; });
  if(t.tagName === 'SELECT' || t.type === 'checkbox') renderInsp();
  if(t.id === 'pTitle' || t.id === 'pSlug') renderTop();
});
insp.addEventListener('click', e => {
  const cb = e.target.closest('[data-cat]'); if(cb){ showCat(cb.dataset.cat); const pnl = cb.closest('aside'); if(pnl) pnl.scrollTop = 0; return; }
  const ip = e.target.closest('[data-icpick]'); if(ip){ e.preventDefault(); return iconDlg(ip.dataset.icpick); }
  const b = e.target.closest('button'); if(!b) return; const tg = selTarget();
  if(b.dataset.act) return act(b.dataset.act);
  if(b.id === 'dupPage'){ const p = clone(page()); p.id = uid('p'); p.title += ' copy'; p.slug += '-copy'; p.sections.forEach(s => { s.id = uid('s'); (s.elements || []).forEach(x => x.id = uid('e')); }); change(() => { site.pages.push(p); pageId = p.id; sel = null; }); return; }
  if(b.id === 'delPage'){ confirmDlg(`Delete the page “${page().title}”?`, 'You can undo this.', 'Delete page', () => change(() => { site.pages = site.pages.filter(p => p.id !== pageId); pageId = site.pages[0].id; sel = null; })); return; }
  if(b.dataset.set){ change(() => setPath(tg, b.dataset.set, b.dataset.v)); return; }
  if(b.dataset.color){ change(() => setPath(tg, b.dataset.color, b.dataset.v)); return; }
  if(b.dataset.pick){ e.preventDefault(); pickImage(b.dataset.pick); return; }
  if(b.dataset.clear){ change(() => setPath(tg, b.dataset.clear, '')); return; }
  if(b.dataset.show != null){ e.preventDefault(); slides[sel.sid] = +b.dataset.show; renderCanvas(); return; }
  if(b.dataset.la){ e.preventDefault(); const list = getPath(tg, b.dataset.la); change(() => list.push(clone(list[list.length - 1] || {}))); focusField = b.dataset.la + '.' + (list.length - 1) + '.'; renderInsp(); return; }
  if(b.dataset.ld){ e.preventDefault(); const [p, i] = b.dataset.ld.split(':'); const list = getPath(tg, p); if(list.length < 2) return toast('Keep at least one item'); change(() => list.splice(+i, 1)); return; }
  if(b.dataset.lm){ e.preventDefault(); const [p, i, dd] = b.dataset.lm.split(':'); const list = getPath(tg, p), j = +i + +dd; if(j < 0 || j >= list.length) return; change(() => { [list[i], list[j]] = [list[j], list[i]]; }); return; }
});

/* ---------- dialogs ---------- */
const modal = $('#modal'), dlg = $('#dlg'); let pending = null;
function openDlg(h){ dlg.innerHTML = h; modal.hidden = false; setTimeout(() => dlg.querySelector('button,input')?.focus(), 30); }
function closeDlg(){ modal.hidden = true; pending = null; }
modal.addEventListener('pointerdown', e => { if(e.target === modal) closeDlg(); });
function confirmDlg(title, body, ok, fn){ openDlg(`<h2>${esc(title)}</h2><p class="sub">${esc(body)}</p><div class="acts"><button class="btn2 pri" id="dOk">${esc(ok)}</button><button class="btn2" id="dNo">Cancel</button></div>`); $('#dOk').onclick = () => { closeDlg(); fn(); }; $('#dNo').onclick = closeDlg; }
function pickImage(path){
  pending = path;
  const all = [...allUploads().map(u => ['up:' + u.id, u.src, u.label]), ...Object.entries(BGS).map(([k, l]) => ['bg:' + k, src('bg:' + k, site), 'Background: ' + l]), ...Object.entries(A).map(([k, x]) => ['asset:' + k, IMG + x.f + '.webp', x.l])];
  openDlg(`<h2>Choose an image</h2><p class="sub">Cut-outs are images with a transparent background; they sit in front of the big word.</p><div class="acts"><button class="btn2" id="dUp">Upload from your device</button><button class="btn2" id="dNo">Cancel</button></div><div class="pick">${all.map(([r, s, l]) => `<button class="chk" data-ref="${esc(r)}" title="${esc(l)}"><span style="background-image:url('${esc(s)}')"></span></button>`).join('')}</div>`);
  $('#dNo').onclick = closeDlg; $('#dUp').onclick = () => $('#fileIn').click();
  dlg.querySelector('.pick').onclick = e => { const b = e.target.closest('[data-ref]'); if(!b) return; const p = pending; closeDlg(); setImg(p, b.dataset.ref); };
}
function setImg(path, ref){ const tg = selTarget(); if(!tg) return; focusField = path; change(() => setPath(tg, path, ref)); }

/* ---------- top bar ---------- */
$('#undo').onclick = () => restore(undoS, redoS);
$('#redo').onclick = () => restore(redoS, undoS);
$('#siteName').addEventListener('change', e => change(() => site.name = e.target.value || 'My site'));
$('#pageSel').addEventListener('change', e => { pageId = e.target.value; sel = null; renderAll(); stage.scrollTop = 0; });
$('#addPage').onclick = () => { const p = {id:uid('p'), title:'Page ' + (site.pages.length + 1), slug:'page-' + (site.pages.length + 1), sections:TEMPLATES.blank.build()}; p.sections[0].props.logo = site.name; change(() => { site.pages.push(p); pageId = p.id; sel = null; }); toast('New page added. Pick a template or drag in sections.'); tab = 'templates'; renderRail(); renderDrawer(); };
$('#vD').onclick = () => { view = 'desktop'; renderTop(); renderCanvas(); };
$('#vM').onclick = () => { view = 'mobile'; renderTop(); renderCanvas(); };
function zoomTo(ns, cx, cy){
  ns = Math.max(.05, Math.min(3, ns)); const r = stage.getBoundingClientRect(); if(cx == null){ cx = r.width / 2; cy = r.height / 2; }
  const w = fwrap.getBoundingClientRect(), fx = (r.left + cx - w.left) / scale, fy = (r.top + cy - w.top) / scale;
  zoom = ns; layout(); const w2 = fwrap.getBoundingClientRect();
  stage.scrollLeft += w2.left + fx * scale - (r.left + cx); stage.scrollTop += w2.top + fy * scale - (r.top + cy);
}
const ZSTEPS = [.05,.1,.15,.2,.25,.33,.5,.67,.75,.9,1,1.25,1.5,2,3];
$('#zIn').onclick = () => zoomTo(ZSTEPS.find(z => z > scale + .001) || 3);
$('#zOut').onclick = () => zoomTo([...ZSTEPS].reverse().find(z => z < scale - .001) || .05);
$('#zFit').onclick = () => { zoom = 'fit'; layout(); };
$('#zPage').onclick = () => { zoom = 'page'; layout(); stage.scrollTop = 0; };
stage.addEventListener('wheel', e => { if(!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = stage.getBoundingClientRect(); zoomTo(scale * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .006), e.clientX - r.left, e.clientY - r.top); }, {passive:false});
{ let pin = null; const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  stage.addEventListener('touchstart', e => { if(e.touches.length === 2){ pin = {d:dist(e.touches), s:scale}; } }, {passive:true});
  stage.addEventListener('touchmove', e => { if(!pin || e.touches.length !== 2) return; e.preventDefault(); const r = stage.getBoundingClientRect(); zoomTo(pin.s * dist(e.touches) / pin.d, (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top); }, {passive:false});
  stage.addEventListener('touchend', e => { if(e.touches.length < 2) pin = null; }, {passive:true}); }

/* keyboard */
document.addEventListener('keydown', e => {
  const typing = e.target.closest('input,textarea,select,[contenteditable]'); const mod = e.ctrlKey || e.metaKey;
  if(e.key === 'Escape'){ if(!modal.hidden) return closeDlg(); if(!$('#pv').hidden) return closePreview(); if(!typing) select(null); return; }
  if(typing || !home.hidden) return;
  if(mod && e.key.toLowerCase() === 'z'){ e.preventDefault(); e.shiftKey ? restore(redoS, undoS) : restore(undoS, redoS); return; }
  if(mod && e.key.toLowerCase() === 'y'){ e.preventDefault(); restore(redoS, undoS); return; }
  if(!sel) return;
  if(e.key === 'Delete' || e.key === 'Backspace'){ e.preventDefault(); act('del'); }
  if(mod && e.key.toLowerCase() === 'd'){ e.preventDefault(); act('dup'); }
  if(sel.eid && e.key.startsWith('Arrow')){ e.preventDefault(); const el = elById(sel.sid, sel.eid), n = e.shiftKey ? 10 : 1; const dx = e.key === 'ArrowLeft' ? -n : e.key === 'ArrowRight' ? n : 0, dy = e.key === 'ArrowUp' ? -n : e.key === 'ArrowDown' ? n : 0; change(() => { el.x += dx; el.y += dy; }, {canvasOnly:true}); }
  if(sel.part && e.key.startsWith('Arrow')){ e.preventDefault(); const s = secById(sel.sid), n = e.shiftKey ? 10 : 1; change(() => { const o = getPO(s, sel.part, true); o.dx = (o.dx || 0) + (e.key === 'ArrowLeft' ? -n : e.key === 'ArrowRight' ? n : 0); o.dy = (o.dy || 0) + (e.key === 'ArrowUp' ? -n : e.key === 'ArrowDown' ? n : 0); cleanPO(s, sel.part); }); }
  if(sel.eid && e.key === ']') act('front'); if(sel.eid && e.key === '[') act('back');
});

/* ---------- preview ---------- */
let stopRt = null, pvMode = 'desktop';
function openPreview(){
  const pv = $('#pv'), box = $('#pvScroll'); pv.hidden = false; box.className = pvMode === 'mobile' ? 'mob' : '';
  box.innerHTML = `<div class="site" style="${themeVars(site.theme)}">${renderPage(site, page(), {})}</div>`; box.scrollTop = 0;
  $('#pD').setAttribute('aria-pressed', pvMode === 'desktop'); $('#pM').setAttribute('aria-pressed', pvMode === 'mobile');
  if(stopRt) stopRt(); stopRt = RUNTIME(box.firstElementChild, box);
  if(pvMode === 'mobile'){ // the phone frame scrolls inside the preview; measure its "screen" as the visible height
    box.firstElementChild.style.setProperty('--vh', Math.min(box.clientHeight - 48, 844) + 'px'); }
}
function closePreview(){ $('#pv').hidden = true; if(stopRt) stopRt(); stopRt = null; $('#pvScroll').innerHTML = ''; }
$('#previewBtn').onclick = openPreview; $('#pvClose').onclick = closePreview;
$('#pD').onclick = () => { pvMode = 'desktop'; openPreview(); }; $('#pM').onclick = () => { pvMode = 'mobile'; openPreview(); };

/* ---------- export ---------- */
function download(name, text, type){ try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); return true; } catch(e) { return false; } }
async function copy(text, what){ try { await navigator.clipboard.writeText(text); toast(what + ' copied'); } catch(e) { toast('Copy was blocked here. Use Download instead.'); } }
async function inlineAssets(html){ // embed pack images and fonts so one .html file works anywhere
  const urls = [...new Set((html.match(/(img\/[0-9a-f]{16}\.webp|fonts\/[\w-]+\.woff2)/g) || []))]; let out = html;
  for(const u of urls){ try { const b = await (await fetch(u)).blob(); const d = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); out = out.split(u).join(d); } catch(e) {} }
  return out;
}
$('#exportBtn').onclick = () => {
  openDlg(`<h2>Export</h2><p class="sub">Every page becomes one HTML file with its scroll animations built in. No code needed to publish: upload the file to any static host.</p>
    <div class="acts"><button class="btn2 pri" id="xOne">Download this page (.html, images inside)</button><button class="btn2" id="xCopy">Copy this page's HTML</button></div>
    <p class="sub">The copied HTML points at the <b>img/</b> and <b>fonts/</b> folders, so keep it beside them. The download carries its own images.</p><hr>
    <p class="grp" style="margin-top:0">Save or move your work</p><div class="acts"><button class="btn2" id="xJson">Download site file (.json)</button><button class="btn2" id="xCopyJson">Copy site file</button><button class="btn2" id="xImport">Open a site file</button><button class="btn2 danger" id="xReset">Start over</button></div>
    <p class="sub">If a download does nothing here, this viewer blocks downloads: use Copy, or open the builder from the project zip.</p><div class="acts"><button class="btn2" id="dNo">Close</button></div>`);
  $('#dNo').onclick = closeDlg;
  $('#xOne').onclick = async e => { e.target.textContent = 'Packing images…'; const h = await inlineAssets(exportHTML(site, page())); download((page().slug || 'index') + '.html', h, 'text/html'); e.target.textContent = 'Download this page (.html, images inside)'; };
  $('#xCopy').onclick = () => copy(exportHTML(site, page()), 'HTML');
  $('#xJson').onclick = () => download((site.name || 'site').replace(/\W+/g, '-').toLowerCase() + '.json', JSON.stringify(siteForExport(site), null, 1), 'application/json');
  $('#xCopyJson').onclick = () => copy(JSON.stringify(siteForExport(site)), 'Site file');
  $('#xImport').onclick = () => $('#jsonIn').click();
  $('#xReset').onclick = () => confirmDlg('Start over from the App launch template?', 'Your current site is replaced. Undo still works until you reload.', 'Start over', () => change(() => { const keep = site.uploads; site = blankSite('ridanza'); site.uploads = keep; pageId = site.pages[0].id; sel = null; }));
};
let importAsNew = false;
$('#jsonIn').addEventListener('change', e => { const f = e.target.files[0]; if(!f) return; const r = new FileReader(); r.onload = () => { try { const s = JSON.parse(r.result); if(s.version !== 1 || !Array.isArray(s.pages)) throw 0; for(const p of s.pages) for(const sec of p.sections) if(!SECTIONS[sec.type]) throw 0; if(importAsNew || !projId){ importAsNew = false; const id = uid('w'); projects.unshift({id, name:s.name || 'Imported site', updated:Date.now()}); memOnly[id] = JSON.stringify(s); try { store.set(PK(id), s); store.set(LIST, projects); } catch(err) {} closeDlg(); openProject(id, s); toast('Site opened as a new project'); return; }
      change(() => { site = s; site.uploads = site.uploads || []; pageId = site.pages[0].id; sel = null; }); closeDlg(); toast('Site opened'); } catch(err) { toast('That file is not a site file from this builder.'); } }; r.readAsText(f); e.target.value = ''; });

/* ---------- start ---------- */
renderRail(); updUndo(); applyPanel();

/* ---------- home: templates first, then your projects ---------- */
const home = $('#home');
function ago(t){ const m = Math.round((Date.now() - t) / 60000); if(m < 1) return 'just now'; if(m < 60) return m + ' min ago'; const h = Math.round(m / 60); if(h < 24) return h + ' h ago'; const d = Math.round(h / 24); return d === 1 ? 'yesterday' : d + ' days ago'; }
function loadProj(id){ const raw = memOnly[id] ? JSON.parse(memOnly[id]) : store.get(PK(id)); return raw && raw.pages ? raw : null; }
function openProject(id, data){
  const s = data || loadProj(id); if(!s){ toast('That project could not be opened.'); return; }
  if(isPhone()){ view = 'mobile'; sheet = false; }
  projId = id; site = s; site.uploads = site.uploads || []; pageId = site.pages[0].id; sel = null; undoS.length = redoS.length = 0; updUndo();
  for(const k in slides) delete slides[k];
  tab = 'sections'; renderRail(); home.hidden = true; renderAll(); stage.scrollTop = 0; requestAnimationFrame(layout);
}
function newProject(tpl){
  const s = blankSite(tpl); s.name = tpl === 'blank' ? 'Untitled site' : TEMPLATES[tpl].name + ' site';
  if(tpl === 'blank') s.pages[0].sections[0].props.logo = 'My site';
  if(TEMPLATES[tpl] && TEMPLATES[tpl].phone) view = 'mobile';
  const id = uid('w'); projects.unshift({id, name:s.name, updated:Date.now(), tpl}); memOnly[id] = JSON.stringify(s);
  try { store.set(PK(id), s); store.set(LIST, projects); } catch(e) { toast('Browser storage is off: this project lasts until you close the page.'); }
  openProject(id, s);
}
function goHome(){ if(editing) endEdit(); clearTimeout(saveT); if(projId){ const meta = projects.find(p => p.id === projId); if(meta){ meta.name = site.name; meta.updated = Date.now(); } memOnly[projId] = JSON.stringify(site); try { store.set(PK(projId), site); store.set(LIST, projects); } catch(e) {} } closePreview(); projId = null; renderHome(); home.hidden = false; }
function thumbOf(s, secs){ return `<div class="hthumb" aria-hidden="true" inert><div class="site" style="${themeVars(s.theme)}">${secs.map(x => renderSection(x, s)).join('')}</div></div>`; }
function renderHome(){
  projects.sort((a, b) => b.updated - a.updated);
  $('#homeTpl').innerHTML = tplCarousels('home');
  $('#homeProj').innerHTML = projects.length ? projects.map(p => { const s = loadProj(p.id); const secs = s ? s.pages[0].sections.slice(0, 3) : [];
    return `<div class="hcard proj" data-open="${p.id}" tabindex="0" role="button">${s ? thumbOf(s, secs) : '<span class="hthumb"></span>'}<b>${esc(p.name)}</b><small>${s ? s.pages.length + (s.pages.length > 1 ? ' pages' : ' page') + ' · ' : ''}Edited ${ago(p.updated)}</small>
      <span class="hacts"><button class="btn2 sm" data-expp="${p.id}">Export</button><button class="btn2 sm" data-copyp="${p.id}">Duplicate</button><button class="btn2 sm danger" data-delp="${p.id}">Delete</button></span></div>`; }).join('')
    : `<p class="sub">No projects yet. Pick a template above and it appears here, saved in this browser.</p>`;
  $('#homeMedia').innerHTML = `<label class="drop hdrop" id="homeDrop" tabindex="0">Upload images<br><small>Drop files here or click. PNG, JPG, WebP or GIF. Every project can use them.</small></label>` +
    media.map(u => `<figure class="hm"><span style="background-image:url('${u.src}')"></span><figcaption>${esc(u.label)}</figcaption><button class="hm-x" data-delm="${u.id}" aria-label="Delete ${esc(u.label)}">✕</button></figure>`).join('');
  fitThumbs();
}
function fitThumbs(){ fitIn(home); }
addEventListener('resize', () => { if(!home.hidden) fitThumbs(); else if(tab === 'templates') fitIn($('#drawer')); });
home.addEventListener('click', e => {
  const n = e.target.closest('[data-new]'), cp = e.target.closest('[data-copyp]'), dp = e.target.closest('[data-delp]'), op = e.target.closest('[data-open]');
  if(n) return newProject(n.dataset.new);
  const ex = e.target.closest('[data-expp]'), dm = e.target.closest('[data-delm]');
  if(e.target.closest('#homeDrop')) return $('#fileIn').click();
  if(dm){ const m = media.find(x => x.id === dm.dataset.delm); confirmDlg(`Delete “${m.label}”?`, 'Projects that use this image will show an empty spot where it was.', 'Delete image', () => { media.splice(media.indexOf(m), 1); saveMedia(); renderHome(); }); return; }
  if(ex){ const p = projects.find(x => x.id === ex.dataset.expp), s = loadProj(p.id); if(!s) return; const txt = JSON.stringify(siteForExport(s), null, 1);
    openDlg(`<h2>Export “${esc(p.name)}”</h2><p class="sub">A site file holds every page, the theme and the images you uploaded. Open it later with “Import a site file”, here or on another computer.</p><div class="acts"><button class="btn2 pri" id="eDl">Download site file (.json)</button><button class="btn2" id="eCp">Copy site file</button><button class="btn2" id="eHtml">Open to export pages as HTML</button><button class="btn2" id="dNo">Close</button></div><p class="sub">If the download does nothing, this viewer blocks downloads: use Copy instead.</p>`);
    $('#eDl').onclick = () => download((p.name || 'site').replace(/\W+/g, '-').toLowerCase() + '.json', txt, 'application/json'); $('#eCp').onclick = () => copy(txt, 'Site file'); $('#eHtml').onclick = () => { closeDlg(); openProject(p.id); $('#exportBtn').click(); }; $('#dNo').onclick = closeDlg; return; }
  if(cp){ const s = loadProj(cp.dataset.copyp); if(!s) return; s.name += ' copy'; const id = uid('w'); projects.unshift({id, name:s.name, updated:Date.now()}); memOnly[id] = JSON.stringify(s); try { store.set(PK(id), s); store.set(LIST, projects); } catch(err) { toast('Browser storage is full or off.'); } renderHome(); return; }
  if(dp){ const p = projects.find(x => x.id === dp.dataset.delp); confirmDlg(`Delete “${p.name}”?`, 'This removes the project from this browser. It cannot be undone; export a site file first if you might need it.', 'Delete project', () => { projects = projects.filter(x => x !== p); delete memOnly[p.id]; store.del(PK(p.id)); try { store.set(LIST, projects); } catch(err) {} renderHome(); }); return; }
  if(op) openProject(op.dataset.open);
});
home.addEventListener('dragover', e => { const z = e.target.closest('#homeDrop'); if(z){ e.preventDefault(); z.classList.add('over'); } });
home.addEventListener('dragleave', e => { const z = e.target.closest('#homeDrop'); if(z) z.classList.remove('over'); });
home.addEventListener('drop', e => { const z = e.target.closest('#homeDrop'); if(z){ e.preventDefault(); readFiles(e.dataTransfer.files); } });
home.addEventListener('keydown', e => { const c = e.target.closest('[data-open],[data-new],#homeDrop'); if(c && e.target === c && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); c.click(); } });

/* ---------- import from a website (rule-based, no AI: see importer.js) ---------- */
let helperAt = (() => { try { return localStorage.getItem('ws-helper') || 'http://127.0.0.1:8787'; } catch(e) { return 'http://127.0.0.1:8787'; } })();
function addProject(s, meta){ const id = uid('w'); projects.unshift(Object.assign({id, name:s.name, updated:Date.now()}, meta || {})); memOnly[id] = JSON.stringify(s); try { store.set(PK(id), s); store.set(LIST, projects); } catch(e) { toast('Browser storage is full or off: this project lasts until you close the page.'); } return id; }
function importDlg(){
  openDlg(`<h2>Import from a website</h2><p class="sub">Web Stacker reads the page's HTML and rebuilds it from its own sections with fixed rules: headings, text, buttons, photos, product cards, FAQs, forms, colours and fonts. Logins, checkouts, scripts and other live features are not copied. Only import sites you own or have permission to reuse.</p>
  <label class="fl">Website address<input id="wiUrl" type="url" placeholder="https://example.com" autocomplete="url"></label>
  <label class="ck"><input type="checkbox" id="wiTxt"> Replace the text with placeholder text</label>
  <label class="ck"><input type="checkbox" id="wiImg"> Replace the photos with Web Stacker's stock photos</label>
  <div class="acts"><button class="btn2 pri" id="wiGo">Import page</button><button class="btn2" id="dNo">Cancel</button></div>
  <p class="sub" id="wiMsg" role="status"></p>
  <details id="wiAlt"><summary>Other ways in, when a site blocks the address</summary>
    <p class="sub"><b>1. Bookmarklet.</b> Copy it, add a new bookmark in your browser and paste it as the bookmark's address. Open the site you want, click the bookmark, then come back here and paste.</p>
    <div class="acts"><button class="btn2" id="wiBm">Copy bookmarklet</button><a class="btn2" id="wiBmLink" href="#">Drag me to your bookmarks bar</a></div>
    <p class="sub"><b>2. Paste the page.</b> Paste what the bookmarklet copied, or the page source (View source, select all, copy).</p>
    <textarea id="wiHtml" rows="5" placeholder="Paste the page here"></textarea>
    <label class="fl">Page address, so links and photos still point to the right place (optional)<input id="wiBase" type="url" placeholder="https://example.com/page"></label>
    <div class="acts"><button class="btn2" id="wiPaste">Import pasted page</button><button class="btn2" id="wiFile">Upload a saved .html page</button></div>
    <p class="sub"><b>3. Helper on your computer.</b> Run <code>python3 tools/ws-proxy.py</code> from the Web Stacker folder; the address field then works for most sites.</p>
    <label class="fl">Helper address<input id="wiHelper" value="${esc(helperAt)}"></label>
  </details>
  <input type="file" id="wiFileIn" accept=".html,.htm,text/html" hidden>`);
  $('#wiBmLink').href = WS_BOOKMARKLET;
  const msg = t => { $('#wiMsg').textContent = t; };
  const opts = base => ({base, placeholderText:$('#wiTxt').checked, placeholderImages:$('#wiImg').checked});
  $('#dNo').onclick = closeDlg;
  $('#wiBm').onclick = () => copy(WS_BOOKMARKLET, 'Bookmarklet');
  $('#wiHelper').onchange = e => { helperAt = e.target.value.trim().replace(/\/$/, ''); try { localStorage.setItem('ws-helper', helperAt); } catch(err) {} };
  $('#wiPaste').onclick = () => { const h = $('#wiHtml').value; if(h.trim().length < 40) return msg('Paste a page first.'); runImport(h, opts($('#wiBase').value.trim())); };
  $('#wiFile').onclick = () => $('#wiFileIn').click();
  $('#wiFileIn').onchange = e => { const f = e.target.files[0]; if(!f) return; const r = new FileReader(); r.onload = () => runImport(r.result, opts($('#wiBase').value.trim())); r.readAsText(f); };
  $('#wiGo').onclick = async () => {
    let u = $('#wiUrl').value.trim(); if(!u) return msg('Type a website address first.');
    if(!/^https?:\/\//i.test(u)) u = 'https://' + u;
    try { u = new URL(u).href; } catch(e) { return msg('That does not look like a website address.'); }
    msg('Fetching the page…'); $('#wiGo').disabled = true;
    const tries = [() => fetch(u, {mode:'cors'}), () => fetch(helperAt + '/fetch?url=' + encodeURIComponent(u))];
    let html = '';
    for(const t of tries){ try { const r = await Promise.race([t(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 15000))]); if(r.ok){ html = await r.text(); if(html.length > 40) break; } } catch(e) {} }
    $('#wiGo').disabled = false;
    if(!html){ msg('The browser would not let Web Stacker read that site directly (most sites block it, and this viewer blocks every outside request). Use one of the other ways below: the bookmarklet is the quickest.'); $('#wiAlt').open = true; $('#wiBase').value = u; return; }
    runImport(html, opts(u));
  };
}
function runImport(html, o){
  let res; try { res = WSImport.convert(html, o); } catch(e) { toast('That page could not be read. Try pasting the page source instead.'); return; }
  const {site:s, report:r} = res; if(r.sections < 3) { $('#wiMsg') && ($('#wiMsg').textContent = 'Not much was found on that page. If it builds itself with scripts, use the bookmarklet so the finished page is copied.'); if(r.sections < 2) return; }
  const id = addProject(s, {imported:r.base || ''}); closeDlg(); openProject(id, s);
  const kinds = Object.entries(r.kinds).map(([k, n]) => `<li>${esc(k)}${n > 1 ? ' × ' + n : ''}</li>`).join('');
  openDlg(`<h2>Imported “${esc(s.name)}”</h2><p class="sub">Rebuilt as ${r.sections} sections from ${r.blocks} blocks of the page${r.base ? ' at ' + esc(r.base) : ''}. Everything is now normal Web Stacker content you can edit, move or delete.</p><ul class="rep">${kinds}</ul>
    <p class="sub">${r.free ? r.free + ' block' + (r.free > 1 ? 's' : '') + ' did not match a section and became free canvases with their heading, text, button and photo. ' : ''}Photos still load from the original site${o.placeholderImages ? ' unless you swapped them' : ''}: inside the Claude viewer outside photos are blocked, so they show only in your exported page or a normal browser tab. Swap them with Photos or your uploads before you publish.</p>
    <div class="acts"><button class="btn2 pri" id="dNo">Start editing</button></div>`);
  $('#dNo').onclick = closeDlg;
}
$('#homeWeb').onclick = importDlg;
$('#homeImport').onclick = () => { importAsNew = true; $('#jsonIn').click(); };
$('#homeBtn').onclick = goHome;
renderHome();
window.addEventListener('load', () => { if(home.hidden) layout(); });
}
