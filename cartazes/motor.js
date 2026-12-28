/* Cartaz do Território · motor de desenho (GeoGest)
   Tudo é desenhado em milímetros de papel; a mesma função serve a pré-visualização e a impressão. */
const CIRC = 40075016.686, EXT = 4096;
const mx = lon => (lon + 180) / 360;
const my = lat => { const s = Math.sin(lat * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
const lonDe = x => x * 360 - 180;
const latDe = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const nf = (v, d = 0) => { const [i, f] = Math.abs(v).toFixed(d).split('.'); return (v < 0 ? '-' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + (f ? ',' + f : ''); };

const TEMAS = {
  geogest: { nome: 'GeoGest', papel: '#F7F1E7', terra: '#F7F1E7', agua: '#BFCDBE', onda: '#8FA38F', mata: '#DCE3BD', matat: '#B9C592', areia: '#EFDDBB', edif: '#CDBFA6', sombra: '#9C9078', via: '#243D32', curva: '#C9B99B', tinta: '#243D32', leve: '#5E7164', acento: '#E56B45' },
  noite: { nome: 'Noite', papel: '#1B2F26', terra: '#243D32', agua: '#14241D', onda: '#41604F', mata: '#2C4A3C', matat: '#3E6250', areia: '#4A5B44', edif: '#6B8472', sombra: '#182A21', via: '#F7F1E7', curva: '#3C5A4B', tinta: '#F7F1E7', leve: '#B7C6B6', acento: '#D8E78D' },
  ria: { nome: 'Ria', papel: '#F6F3EA', terra: '#F6F3EA', agua: '#2C6470', onda: '#6E9DA3', mata: '#CBD8B4', matat: '#A4B888', areia: '#EBD9A9', edif: '#D7CDB9', sombra: '#A89E8B', via: '#23464E', curva: '#D3C8AE', tinta: '#1D3F47', leve: '#53727A', acento: '#D9532C' },
  coral: { nome: 'Coral', papel: '#D95B36', terra: '#D95B36', agua: '#F7F1E7', onda: '#E9A98F', mata: '#CB4F2C', matat: '#E07C5C', areia: '#EFA285', edif: '#F0B49D', sombra: '#B4421F', via: '#FFF8EF', curva: '#E6805F', tinta: '#FFF8EF', leve: '#FFE6DA', acento: '#1F352B' },
  lima: { nome: 'Lima', papel: '#D8E78D', terra: '#D8E78D', agua: '#243D32', onda: '#5C7A5C', mata: '#C3D574', matat: '#A3B758', areia: '#EEF3C6', edif: '#A9BC63', sombra: '#7F9145', via: '#243D32', curva: '#BACB6E', tinta: '#243D32', leve: '#48603F', acento: '#D14A22' },
  tinta: { nome: 'Preto e branco', papel: '#FFFFFF', terra: '#FFFFFF', agua: '#E4E4E4', onda: '#9A9A9A', mata: '#F3F3F3', matat: '#CFCFCF', areia: '#F7F7F7', edif: '#8C8C8C', sombra: '#4D4D4D', via: '#111111', curva: '#D2D2D2', tinta: '#111111', leve: '#555555', acento: '#111111' }
};
const FORMATOS = {
  a4: { nome: 'A4 (21 × 29,7 cm)', w: 210, h: 297 }, a3: { nome: 'A3 (29,7 × 42 cm)', w: 297, h: 420 }, q30: { nome: '30 × 40 cm', w: 300, h: 400 },
  story: { nome: 'Story (1080 × 1920)', w: 108, h: 192, px: 10 }, post: { nome: 'Publicação 4:5 (1080 × 1350)', w: 108, h: 135, px: 10 },
  movel: { nome: 'Fundo de telemóvel (1290 × 2796)', w: 129, h: 279.6, px: 10 }, ecra: { nome: 'Fundo de computador (2560 × 1440)', w: 256, h: 144, px: 10 }
};

/* pedido com prazo e uma segunda tentativa: nenhum serviço externo pode prender a página */
const espera = ms => new Promise(r => setTimeout(r, ms));
async function obter(u, prazos = [3500, 6000]) {
  let erro; for (const ms of prazos) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try { const r = await fetch(u, { signal: c.signal }); if (r.status === 404 || r.status === 204) return null; if (!r.ok) throw new Error('HTTP ' + r.status); return await r.arrayBuffer(); } catch (e) { erro = e; } finally { clearTimeout(t); }
  } throw erro;
}

/* ---------- fontes de dados: OpenFreeMap em direto ou amostra de Ovar ---------- */
const Fonte = {
  modo: 'amostra', url: null, zmax: 14, cache: new Map(), dem: new Map(), pronto: null, buf: null,
  async iniciar() {
    const CH = 'geogest-cartaz-mapa'; let g = null; try { g = JSON.parse(localStorage.getItem(CH)); } catch (e) { }
    const novo = async () => { const b = await obter('https://tiles.openfreemap.org/planet', [3000, 3000]), u = JSON.parse(new TextDecoder().decode(b)).tiles[0]; try { localStorage.setItem(CH, JSON.stringify({ u, t: Date.now() })); } catch (e) { } return u; };
    /* o endereço da versão do mapa vale dois dias: evita um pedido em cada abertura */
    if (g && /^https:\/\/tiles\.openfreemap\.org\//.test(g.u) && Date.now() - g.t < 1728e5) { this.url = g.u; this.modo = 'direto'; novo().catch(() => { }); return this.modo; }
    try { this.url = await novo(); this.modo = 'direto'; } catch (e) { await this.amostra(); }
    return this.modo;
  },
  async amostra() {
    if (!window.OVAR) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'dados-ovar.js'; s.onload = ok; s.onerror = () => no(new Error('dados')); document.head.append(s); });
    const gz = async b => { const u = Uint8Array.from(atob(b), c => c.charCodeAt(0)); return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };
    this.buf = new Uint8Array(await gz(OVAR.mapa));
    this.rel = new Int16Array(await gz(OVAR.relevo.d));
    this.modo = 'amostra';
  },
  /* limites da amostra, em coordenadas do mundo 0..1 */
  caixa() { const n = 2 ** 14; return this.modo === 'direto' ? null : [7792 / n, 6141 / n, 7807 / n, 6159 / n]; },
  async ficha(z, x, y) {
    const n = 2 ** z; if (y < 0 || y >= n) return null; x = ((x % n) + n) % n;
    const k = z + '/' + x + '/' + y; if (this.cache.has(k)) return this.cache.get(k);
    const p = (async () => {
      let b;
      if (this.modo === 'amostra') { const i = OVAR.idx[x + '/' + y]; if (z !== 14 || !i) return null; b = this.buf.subarray(i[0], i[0] + i[1]); }
      else { const a = await obter(this.url.replace('{z}', z).replace('{x}', x).replace('{y}', y)); if (!a) return null; b = new Uint8Array(a); }
      return decifrar(b);
    })();
    this.cache.set(k, p); p.catch(() => this.cache.delete(k));
    if (this.cache.size > 400) this.cache.delete(this.cache.keys().next().value);
    return p;
  },
  /* devolve uma função altitude(wx,wy) para a caixa pedida */
  async relevo(x0, y0, x1, y1) {
    if (this.modo === 'amostra') {
      const R = OVAR.relevo, N = 2 ** R.z * 256 * 1, ox = R.x * 128, oy = R.y * 128;
      return amostrador((i, j) => { i -= ox; j -= oy; return i < 0 || j < 0 || i >= R.w || j >= R.h ? NaN : this.rel[j * R.w + i] / 10; }, N);
    }
    let z = 12; const nt = q => (Math.floor(x1 * 2 ** q) - Math.floor(x0 * 2 ** q) + 1) * (Math.floor(y1 * 2 ** q) - Math.floor(y0 * 2 ** q) + 1);
    while (z > 2 && nt(z) > 9) z--;
    const m = new Map(), jobs = [];
    for (let y = Math.floor(y0 * 2 ** z); y <= Math.floor(y1 * 2 ** z); y++) for (let x = Math.floor(x0 * 2 ** z); x <= Math.floor(x1 * 2 ** z); x++) {
      const k = z + '/' + x + '/' + y;
      if (!this.dem.has(k)) { const p = carregarDem(k); this.dem.set(k, p); p.catch(() => this.dem.delete(k)); }
      jobs.push(this.dem.get(k).then(d => m.set(x + '/' + y, d)));
    }
    await Promise.all(jobs);
    return amostrador((i, j) => { const d = m.get((i >> 8) + '/' + (j >> 8)); return d ? d[(j & 255) * 256 + (i & 255)] : NaN; }, 2 ** z * 256);
  }
};
async function carregarDem(k) {
  const a = await obter('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/' + k + '.png', [6000, 6000]); if (!a) throw new Error('relevo');
  const b = await createImageBitmap(new Blob([a], { type: 'image/png' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0);
  const d = g.getImageData(0, 0, 256, 256).data, o = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) o[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
  return o;
}
const amostrador = (px, N) => (wx, wy) => {
  const X = wx * N - .5, Y = wy * N - .5, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j;
  const v = px(i, j) * (1 - a) * (1 - b) + px(i + 1, j) * a * (1 - b) + px(i, j + 1) * (1 - a) * b + px(i + 1, j + 1) * a * b;
  return Number.isNaN(v) ? 0 : v;
};

/* ---------- leitura das fichas vetoriais ---------- */
const VIA = { motorway: 0, trunk: 0, primary: 1, secondary: 2, tertiary: 3, minor: 4, busway: 4, service: 5, track: 6, path: 6, pier: 5 };
function decifrar(b) {
  const t = new Libs.VectorTile(new Libs.Pbf(b)), r = { agua: [], tanque: [], areia: [], mata: [], edif: [], vias: [[], [], [], [], [], [], []], ferro: [], rio: [], lugares: [] };
  const cada = (n, f) => { const l = t.layers[n]; if (l) for (let i = 0; i < l.length; i++) { const o = l.feature(i); f(o, o.properties, EXT / (l.extent || EXT)); } };
  const geo = (o, e) => o.loadGeometry().map(a => { const q = new Float32Array(a.length * 2); a.forEach((p, i) => { q[2 * i] = p.x * e; q[2 * i + 1] = p.y * e; }); return q; });
  cada('water', (o, p, e) => (p.class === 'swimming_pool' ? r.tanque : r.agua).push(...geo(o, e)));
  cada('landcover', (o, p, e) => { if (p.class === 'sand') r.areia.push(...geo(o, e)); else if (p.class === 'wood' || p.subclass === 'park' || p.class === 'wetland') r.mata.push(...geo(o, e)); });
  cada('building', (o, p, e) => { if (!p.hide_3d || p.hide_3d === false) r.edif.push(...geo(o, e)); });
  cada('waterway', (o, p, e) => r.rio.push(...geo(o, e)));
  cada('transportation', (o, p, e) => { if (o.type !== 2 || p.brunnel === 'tunnel' && p.class !== 'path') return; if (p.class === 'rail') { if (!p.service) r.ferro.push(...geo(o, e)); } else if (p.class in VIA) r.vias[VIA[p.class]].push(...geo(o, e)); });
  cada('place', (o, p, e) => { if (o.type !== 1) return; const g = geo(o, e)[0]; if (g[0] >= 0 && g[0] < EXT && g[1] >= 0 && g[1] < EXT) r.lugares.push({ n: (p['name:pt'] || p.name || '').replace(/^(União das )?Freguesias? d[aeo]s? /, ''), c: p.class, x: g[0], y: g[1] }); });
  return r;
}

/* ---------- composição da página ---------- */
function pagina(e) {
  const f = FORMATOS[e.formato], W = e.deitado && !f.px ? f.h : f.w, H = e.deitado && !f.px ? f.w : f.h, u = Math.min(W, H) / 210, m = 11 * u;
  const B = (e.modo === 'percurso' ? 88 : 51) * u, inteiro = e.moldura === false;
  const mapa = inteiro ? { x: 0, y: 0, w: W, h: H - B - m * .6 } : { x: m, y: m, w: W - 2 * m, h: H - 2 * m - B };
  return { f, W, H, u, m, B, mapa };
}
const mmMundo = e => CIRC * Math.cos(latDe(e.cy) * Math.PI / 180) * 1000 / e.escala;
function zoomDados(e, u) { return Fonte.modo === 'amostra' ? 14 : lim(Math.round(Math.log2(mmMundo(e) / (62 * u))), 3, 14); }

const CLAS = { city: 0, town: 1, village: 2, suburb: 3, hamlet: 4, neighbourhood: 5, quarter: 4, isolated_dwelling: 6 };

/* desenha o cartaz; devolve false se foi interrompido por um pedido mais recente */
async function desenhar(cv, k, e, vivo = () => true) {
  const P = pagina(e), { W, H, u, m, mapa } = P, T = TEMAS[e.tema], S = mmMundo(e);
  const mcx = mapa.x + mapa.w / 2, mcy = mapa.y + mapa.h / 2;
  const wx0 = e.cx - mapa.w / 2 / S, wx1 = e.cx + mapa.w / 2 / S, wy0 = e.cy - mapa.h / 2 / S, wy1 = e.cy + mapa.h / 2 / S;
  const z = zoomDados(e, u), n = 2 ** z, jobs = []; let falhas = 0; e._semRelevo = false;
  for (let y = Math.floor(wy0 * n); y <= Math.floor(wy1 * n); y++) for (let x = Math.floor(wx0 * n); x <= Math.floor(wx1 * n); x++)
    jobs.push(Fonte.ficha(z, x, y).then(d => d && { d, s: S / n / EXT, ox: mcx + (x / n - e.cx) * S, oy: mcy + (y / n - e.cy) * S }).catch(() => { falhas++; return null; }));
  let alt = null;
  const pAlt = e.camadas.curvas ? Fonte.relevo(wx0, wy0, wx1, wy1).then(f => alt = f).catch(() => { e._semRelevo = true; }) : null;
  const F = (await Promise.all(jobs)).filter(Boolean); await pAlt; await Promise.race([fontes(), espera(3000)]);
  e._faltam = falhas; if (falhas && falhas >= jobs.length / 2) throw new Error('mapa');
  if (!vivo()) return false;

  cv.width = Math.round(W * k); cv.height = Math.round(H * k);
  const c = cv.getContext('2d'); c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  c.fillStyle = T.papel; c.fillRect(0, 0, W, H);

  const mao = e.mao, A = mao ? .17 * u : 0, q = 1 / u;
  const jx = (x, y) => A * (Math.sin(x * .9 * q + 1.7 * Math.sin(y * .61 * q)) + .6 * Math.sin(y * 2.3 * q + x * .4 * q));
  const jy = (x, y) => A * (Math.sin(y * .83 * q + 1.9 * Math.sin(x * .57 * q)) + .6 * Math.sin(x * 2.1 * q - y * .5 * q));
  const passo = 2.2 * u;
  const linha = (a, f, fechar) => {
    let px = a[0] * f.s + f.ox, py = a[1] * f.s + f.oy; c.moveTo(px + (A && jx(px, py)), py + (A && jy(px, py)));
    for (let i = 2; i < a.length; i += 2) {
      const x = a[i] * f.s + f.ox, y = a[i + 1] * f.s + f.oy;
      if (A) { const g = Math.min(60, Math.floor(Math.hypot(x - px, y - py) / passo)); for (let j = 1; j <= g; j++) { const X = px + (x - px) * j / (g + 1), Y = py + (y - py) * j / (g + 1); c.lineTo(X + jx(X, Y), Y + jy(X, Y)); } c.lineTo(x + jx(x, y), y + jy(x, y)); }
      else c.lineTo(x, y);
      px = x; py = y;
    }
    if (fechar) c.closePath();
  };
  const areas = nome => { c.beginPath(); for (const f of F) for (const a of f.d[nome]) linha(a, f, true); };
  /* contorno sem as arestas criadas pelo corte das fichas */
  const margens = nome => {
    c.beginPath(); const fora = (a, i, j) => (a[i] <= 1 && a[j] <= 1) || (a[i] >= EXT - 1 && a[j] >= EXT - 1) || (a[i + 1] <= 1 && a[j + 1] <= 1) || (a[i + 1] >= EXT - 1 && a[j + 1] >= EXT - 1);
    for (const f of F) for (const a of f.d[nome]) { let i = 0; const L = a.length; while (i < L - 2) { if (fora(a, i, i + 2)) { i += 2; continue; } let j = i; while (j < L - 2 && !fora(a, j, j + 2)) j += 2; linha(a.subarray(i, j + 2), f, false); i = j; } }
  };

  /* ---- mapa ---- */
  c.save(); c.beginPath(); c.rect(mapa.x, mapa.y, mapa.w, mapa.h); c.clip(); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = T.terra; c.fillRect(mapa.x, mapa.y, mapa.w, mapa.h);
  const denso = lim(Math.pow(16000 / e.escala * (u < 1 ? 1 / u : 1), .42), .42, 1.7) * u;
  if (e.camadas.verde) {
    areas('mata'); c.fillStyle = T.mata; c.fill();
    if (mao) { c.save(); c.clip(); c.strokeStyle = T.matat; c.lineWidth = .16 * u; c.beginPath(); const d = 1.5 * u; for (let x = mapa.x - mapa.h; x < mapa.x + mapa.w; x += d) { c.moveTo(x, mapa.y + mapa.h); c.lineTo(x + mapa.h, mapa.y); } c.stroke(); c.restore(); }
    areas('areia'); c.fillStyle = T.areia; c.fill();
  }
  if (alt) { curvas(c, alt, { mapa, wx0, wy0, wx1, wy1, u, T, jx, jy }, e); }
  areas('agua'); c.fillStyle = T.agua; c.fill();
  if (mao) {
    c.save(); c.clip(); margens('agua');
    for (const w of [9.6, 6.4, 3.6]) { c.strokeStyle = T.onda; c.lineWidth = w * u * .8; c.stroke(); c.strokeStyle = T.agua; c.lineWidth = (w * .8 - .34) * u; c.stroke(); }
    c.restore(); margens('agua'); c.strokeStyle = T.leve; c.lineWidth = .2 * u; c.stroke();
  }
  c.beginPath(); for (const f of F) for (const a of f.d.rio) linha(a, f); c.strokeStyle = mao ? T.onda : T.agua; c.lineWidth = .32 * denso; c.stroke();
  if (e.camadas.edificios && e.escala / u < 52000) {
    if (e.escala / u < 9000) { areas('tanque'); c.fillStyle = T.agua; c.fill(); }
    if (mao && e.escala / u < 26000) { c.save(); c.translate(.2 * denso, .24 * denso); areas('edif'); c.fillStyle = T.sombra; c.fill(); c.restore(); }
    areas('edif'); c.fillStyle = T.edif; c.fill();
  }
  if (e.camadas.ruas) {
    const L = [1.5, 1.2, .95, .72, .4, .22, .15], alfa = [1, 1, 1, 1, .85, .6, .5], corte = [1e9, 1e9, 6e5, 3e5, 1.3e5, 4.5e4, 3e4];
    for (let r = 6; r >= 0; r--) {
      if (e.escala / u > corte[r]) continue;
      c.beginPath(); for (const f of F) for (const a of f.d.vias[r]) linha(a, f);
      c.strokeStyle = mistura(T.via, T.terra, alfa[r]); c.lineWidth = L[r] * denso; c.setLineDash(r === 6 ? [.9 * u, .7 * u] : []); c.stroke(); c.setLineDash([]);
      if (mao && r < 3) { c.strokeStyle = T.terra; c.lineWidth = L[r] * denso * .3; c.stroke(); }
    }
    c.beginPath(); for (const f of F) for (const a of f.d.ferro) linha(a, f);
    c.strokeStyle = T.via; c.lineWidth = .34 * denso; c.stroke(); c.lineWidth = 1.5 * denso; c.lineCap = 'butt'; c.setLineDash([.3 * denso, 2.6 * denso]); c.stroke(); c.setLineDash([]); c.lineCap = 'round';
  }
  const pt = (lon, lat) => [mcx + (mx(lon) - e.cx) * S, mcy + (my(lat) - e.cy) * S];
  if (e.limite && e.camadas.limite) {
    const aneis = () => { for (const pol of e.limite) for (const an of pol) { an.forEach((p, i) => { const [x, y] = pt(p[0], p[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); } };
    c.beginPath(); c.rect(mapa.x - 9, mapa.y - 9, mapa.w + 18, mapa.h + 18); aneis(); c.globalAlpha = .7; c.fillStyle = T.papel; c.fill('evenodd'); c.globalAlpha = 1;
    c.beginPath(); aneis(); c.strokeStyle = T.acento; c.lineWidth = .75 * u; c.setLineDash([3 * u, 1.3 * u, .6 * u, 1.3 * u]); c.stroke(); c.setLineDash([]);
  }
  const ocup = [];
  if (e.modo === 'percurso' && e.rota) percursoNoMapa(c, e, pt, u, T, ocup);
  if (e.modo === 'lugar' && e.camadas.marca) {
    const p = e.marca ? pt(e.marca[0], e.marca[1]) : [mcx, mcy]; c.save(); c.translate(p[0], p[1]);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-1.5 * u, -3 * u, -4.2 * u, -5 * u, -4.2 * u, -8 * u); c.arc(0, -8 * u, 4.2 * u, Math.PI, 0); c.bezierCurveTo(4.2 * u, -5 * u, 1.5 * u, -3 * u, 0, 0);
    c.fillStyle = T.acento; c.fill(); c.strokeStyle = T.papel; c.lineWidth = .5 * u; c.stroke(); c.beginPath(); c.arc(0, -8 * u, 1.5 * u, 0, 7); c.fillStyle = T.papel; c.fill(); c.restore(); ocup.push([p[0] - 5 * u, p[1] - 13 * u, p[0] + 5 * u, p[1] + u]);
  }
  if (e.camadas.nomes) nomes(c, F, e, u, T, mapa, ocup);
  c.restore();

  /* ---- esquadria, norte ---- */
  if (e.moldura !== false) { c.strokeStyle = T.tinta; c.lineWidth = .55 * u; c.strokeRect(mapa.x, mapa.y, mapa.w, mapa.h); c.lineWidth = .16 * u; c.strokeRect(mapa.x - 1.6 * u, mapa.y - 1.6 * u, mapa.w + 3.2 * u, mapa.h + 3.2 * u); }
  { const x = mapa.x + mapa.w - 9 * u, y = mapa.y + 10 * u; c.beginPath(); c.arc(x, y, 5.4 * u, 0, 7); c.fillStyle = T.papel; c.fill(); c.strokeStyle = T.tinta; c.lineWidth = .25 * u; c.stroke();
    c.beginPath(); c.moveTo(x, y - 4.2 * u); c.lineTo(x + 1.5 * u, y + .4 * u); c.lineTo(x, y - .4 * u); c.lineTo(x - 1.5 * u, y + .4 * u); c.closePath(); c.fillStyle = T.tinta; c.fill(); letra(c, 'N', x, y + 3.7 * u, 3 * u, 800, T.tinta, 'center'); }

  await rodape(c, P, e, T, S);
  if (mao) grao(cv, c);
  return vivo();
}

const mistura = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return 'rgb(' + A.map((v, i) => Math.round(v * t + B[i] * (1 - t))).join() + ')'; };
function letra(c, s, x, y, tam, peso, cor, al = 'left', maxw) {
  /* o canvas arredonda corpos muito pequenos: compõe-se a 100 e reduz-se */
  c.save(); c.translate(x, y); c.font = peso + ' 100px Montserrat, sans-serif'; let f = tam / 100; const w = c.measureText(s).width * f; if (maxw && w > maxw) f *= maxw / w;
  c.scale(f, f); c.textAlign = al; c.fillStyle = cor; c.fillText(s, 0, 0); c.restore(); return Math.min(w, maxw || w);
}
function curvas(c, alt, o, e) {
  const { mapa, wx0, wy0, wx1, wy1, u, T, jx, jy } = o, nx = 220, ny = Math.round(nx * mapa.h / mapa.w), g = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = alt(wx0 + (wx1 - wx0) * (i + .5) / nx, wy0 + (wy1 - wy0) * (j + .5) / ny);
  const h = new Float64Array(g.length); for (let p = 0; p < 3; p++) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let s = 0, q = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const I = i + a, J = j + b; if (I >= 0 && J >= 0 && I < nx && J < ny) { s += g[J * nx + I]; q++; } } h[j * nx + i] = s / q; } g.set(h); }
  let hi = -1e9, lo = 1e9; for (const v of g) { if (v > hi) hi = v; if (v < lo) lo = v; } lo = Math.max(lo, 0);
  const eq = [5, 10, 20, 25, 50, 100, 200, 500].find(d => (hi - lo) / d <= 16) || 500; e._equid = hi - lo > eq ? eq : 0; const t = []; for (let v = Math.ceil((lo + 1) / eq) * eq; v < hi; v += eq) t.push(v);
  c.strokeStyle = T.curva; const sx = mapa.w / nx, sy = mapa.h / ny;
  for (const f of Libs.contours().size([nx, ny]).thresholds(t)(g)) {
    c.lineWidth = (f.value % (eq * 5) === 0 ? .36 : .18) * u; c.beginPath();
    for (const pol of f.coordinates) for (const an of pol) { let solto = true; for (const [a, b] of an) { if (a <= 0 || b <= 0 || a >= nx || b >= ny) { solto = true; continue; } const x = mapa.x + a * sx, y = mapa.y + b * sy; c[solto ? 'moveTo' : 'lineTo'](x + jx(x, y), y + jy(x, y)); solto = false; } }
    c.stroke();
  }
}
const choca = (o, b) => o.some(r => b[0] < r[2] && b[2] > r[0] && b[1] < r[3] && b[3] > r[1]);
function nomes(c, F, e, u, T, mapa, ocup) {
  ocup.push([mapa.x + mapa.w - 16 * u, mapa.y, mapa.x + mapa.w, mapa.y + 17 * u]);
  const L = []; for (const f of F) for (const p of f.d.lugares) if (p.n && p.c in CLAS) L.push({ n: p.n, r: CLAS[p.c], x: p.x * f.s + f.ox, y: p.y * f.s + f.oy });
  const mxr = e.escala / u > 60000 ? 2 : e.escala / u > 26000 ? 4 : 6; L.sort((a, b) => a.r - b.r); let k = 0; const vistos = new Set();
  for (const p of L) {
    if (p.r > mxr || k >= 22 || vistos.has(p.n)) continue; const t = [5, 4.3, 3.7, 3.3, 3, 2.8, 2.6][p.r] * u; c.font = '700 100px Montserrat, sans-serif'; const w = c.measureText(p.n).width * t / 100;
    const b = [p.x - w / 2 - u, p.y - t, p.x + w / 2 + u, p.y + t * .5]; if (b[0] < mapa.x + 2 * u || b[2] > mapa.x + mapa.w - 2 * u || b[1] < mapa.y + 2 * u || b[3] > mapa.y + mapa.h - 2 * u || choca(ocup, b)) continue;
    ocup.push(b); vistos.add(p.n); k++;
    c.save(); c.translate(p.x, p.y + t * .3); c.scale(t / 100, t / 100); c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = T.terra; c.lineWidth = 34; c.strokeText(p.n, 0, 0); c.fillStyle = T.tinta; c.fillText(p.n, 0, 0); c.restore();
  }
}

/* ---------- percurso ---------- */
const metros = (a, b) => { const r = Math.PI / 180, f = (b[1] - a[1]) * r, l = (b[0] - a[0]) * r, h = Math.sin(f / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(l / 2) ** 2; return 12742017.6 * Math.asin(Math.min(1, Math.sqrt(h))); };
/* rota: {segs:[[ [lon,lat,ele|null,ms|null], ...], ...]} */
function medir(rota, sobreMdt) {
  let d = 0, t0 = null, t1 = null; const prof = [];
  for (const s of rota.segs) s.forEach((p, i) => { if (i) d += metros(s[i - 1], p); p[4] = d; if (p[2] != null) prof.push([d, p[2]]); if (p[3] != null) { t0 = t0 ?? p[3]; t1 = p[3]; } });
  /* altitude média numa janela de 60 m e desnível com limiar, para não somar ruído */
  const jan = sobreMdt ? 120 : 30, lis = []; let a = 0, b = 0, soma = 0;
  for (const p of prof) { while (b < prof.length && prof[b][0] <= p[0] + jan) soma += prof[b++][1]; while (prof[a][0] < p[0] - jan) soma -= prof[a++][1]; lis.push([p[0], soma / (b - a)]); }
  let sob = 0, ref = lis.length ? lis[0][1] : 0, lm = sobreMdt ? 4 : 2; for (const p of lis) { if (p[1] - ref >= lm) { sob += p[1] - ref; ref = p[1]; } else if (ref - p[1] >= lm) ref = p[1]; }
  return { dist: d, sobe: lis.length ? sob : null, tempo: t0 != null && t1 > t0 ? (t1 - t0) / 1000 : null, prof: lis, data: t0 };
}
const hms = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? h + ':' + String(m).padStart(2, '0') + ':' + x : m + ':' + x; };
function percursoNoMapa(c, e, pt, u, T, ocup) {
  const tot = e.med.dist, a = e.corte, b = tot - e.corte, segs = e.rota.segs.map(s => s.filter(p => p[4] >= a && p[4] <= b)).filter(s => s.length > 1); if (!segs.length) return;
  const cam = () => { c.beginPath(); for (const s of segs) s.forEach((p, i) => { const q = pt(p[0], p[1]); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); };
  cam(); c.strokeStyle = T.papel; c.lineWidth = 3.1 * u; c.stroke(); c.strokeStyle = T.acento; c.lineWidth = 1.7 * u; c.stroke();
  const bola = (p, r, txt, cheia) => { const q = pt(p[0], p[1]); const cx = [q[0] - r, q[1] - r, q[0] + r, q[1] + r]; if (choca(ocup, cx)) return; ocup.push(cx); c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.fillStyle = cheia ? T.acento : T.papel; c.fill(); c.strokeStyle = cheia ? T.papel : T.acento; c.lineWidth = .5 * u; c.stroke(); if (txt) letra(c, txt, q[0], q[1] + r * .36, r * 1.02, 800, cheia ? T.papel : T.tinta, 'center'); };
  const S0 = segs[0], S1 = segs[segs.length - 1], i0 = S0[0], i1 = S1[S1.length - 1];
  const junto = metros(i0, i1) < tot * .01 + 1; bola(i0, 2.5 * u, '', true); if (!junto) { bola(i1, 2.5 * u, '', false); }
  if (e.camadas.km) { const st = [1, 2, 5, 10, 20, 50].find(s => tot / 1000 / s <= 14) || 100; let alvo = st * 1000; for (const s of segs) for (const p of s) if (p[4] >= alvo) { bola(p, 2.7 * u, String(Math.round(alvo / 1000)), false); alvo += st * 1000 * Math.ceil((p[4] - alvo + 1) / (st * 1000)); } }
}

/* ---------- textos ---------- */
const logos = {};
function logo(cor) { return logos[cor] = logos[cor] || new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'data:image/svg+xml,' + encodeURIComponent(LOGO_SVG.replaceAll('#243D32', cor)); }); }
let _f; const fontes = () => _f = _f || Promise.all(['700 20px Montserrat', '800 20px Montserrat', '500 20px Montserrat'].map(f => document.fonts.load(f, 'Aç'))).catch(() => { });
const grau = (v, p, n) => nf(Math.abs(v), 4) + '° ' + (v >= 0 ? p : n);
async function rodape(c, P, e, T, S) {
  const { W, H, u, m, B, mapa } = P, x0 = m, x1 = W - m, w = x1 - x0; let y = mapa.y + mapa.h;
  const Lw = 31 * u, Lh = Lw * 470 / 1390, im = await logo(T.tinta), yb = H - m * .75;
  letra(c, e.titulo || ' ', x0, y + 20 * u, 17 * u, 800, T.tinta, 'left', w);
  letra(c, e.sub || ' ', x0 + .6 * u, y + 28.5 * u, 5 * u, 500, T.leve, 'left', w);
  if (e.modo === 'percurso') {
    const M = e.med; let yy = y + 34 * u;
    if (M && M.prof.length > 2) {
      const h = 19 * u, p = M.prof; let lo = 1e9, hi = -1e9; for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); } const am = Math.max(hi - lo, 25), X = d => x0 + w * d / M.dist, Y = a => yy + h - 1.5 * u - (a - lo) / am * (h - 7 * u);
      c.beginPath(); c.moveTo(X(p[0][0]), yy + h); for (const q of p) c.lineTo(X(q[0]), Y(q[1])); c.lineTo(X(p[p.length - 1][0]), yy + h); c.closePath(); c.fillStyle = mistura(T.acento, T.papel, .22); c.fill();
      c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]))); c.strokeStyle = T.acento; c.lineWidth = .7 * u; c.lineJoin = 'round'; c.stroke(); c.beginPath(); c.moveTo(x0, yy + h); c.lineTo(x1, yy + h); c.strokeStyle = T.tinta; c.lineWidth = .25 * u; c.stroke();
      letra(c, 'Altitude: ' + nf(Math.max(0, lo)) + ' a ' + nf(hi) + ' m', x1, yy + 3 * u, 2.9 * u, 500, T.leve, 'right');
    }
    yy += 32 * u; const st = []; if (M) { st.push([nf(M.dist / 1000, 1) + ' km', 'Distância']); if (M.sobe != null) st.push([nf(M.sobe) + ' m', e.rota.mdt ? 'Subida (estimada)' : 'Subida acumulada']); if (e.tempo) st.push([e.tempo, 'Tempo']); if (M.tempo && e.tempo === hms(M.tempo) && e.ritmo) st.push([hms(M.tempo / (M.dist / 1000)) + ' /km', 'Ritmo médio']); }
    st.forEach((s, i) => { const x = x0 + w / Math.max(3, st.length) * i, mw = w / Math.max(3, st.length) - 3 * u; letra(c, s[0], x, yy, 8.4 * u, 800, T.tinta, 'left', mw); letra(c, s[1], x, yy + 5 * u, 3.1 * u, 500, T.leve, 'left', mw); });
  }
  if (im) c.drawImage(im, x1 - Lw, yb - Lh + 1.6 * u, Lw, Lh);
  /* escala gráfica, coordenadas e fontes */
  const cr = (e.camadas.curvas || e.rota && e.rota.mdt && e.modo === 'percurso'), yl = yb - (cr ? 8.3 : 5.3) * u;
  const mpm = e.escala / 1000, al = 34 * u * mpm, pot = 10 ** Math.floor(Math.log10(al)), dm = [5, 2, 1].map(v => v * pot).find(v => v <= al), bw = dm / mpm;
  if (e.modo === 'lugar') {
    letra(c, grau(latDe(e.cy), 'N', 'S') + '  ·  ' + grau(lonDe(e.cx), 'E', 'O'), x0 + .6 * u, y + 36.5 * u, 3.6 * u, 700, T.tinta);
    barra(x1 - bw, y + 34 * u, 'right');
  } else barra(mapa.x + 5 * u, mapa.y + mapa.h - 6 * u, 'left', true);
  function barra(x, by, al, fundo) {
    const tx = (P.f.px ? '' : 'Escala 1:' + nf(e.escala) + '  ·  ') + (dm >= 1000 ? nf(dm / 1000) + ' km' : nf(dm) + ' m');
    if (fundo) { c.font = '700 100px Montserrat, sans-serif'; const lw = Math.max(bw, c.measureText(tx).width * .029 * u); c.fillStyle = T.papel; c.beginPath(); c.rect(x - 2.5 * u, by - 5.6 * u, lw + 5 * u, 9.2 * u); c.fill(); }
    c.strokeStyle = T.tinta; c.lineWidth = .25 * u; c.fillStyle = T.tinta; for (let i = 0; i < 4; i++) { if (i % 2 === 0) c.fillRect(x + bw / 4 * i, by, bw / 4, 1.2 * u); } c.strokeRect(x, by, bw, 1.2 * u);
    letra(c, tx, al === 'right' ? x + bw : x, by - 1.7 * u, 2.9 * u, 700, T.tinta, al);
  }
  const lw = w - Lw - 6 * u; let yy = yl + 3.2 * u;
  for (const s of ['Mapa: © colaboradores do OpenStreetMap (ODbL), OpenMapTiles e OpenFreeMap', cr && 'Relevo: Terrain Tiles (Mapzen), com SRTM, EU-DEM/Copernicus e outras fontes', 'Representação artística, sem valor cadastral ou legal · geogest.netlify.app'].filter(Boolean)) { letra(c, s, x0 + .6 * u, yy, 2.35 * u, 500, T.leve, 'left', lw); yy += 3 * u; }
}
let _g; function grao(cv, c) {
  if (!_g) { _g = document.createElement('canvas'); _g.width = _g.height = 256; const g = _g.getContext('2d'), d = g.createImageData(256, 256); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = s * 16807 % 2147483647; const v = s % 256; d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 128 ? 255 : 0; d.data[i + 3] = Math.abs(v - 128) * .09; } g.putImageData(d, 0, 0); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = c.createPattern(_g, 'repeat'); c.fillRect(0, 0, cv.width, cv.height); c.restore();
}

