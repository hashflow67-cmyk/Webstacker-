/* Web Stacker: rule-based website importer. No AI: plain DOM rules turn a page's HTML into
   Web Stacker sections, free elements, a colour theme and a font pairing. Depends on lib.js. */
'use strict';

const WS_BOOKMARKLET = `javascript:(()=>{const d=document.documentElement.cloneNode(true);d.querySelectorAll('script,noscript,iframe[src*="ads"]').forEach(n=>n.remove());const abs=v=>{try{return new URL(v,location.href).href}catch(e){return v}};d.querySelectorAll('[src],[href],[poster]').forEach(n=>{for(const a of['src','href','poster']){const v=n.getAttribute(a);if(v&&!/^(data:|#|javascript:|mailto:|tel:)/.test(v))n.setAttribute(a,abs(v))}});const live=document.querySelectorAll('img');d.querySelectorAll('img').forEach((i,k)=>{const l=live[k];if(l&&l.currentSrc)i.setAttribute('src',l.currentSrc)});const cs=e=>e?getComputedStyle(e):null;const b=cs(document.body),h=cs(document.querySelector('h1,h2')),btn=[...document.querySelectorAll('a,button')].map(cs).find(s=>s&&!/rgba\\(0, 0, 0, 0\\)|transparent/.test(s.backgroundColor)&&s.backgroundColor!==b.backgroundColor);const m=(n,v)=>'<meta name="ws-'+n+'" content="'+String(v||'').replace(/"/g,"'")+'">';const html='<!--ws-import-->'+m('source',location.href)+m('bg',b.backgroundColor==='rgba(0, 0, 0, 0)'?cs(document.documentElement).backgroundColor:b.backgroundColor)+m('color',b.color)+m('font',b.fontFamily)+m('hfont',h&&h.fontFamily)+m('accent',btn&&btn.backgroundColor)+d.outerHTML;const done=()=>alert('Page copied. Go back to Web Stacker and paste it.');navigator.clipboard.writeText(html).then(done,()=>{const t=document.createElement('textarea');t.value=html;document.body.append(t);t.select();document.execCommand('copy');t.remove();done()})})()`;