/* ---------- ficheiros ---------- */
async function pngComDpi(blob, dpi) {
  const b = new Uint8Array(await blob.arrayBuffer()), t = new Uint8Array(21), v = new DataView(t.buffer), ppm = Math.round(dpi / .0254);
  v.setUint32(0, 9); t.set([112, 72, 89, 115], 4); v.setUint32(8, ppm); v.setUint32(12, ppm); t[16] = 1; let r = -1; for (let i = 4; i < 17; i++) { r ^= t[i]; for (let j = 0; j < 8; j++) r = r >>> 1 ^ (r & 1 ? 0xEDB88320 : 0); } v.setUint32(17, ~r >>> 0);
  return new Blob([b.subarray(0, 33), t, b.subarray(33)], { type: 'image/png' });
}
async function pdfDeJpeg(blob, pw, ph, W, H, titulo) {
  const j = new Uint8Array(await blob.arrayBuffer()), E = new TextEncoder(), p = [], of = []; let n = 0; const add = x => { const b = typeof x === 'string' ? E.encode(x) : x; p.push(b); n += b.length; }, pto = v => (v * 72 / 25.4).toFixed(2);
  const obj = (i, s) => { of[i] = n; add(i + ' 0 obj\n' + s + '\nendobj\n'); }, hex = 'FEFF' + [...titulo].map(ch => ch.charCodeAt(0).toString(16).padStart(4, '0')).join(''), ct = `q ${pto(W)} 0 0 ${pto(H)} 0 0 cm /I Do Q`;
  add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>'); obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pto(W)} ${pto(H)}]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>`); obj(4, `<</Length ${ct.length}>>stream\n${ct}\nendstream`);
  of[5] = n; add(`5 0 obj\n<</Type/XObject/Subtype/Image/Width ${pw}/Height ${ph}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`); add(j); add('\nendstream\nendobj\n'); obj(6, `<</Title<${hex}>/Creator(GeoGest)>>`);
  const x = n; add('xref\n0 7\n0000000000 65535 f \n' + [1, 2, 3, 4, 5, 6].map(i => String(of[i]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size 7/Root 1 0 R/Info 6 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(p, { type: 'application/pdf' });
}