const WSImport = (() => {
  const clean = t => String(t || '').replace(/\s+/g, ' ').trim();
  const cut = (t, n) => { t = clean(t); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; };
  const own = el => clean(Array.from(el.childNodes).filter(n => n.nodeType === 3).map(n => n.textContent).join(' '));
  const SKIP = 'script,style,noscript,template,svg,canvas,link,meta,[hidden],[aria-hidden="true"],.sr-only,.visually-hidden,dialog';

  /* ---- colours ---- */
  function toHex(c){
    if(!c) return null; c = String(c).trim();
    let m = c.match(/^#([0-9a-f]{3,8})$/i); if(m){ let h = m[1]; if(h.length <= 4) h = h.split('').map(x => x + x).join(''); return '#' + h.slice(0, 6).toLowerCase(); }
    m = c.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+%?))?/i);
    if(m){ if(m[4] != null && parseFloat(m[4]) === 0) return null; return '#' + [m[1], m[2], m[3]].map(v => (+v).toString(16).padStart(2, '0')).join(''); }
    return null;
  }
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
  const lum = h => { const c = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const sat = h => { const c = rgb(h); return (Math.max(...c) - Math.min(...c)) / 255; };

  function themeFrom(doc, css){
    const meta = n => { const m = doc.querySelector(`meta[name="ws-${n}"]`); return m ? m.getAttribute('content') : ''; };
    const rule = (sel, prop) => { const m = css.match(new RegExp('(?:^|[}\\s,])' + sel + '\\s*[{][^}]*?' + prop + '\\s*:\\s*([^;}]+)', 'i')); return m ? m[1] : ''; };
    let bg = toHex(meta('bg')) || toHex(rule('body', 'background(?:-color)?')) || toHex(rule('html', 'background(?:-color)?')) || toHex((doc.body && doc.body.getAttribute('bgcolor')) || '') || '#ffffff';
    let text = toHex(meta('color')) || toHex(rule('body', 'color')) || (lum(bg) < .3 ? '#f2f2f2' : '#151515');
    if(con(text, bg) < 4.5) text = lum(bg) < .3 ? '#f2f2f2' : '#151515';
    let accent = toHex(meta('accent'));
    if(!accent){ // most used saturated colour in the page's CSS
      const counts = {}; (css.match(/#[0-9a-f]{3,6}\b|rgba?\([^)]*\)/gi) || []).forEach(c => { const h = toHex(c); if(h && sat(h) > .35) counts[h] = (counts[h] || 0) + 1; });
      const tc = toHex((doc.querySelector('meta[name="theme-color"]') || {}).content || ''); if(tc && sat(tc) > .25) counts[tc] = (counts[tc] || 0) + 5;
      accent = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(x => x[0])[0] || (lum(bg) < .3 ? '#a6d83a' : '#1f6feb');
    }
    if(con(accent, bg) < 1.6) accent = lum(bg) < .3 ? mix(accent, '#ffffff', .35) : mix(accent, '#000000', .35);
    return {name:'Imported', key:'imported', bg, text, accent, surface:mix(bg, text, .045), tile:mix(bg, text, .09), muted:mix(text, bg, .38), line:mix(bg, text, .15),
      accentText:con(accent, '#111111') >= con(accent, '#ffffff') ? '#111111' : '#ffffff', radius:12};
  }
  function fontFrom(doc, css){
    const meta = n => { const m = doc.querySelector(`meta[name="ws-${n}"]`); return m ? m.getAttribute('content') : ''; };
    const gf = Array.from(doc.querySelectorAll('link[href*="fonts.googleapis.com"]')).map(l => decodeURIComponent(l.getAttribute('href'))).join(' ');
    const ff = (meta('hfont') + ' ' + meta('font') + ' ' + gf + ' ' + ((css.match(/font-family\s*:\s*([^;}]+)/gi) || []).slice(0, 12).join(' '))).toLowerCase();
    const map = [['playfair','playfair'],['montserrat','montserrat'],['poppins','poppins'],['oswald','oswald'],['bebas','bebas'],['syne','syne'],['anton','ridanza'],['archivo','archivo'],['space grotesk','grotesk'],['fraunces','editorial'],['dm serif','serif'],['lora','serif'],['merriweather','serif'],['georgia','serif'],['times','serif']];
    const pick = t => { t = (t || '').toLowerCase(); for(const [k, v] of map) if(t.includes(k)) return v; return ''; };
    const hf = meta('hfont'); if(hf) return pick(hf) || (/(^|[\s,'"])serif/.test(hf.toLowerCase().replace(/sans-serif/g, '')) ? 'serif' : 'inter');
    const found = pick(ff); if(found) return found;
    if(/[^-]serif/.test(ff.replace(/sans-serif/g, ''))) return 'serif';
    return 'inter';
  }

  /* ---- reading the page ---- */
  function imgOf(el, base){
    const i = el.matches && el.matches('img') ? el : el.querySelector('img');
    let u = i && (i.getAttribute('src') && !/^data:image\/(gif|svg)/.test(i.getAttribute('src')) ? i.getAttribute('src') : (i.getAttribute('data-src') || (i.getAttribute('srcset') || '').split(/[\s,]+/)[0]));
    if(!u){ const bgEl = [el, ...el.querySelectorAll('[style*="background"]')].find(n => /url\(/.test(n.getAttribute && n.getAttribute('style') || '')); if(bgEl){ const m = bgEl.getAttribute('style').match(/url\(\s*['"]?([^'")]+)/); if(m) u = m[1]; } }
    if(!u){ const v = el.querySelector('video[poster]'); if(v) u = v.getAttribute('poster'); }
    if(!u) return '';
    try { return new URL(u, base || undefined).href; } catch(e) { return u; }
  }
  const absHref = (h, base) => { if(!h) return '#'; if(/^(#|mailto:|tel:)/.test(h)) return h; try { return new URL(h, base || undefined).href; } catch(e) { return '#'; } };
  const heading = el => el.querySelector('h1,h2,h3,h4');
  const paras = el => Array.from(el.querySelectorAll('p')).map(p => clean(p.textContent)).filter(t => t.length > 25);
  const buttons = (el, base) => { const seen = new Set(); return Array.from(el.querySelectorAll('a[href],button')).filter(a => { const t = clean(a.textContent); const looks = /btn|button|cta/i.test(a.className + ' ' + (a.getAttribute('role') || '')) || a.tagName === 'BUTTON'; if(!looks || !t || t.length > 32 || seen.has(t)) return false; seen.add(t); return true; }).map(a => ({label:clean(a.textContent), href:absHref(a.getAttribute('href'), base)})); };

  const ledeOf = (el, h) => paras(el)[0] || (Array.from(el.querySelectorAll('h2,h3,h4,h5,h6,p,[class*=lead],[class*=sub]')).map(n => n !== h && !n.contains(h) && !h?.contains(n) ? clean(n.textContent) : '').find(t => t.length > 10 && t.length < 400) || '');
  const anyLinks = (el, base) => { const seen = new Set(); return Array.from(el.querySelectorAll('a[href]')).map(a => ({label:clean(a.textContent), href:absHref(a.getAttribute('href'), base)})).filter(l => l.label.length > 1 && l.label.length <= 32 && !seen.has(l.label) && seen.add(l.label)).slice(0, 2); };
  function blocksOf(root){
    const out = [];
    for(const c of root.children){
      if(c.matches(SKIP) || c.matches('header,footer,nav,[role=banner],[role=contentinfo],[role=navigation]')) continue;
      const kids = Array.from(c.children).filter(k => !k.matches(SKIP));
      const txt = clean(c.textContent);
      if(!txt && !c.querySelector('img,video,iframe')) continue;
      const wrapper = kids.length === 1 && !own(c) || (kids.length >= 2 && !own(c) && c.matches('main,div,article,[role=main]') && kids.filter(k => k.matches('section,article,div') && (heading(k) || k.querySelector('img'))).length >= 2 && !c.matches('ul,ol') && !looksRepeat(kids));
      if(wrapper && out.length < 60) out.push(...blocksOf(c)); else out.push(c);
    }
    return out;
  }
  function looksRepeat(kids){ if(kids.length < 3) return false; const tag = kids[0].tagName, cls = kids[0].className; const same = kids.filter(k => k.tagName === tag && (k.className === cls || !cls)).length; return same / kids.length >= .7 && kids.every(k => !heading(k) || !k.querySelector('section')); }
  function findRepeat(block){
    let best = null;
    const walk = (el, depth) => { if(depth > 6) return; const kids = Array.from(el.children).filter(k => !k.matches(SKIP));
      if(kids.length >= 3 && kids.length <= 40){ const tag = kids[0].tagName; const same = kids.filter(k => k.tagName === tag).length;
        const rich = kids.filter(k => clean(k.textContent).length > 2 || k.querySelector('img')).length;
        if(same / kids.length >= .7 && rich / kids.length >= .7 && !(tag === 'P' || /^H\d$/.test(tag)) && (!best || kids.length > best.length)) best = kids; }
      kids.forEach(k => walk(k, depth + 1)); };
    walk(block, 0); return best;
  }
  function itemOf(el, base){
    const h = el.querySelector('h1,h2,h3,h4,h5,h6,strong,b,figcaption,[class*=title],[class*=name]') || el.querySelector('a');
    const title = cut(h ? h.textContent : el.textContent, 60);
    let text = Array.from(el.querySelectorAll('p,span,small,div')).map(n => clean(own(n) || (n.children.length ? '' : n.textContent))).filter(t => t && t !== title && t.length > 3).sort((a, b) => b.length - a.length)[0] || '';
    const price = (clean(el.textContent).match(/(?:[$€£¥]\s?\d[\d.,]*|\d[\d.,]*\s?(?:USD|EUR|GBP|€|kr))/) || [])[0] || '';
    const a = el.matches('a[href]') ? el : el.querySelector('a[href]');
    return {title, text:cut(text, 160), img:imgOf(el, base), price, href:a ? absHref(a.getAttribute('href'), base) : '#'};
  }

  /* ---- mapping blocks to sections ---- */
  function navFrom(doc, base){
    const header = doc.querySelector('header,[role=banner]') || doc.querySelector('nav');
    const siteName = (doc.querySelector('meta[property="og:site_name"]') || {}).content || clean((doc.title || '').split(/\s[|–—-]\s/)[0]);
    if(!header) return {logo:cut(siteName || 'My site', 24), links:[], cta:'', ctaHref:'#'};
    const logoImg = header.querySelector('[class*=logo] img,img[alt]'); const logoEl = header.querySelector('[class*=logo],[class*=brand]');
    const logo = cut((logoEl && clean(logoEl.textContent)) || (logoImg && logoImg.getAttribute('alt')) || siteName || 'My site', 24);
    const seen = new Set([logo.toLowerCase()]);
    const links = Array.from(header.querySelectorAll('nav a[href], a[href]')).map(a => ({label:clean(a.textContent), href:a.getAttribute('href') || '#', cls:a.className + ''})).filter(l => l.label && l.label.length <= 24 && !seen.has(l.label.toLowerCase()) && seen.add(l.label.toLowerCase()));
    const ctaL = links.filter(l => /btn|button|cta/i.test(l.cls)).pop();
    return {logo, links:links.filter(l => l !== ctaL).slice(0, 6).map(l => ({label:l.label, href:absHref(l.href, base)})), cta:ctaL ? ctaL.label : '', ctaHref:ctaL ? absHref(ctaL.href, base) : '#'};
  }
  function footerFrom(doc, nav, base){
    const f = doc.querySelector('footer,[role=contentinfo]'); if(!f) return null;
    const cols = Array.from(f.querySelectorAll('ul')).slice(0, 3).map(ul => { const hh = ul.previousElementSibling && /^H\d|P|STRONG|SPAN$/.test(ul.previousElementSibling.tagName) ? clean(ul.previousElementSibling.textContent) : ''; return {title:cut(hh || 'Links', 24), links:Array.from(ul.querySelectorAll('a')).map(a => clean(a.textContent)).filter(t => t && t.length < 30).slice(0, 6).join(', ')}; }).filter(c => c.links);
    if(!cols.length){ const ls = Array.from(f.querySelectorAll('a')).map(a => clean(a.textContent)).filter(t => t && t.length < 30); if(ls.length) cols.push({title:'Links', links:ls.slice(0, 6).join(', ')}); }
    const fine = (clean(f.textContent).match(/(©|copyright)[^.|]{0,90}/i) || [''])[0];
    return {logo:nav.logo, cols, fine:cut(fine || ('© ' + nav.logo), 120)};
  }
  function freeform(block, base, report){
    const h = heading(block), ps = paras(block), btn = buttons(block, base)[0], im = imgOf(block, base); if(!ps.length){ const l = ledeOf(block, h); if(l) ps.push(l); }
    const els = []; let y = 70; const hasImg = !!im, x = hasImg ? 60 : 220, w = hasImg ? 520 : 760;
    if(h){ const t = cut(h.textContent, 90); const fs = t.length > 50 ? 44 : 58; els.push(E('heading', x, y, {w, p:{text:t, fs, align:hasImg ? 'left' : 'center', color:'text'}}, {type:'rise'})); y += Math.ceil(t.length * fs * .55 / w + .6) * fs * 1.05 + 24; }
    if(ps.length){ const t = cut(ps.slice(0, 3).join(' '), 520); els.push(E('text', x, y, {w, p:{text:t, fs:18, align:hasImg ? 'left' : 'center', color:'muted'}}, {type:'rise', delay:.1})); y += Math.ceil(t.length / (w / 9.5)) * 28 + 28; }
    if(btn){ els.push(E('button', hasImg ? x : 600 - 110, y, {p:{text:btn.label, href:btn.href}}, {type:'rise', delay:.2})); y += 70; }
    if(hasImg) els.push(E('image', 640, 60, {w:500, h:Math.max(300, Math.min(440, y - 40)), p:{src:im, radius:16}}, {type:'zoom'}));
    if(!els.length) return null;
    report.free++;
    return S('blank', {height:Math.max(hasImg ? 520 : 360, Math.round(y + 50)), color:'bg'}, els);
  }
  function sectionFor(block, i, base, report, used){
    const txt = clean(block.textContent), h = heading(block), H = h ? cut(h.textContent, 80) : '';
    const ps = paras(block), im = imgOf(block, base); let btns = buttons(block, base);
    // hero
    if(!used.hero && (block.querySelector('h1') || (i === 0 && h))){
      if(!btns.length) btns = anyLinks(block, base); const lede = ledeOf(block, h); if(lede && !ps.length) ps.push(lede);
      used.hero = true; const words = H.split(' '); const half = Math.ceil(words.length / 2);
      if(!im) return S('blank', {height:520, color:'bg'}, [E('heading', 160, 120, {w:880, p:{text:H, fs:H.length > 40 ? 64 : 84, align:'center'}}, {type:'rise'}), ...(ps[0] ? [E('text', 260, 330, {w:680, p:{text:cut(ps[0], 220), fs:20, align:'center'}}, {type:'rise', delay:.1})] : []), ...(btns[0] ? [E('button', 490, 430, {p:{text:btns[0].label, href:btns[0].href}}, {type:'rise', delay:.2})] : [])]);
      return S('heroSplit', {eyebrow:cut((block.querySelector('[class*=eyebrow],[class*=kicker],[class*=tag]') || {}).textContent || '', 50), line1:words.slice(0, half).join(' '), line2:words.slice(half).join(' '), lede:cut(ps[0] || '', 260), cta1:btns[0] ? btns[0].label : '', cta1Href:btns[0] ? btns[0].href : '#', cta2:btns[1] ? btns[1].label : '', cta2Href:btns[1] ? btns[1].href : '#', plate:im, cut:'', word:'', chip:'', mini:'', bg:''});
    }
    // video
    const ifr = block.querySelector('iframe[src*="youtube"],iframe[src*="youtu.be"],iframe[src*="vimeo"],video');
    if(ifr){ let href = ifr.getAttribute('src') || ''; const yt = href.match(/embed\/([\w-]{6,})/); if(yt) href = 'https://www.youtube.com/watch?v=' + yt[1];
      return S('videoFeature', {kicker:'', poster:im || (yt ? `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg` : ''), dur:'', title:H || 'Video', meta:'', text:cut(ps[0] || '', 220), cta:'Watch', href:absHref(href, base)}); }
    // sign-up form
    if(block.querySelector('input[type=email]')){ return S('join', {title:H || 'Stay in touch', text:cut(ps[0] || '', 200), placeholder:(block.querySelector('input[type=email]').getAttribute('placeholder') || 'you@example.com'), button:cut(clean((block.querySelector('button,[type=submit]') || {}).textContent || (block.querySelector('[type=submit]') || {}).value || 'Sign up'), 20), fine:'Imported form: connect it to your mailing tool before publishing.', img:im}); }
    // FAQ
    const dets = block.querySelectorAll('details'); const qs = Array.from(block.querySelectorAll('h3,h4,dt,button,summary')).filter(n => /\?\s*$/.test(clean(n.textContent)));
    if(dets.length >= 2 || qs.length >= 2){ const items = dets.length >= 2 ? Array.from(dets).map(d => ({q:cut((d.querySelector('summary') || d).textContent, 120), a:cut(clean(d.textContent).replace(clean((d.querySelector('summary') || {}).textContent || ''), ''), 400)})) : qs.map(q => { let n = q.nextElementSibling; while(n && !clean(n.textContent)) n = n.nextElementSibling; return {q:cut(q.textContent, 120), a:cut(n ? n.textContent : '', 400)}; });
      return S('faq', {title:H && !/\?$/.test(H) ? H : 'Questions', items:items.slice(0, 12)}); }
    // quotes
    const bqs = block.querySelectorAll('blockquote');
    if(bqs.length){ return S('quotes', {kicker:'', title:H || 'What people say', items:Array.from(bqs).slice(0, 6).map(b => { const c = b.querySelector('cite,footer'); return {q:cut((b.querySelector('p') || b).textContent, 240).replace(/^[“"]|[”"]$/g, ''), who:cut(c ? c.textContent : '', 40), where:''}; })}); }
    // repeated items
    const rep = findRepeat(block);
    if(rep){ const items = rep.map(k => itemOf(k, base)).filter(x => x.title || x.img); const withImg = items.filter(x => x.img).length;
      if(items.length >= 3){
        if(items.filter(x => x.price).length >= Math.min(3, items.length * .5)){ report.products += items.length; return S('productGrid', {kicker:'', title:H || 'Products', chips:'', note:'', products:items.slice(0, 24).map(x => ({img:x.img, name:x.title, price:x.price, was:'', badge:''}))}); }
        if(items.every(x => /^\s*[\d$€£+.,%kKmM]+/.test(x.title) && x.title.length < 14)) return S('stats', {items:items.slice(0, 4).map(x => ({num:x.title.replace(/[^\d.,]/g, '') || x.title, unit:x.title.replace(/[\d.,\s]/g, ''), text:x.text}))});
        if(withImg >= items.length * .6){ report.images += withImg;
          if(items.filter(x => x.title).length < items.length * .5 || items.length > 9) return S('carousel', {title:H || 'Gallery', items:items.filter(x => x.img).slice(0, 16).map(x => ({img:x.img, cap:x.title}))});
          return S('photoTiles', {kicker:'', title:H || '', tiles:items.slice(0, 12).map(x => ({img:x.img, title:x.title, text:x.text}))}); }
        return S('tiles', {kicker:'', title:H || '', tiles:items.slice(0, 12).map(x => ({icon:'check', title:x.title, text:x.text}))});
      }
    }
    // image gallery with little text
    const imgs = Array.from(block.querySelectorAll('img')).map(x => imgOf(x, base)).filter(Boolean);
    if(imgs.length >= 3 && txt.length < 240){ report.images += imgs.length; return S('carousel', {title:H || 'Gallery', items:imgs.slice(0, 16).map(u => ({img:u, cap:''}))}); }
    return freeform(block, base, report);
  }

  /* ---- placeholders: same layout, neutral text and pack photos ---- */
  const LOREM = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat'.split(' ');
  function placeholderize(sections, o_){
    const pics = ['s1','s3','s4','s5','group','forest','rider','rideCard','topoCard','phones','s2','heroPhoto'].map(k => 'asset:' + k); let pi = 0, li = 0;
    const lorem = t => { const n = Math.max(1, String(t).split(/\s+/).length); const w = []; for(let i = 0; i < n; i++) w.push(LOREM[(li++) % LOREM.length]); const s = w.join(' '); return s.charAt(0).toUpperCase() + s.slice(1); };
    const KEEP = /^(href|ctaHref|cta1Href|cta2Href|url|icon|shape|from|to|color|fill|style|align|font|fit|dur|price|was|num|placeholder)$/;
    const walk = o => { for(const k in o){ const v = o[k]; if(v && typeof v === 'object') walk(v); else if(typeof v === 'string' && v){ if(/^(img|src|plate|poster|bg|cut|mini|avatar|cover|banner)$/.test(k) || (/^(https?:|asset:|up:)/.test(v) && !/href|url/i.test(k))){ if(o_.images) o[k] = pics[(pi++) % pics.length]; } else if(o_.text && !KEEP.test(k) && !/^#|^https?:/.test(v) && /[a-z]/i.test(v)) o[k] = lorem(v); } } };
    sections.forEach(s => { walk(s.props); (s.elements || []).forEach(e => walk(e.props)); });
  }

  /* ---- entry point ---- */
  function convert(html, opts={}){
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const base = opts.base || (doc.querySelector('meta[name="ws-source"]') || {}).content || (doc.querySelector('base[href]') || {}).href || (doc.querySelector('link[rel=canonical]') || {}).href || (doc.querySelector('meta[property="og:url"]') || {}).content || '';
    const css = Array.from(doc.querySelectorAll('style')).map(s => s.textContent).join('\n') + Array.from(doc.querySelectorAll('[style]')).slice(0, 400).map(e => e.getAttribute('style')).join(';');
    const report = {free:0, images:0, products:0, kinds:{}};
    const theme = themeFrom(doc, css); theme.font = fontFrom(doc, css);
    const nav = navFrom(doc, base);
    const main = doc.querySelector('main,[role=main]') || doc.body; if(!main) throw new Error('empty');
    main.querySelectorAll(SKIP).forEach(n => n.remove());
    const used = {}; const sections = [S('nav', Object.assign(nav, {search:false, cart:!!doc.querySelector('[class*=cart],[href*="/cart"]')}))];
    const blocks = blocksOf(main).filter(b => clean(b.textContent).length > 1 || b.querySelector('img,video,iframe'));
    blocks.slice(0, 30).forEach((b, i) => { try { const s = sectionFor(b, i, base, report, used); if(s){ s.anim = i ? 'rise' : 'none'; sections.push(s); } } catch(e) { /* skip a block we cannot read */ } });
    const ft = footerFrom(doc, nav, base); if(ft) sections.push(S('footer', ft));
    if(opts.placeholderText || opts.placeholderImages) placeholderize(sections, {text:!!opts.placeholderText, images:!!opts.placeholderImages});
    sections.forEach(s => { report.kinds[SECTIONS[s.type].name] = (report.kinds[SECTIONS[s.type].name] || 0) + 1; });
    const title = clean(doc.title) || nav.logo || 'Imported site';
    const site = {version:1, name:cut(title, 40), theme, uploads:[], pages:[{id:uid('p'), title:'Home', slug:'index', sections}], source:base};
    report.sections = sections.length; report.blocks = blocks.length; report.base = base;
    return {site, report};
  }
  return {convert};
})();
