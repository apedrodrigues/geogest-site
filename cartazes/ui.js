/* Cartaz do Território · interface */
{
const $ = i => document.getElementById(i), cv = $('cartaz'), CH = 'geogest-cartaz-1';
$('logo').innerHTML = LOGO_SVG;
const SITIOS = [
  { t: 'Furadouro', s: 'Praia do Furadouro, Ovar', c: [-8.6722, 40.8722], e: 9000 },
  { t: 'Ovar', s: 'Centro da cidade', c: [-8.6262, 40.8592], e: 10000 },
  { t: 'Cais da Ribeira', s: 'Ria de Aveiro, Ovar', c: [-8.6440, 40.8440], e: 15000 },
  { t: 'Esmoriz', s: 'Concelho de Ovar', l: 'Esmoriz' }, { t: 'Cortegaça', s: 'Concelho de Ovar', l: 'Cortegaça' },
  { t: 'Maceda', s: 'Concelho de Ovar', l: 'Maceda' }, { t: 'Válega', s: 'Concelho de Ovar', l: 'Válega' }, { t: 'Concelho de Ovar', s: 'Distrito de Aveiro', l: 'Concelho de Ovar' }
];
const CAM = { ruas: 'Ruas e ferrovia', edificios: 'Edifícios', verde: 'Mata e areia', curvas: 'Curvas de nível', nomes: 'Nomes de lugares', limite: 'Limite administrativo', marca: 'Marcador', km: 'Quilómetros' };
const base = () => ({ modo: 'lugar', cx: mx(SITIOS[0].c[0]), cy: my(SITIOS[0].c[1]), escala: SITIOS[0].e, formato: 'a4', deitado: false, tema: 'geogest', mao: true, moldura: true, titulo: 'Furadouro', sub: SITIOS[0].s, tempo: '', corte: 0, limite: null, marca: null, camadas: { ruas: true, edificios: true, verde: true, curvas: false, nomes: false, limite: true, marca: false, km: true } });
let E = base(), vez = 0, descarga = null, outros = {}, relogio;
const semRota = () => { const { rota, med, _semRelevo, _equid, _faltam, ...r } = E; return r; };
const repoe = o => { if (!o || !FORMATOS[o.formato] || !TEMAS[o.tema] || !(o.escala > 0) || !Number.isFinite(o.cx + o.cy)) return; const b = base(); E = { ...b, ...o, camadas: { ...b.camadas, ...o.camadas } }; };
const guarda = () => { if (Fonte.modo === 'amostra' && !window.claude) return; /* não perder o último lugar quando o mapa em direto falha */ try { localStorage.setItem(CH, JSON.stringify({ ...semRota(), modo: 'lugar', ...(E.modo === 'percurso' ? outros.lugar : {}) })); } catch (e) { } };
const diz = s => { $('estado').textContent = s; };

/* ---- enquadramentos ---- */
function cabe(b, folga = 1.12) { /* caixa em mundo 0..1 */
  const P = pagina(E); E.cx = (b[0] + b[2]) / 2; E.cy = (b[1] + b[3]) / 2; const mm = Math.min(P.mapa.w / Math.max(b[2] - b[0], 1e-9), P.mapa.h / Math.max(b[3] - b[1], 1e-9)) / folga;
  const e = CIRC * Math.cos(latDe(E.cy) * Math.PI / 180) * 1000 / mm, d = 10 ** Math.floor(Math.log10(e)) / 20; E.escala = Math.max(1000, Math.ceil(e / d) * d);
}
const caixaDe = pts => { const b = [9, 9, -9, -9]; for (const p of pts) { const x = mx(p[0]), y = my(p[1]); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b; };
function prende() {
  E.escala = lim(E.escala, 1000, 2e7); const b = Fonte.caixa(), P = pagina(E); E.cy = lim(E.cy, .02, .98); if (!b) return;
  E.escala = Math.min(E.escala, Math.floor(CIRC * Math.cos(latDe(E.cy) * Math.PI / 180) * 1000 / Math.max(P.mapa.w / (b[2] - b[0]), P.mapa.h / (b[3] - b[1])) / 1000) * 1000);
  const S = mmMundo(E), w = P.mapa.w / 2 / S, h = P.mapa.h / 2 / S; E.cx = lim(E.cx, b[0] + w, b[2] - w); E.cy = lim(E.cy, b[1] + h, b[3] - h);
}

/* ---- pré-visualização ---- */
async function pinta() {
  const v = ++vez; prende(); mostra(); const P = pagina(E), cx = cv.parentElement.clientWidth - 8, cyy = cv.parentElement.clientHeight - 8, f = Math.min(cx / P.W, cyy / P.H), r = Math.min(window.devicePixelRatio || 1, 2);
  cv.style.width = P.W * f + 'px'; cv.style.height = P.H * f + 'px'; diz('A desenhar…'); E._semRelevo = false;
  const t = document.createElement('canvas'), foto = E, k = Math.max(f * r, 420 / P.W), vivo = () => v === vez; $('tentar').hidden = true;
  const poe = q => { cv.width = q.width; cv.height = q.height; cv.getContext('2d').drawImage(q, 0, 0); cv.style.transform = ''; };
  try {
    let pronto = false; const cheio = desenhar(t, k, foto, vivo); cheio.then(() => { pronto = true; }, () => { pronto = true; });
    if (E.camadas.curvas) { /* o relevo é o serviço mais lento: mostra-se primeiro o mapa sem curvas */
      await Promise.race([cheio.catch(() => { }), espera(900)]);
      if (!pronto && vivo()) { const s = document.createElement('canvas'); if (await desenhar(s, k, { ...foto, camadas: { ...foto.camadas, curvas: false } }, vivo) && !pronto) { poe(s); diz('A juntar as curvas de nível…'); } }
    }
    if (!await cheio) return; poe(t); cv.setAttribute('aria-label', 'Cartaz: ' + E.titulo + (E.sub ? ', ' + E.sub : ''));
    $('tentar').hidden = !(E._semRelevo || E._faltam); diz(E._faltam ? 'Faltam partes do mapa: o serviço de mapas não respondeu a tudo.' : E._semRelevo ? 'Não foi possível obter o relevo. O resto do mapa está completo.' : 'Arraste o mapa para o mover.'); guarda();
    $('n-camadas').textContent = E.camadas.curvas && E._equid ? 'Curvas de nível de ' + E._equid + ' em ' + E._equid + ' m, indicativas.' : E.camadas.curvas && !E._semRelevo ? 'Terreno quase plano: há poucas ou nenhumas curvas a desenhar.' : '';
  } catch (e) { if (v === vez) { diz('O serviço de mapas não está a responder. Tente de novo daqui a pouco.'); $('tentar').hidden = false; cv.style.transform = ''; } }
}
const breve = (ms = 160) => { clearTimeout(relogio); relogio = setTimeout(pinta, ms); };
function mostra() {
  const p = E.modo === 'percurso'; $('m-lugar').setAttribute('aria-pressed', !p); $('m-percurso').setAttribute('aria-pressed', p); $('z-lugar').hidden = p; $('z-percurso').hidden = !p;
  for (const [i, v] of [['titulo', E.titulo], ['sub', E.sub], ['tempo', E.tempo], ['escala', nf(E.escala)], ['formato', E.formato], ['corte', E.corte]]) if (document.activeElement !== $(i) || i === 'escala') $(i).value = v;
  $('corte-o').textContent = E.corte + ' m'; for (const i of ['mao', 'moldura', 'deitado']) $(i).checked = E[i];
  document.querySelectorAll('#temas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === E.tema));
  for (const k in CAM) { const i = $('c-' + k); i.checked = E.camadas[k]; i.parentElement.hidden = k === 'km' && !p || k === 'marca' && p || k === 'limite' && !E.limite; }
  const f = FORMATOS[E.formato]; $('deitado').parentElement.hidden = !!f.px; $('n-saida').textContent = f.px ? 'Imagem para ecrã.' : 'Para imprimir: 300 pontos por polegada, no tamanho real. Imprima a 100 %, sem ajustar à página, para manter a escala.';
}

/* ---- construir listas ---- */
$('sitios').innerHTML = SITIOS.map((s, i) => `<button type="button" data-i="${i}">${s.t}</button>`).join('');
$('temas').innerHTML = Object.entries(TEMAS).map(([k, t]) => `<button type="button" data-t="${k}"><i><svg viewBox="0 0 120 62" preserveAspectRatio="xMidYMid slice"><path fill="${t.terra}" d="M0 0h120v62H0z"/><path fill="${t.agua}" d="M0 0h34q-9 16 0 30t-4 32H0z"/><path fill="${t.mata}" d="M84 0h36v28q-22 4-36-28z"/><path fill="${t.edif}" d="M50 12h12v9H50zM66 14h9v10h-9zM52 38h10v12H52zM80 42h16v9H80z"/><path fill="none" stroke="${t.via}" stroke-width="2.4" d="M30 31q40-6 90 4M70 0q-6 30 4 62"/><path fill="none" stroke="${t.acento}" stroke-width="3.4" stroke-linecap="round" d="M42 54q10-22 32-23t34-14"/></svg></i>${t.nome}</button>`).join('');
$('camadas').innerHTML = Object.entries(CAM).map(([k, n]) => `<label><input type="checkbox" id="c-${k}">${n}</label>`).join('');
$('formato').innerHTML = Object.entries(FORMATOS).map(([k, f]) => `<option value="${k}">${f.nome}</option>`).join('');

/* ---- lugares ---- */
function vai(s) {
  E.titulo = s.t; E.sub = s.s; E.limite = s.g || (s.l && [OVAR_BASE.limites[s.l]]) || null; E.marca = s.p || null;
  if (E.limite && !s.c) cabe(caixaDe(E.limite.flatMap(p => p[0]))); else { E.cx = mx(s.c[0]); E.cy = my(s.c[1]); E.escala = s.e || 12500; E.marca = E.marca || s.c; }
  $('res').textContent = ''; pinta();
}
$('sitios').onclick = e => { const b = e.target.closest('button'); if (b) vai(SITIOS[b.dataset.i]); };
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
$('procura').onsubmit = async ev => {
  ev.preventDefault(); const q = $('q').value.trim(), R = $('res'); R.textContent = ''; if (!q) return;
  const m = q.match(/^\s*(-?\d{1,2}(?:[.,]\d+)?)\s*[,; ]\s*(-?\d{1,3}(?:[.,]\d+)?)\s*$/);
  if (m) { const la = +m[1].replace(',', '.'), lo = +m[2].replace(',', '.'); if (Math.abs(la) <= 84 && Math.abs(lo) <= 180) { if (fora(lo, la)) return aviso(R); return vai({ t: 'O meu lugar', s: '', c: [lo, la], e: 10000 }); } }
  $('bq').disabled = true; let L = [];
  try {
    if (Fonte.modo === 'direto') {
      const j = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=pt-PT&polygon_geojson=1&polygon_threshold=0.0002&q=' + encodeURIComponent(q)).then(r => { if (!r.ok) throw 0; return r.json(); });
      L = j.map(o => { const g = o.geojson, a = o.category === 'boundary' && g && (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : null), d = o.display_name.split(', '); return { d: o.display_name, t: o.name || d[0], s: d.slice(1).filter(x => !/^\d{4}(-\d{3})?$/.test(x)).slice(-3, -1).join(', ') || d[d.length - 1], c: a ? null : [+o.lon, +o.lat], e: o.place_rank >= 26 ? 5000 : 12000, g: a, p: [+o.lon, +o.lat] }; });
    } else {
      const k = plano(q), n = 2 ** 14, vis = new Set(); for (const s of SITIOS) if (plano(s.t).includes(k)) { L.push({ ...s, d: s.t + ', ' + s.s }); vis.add(s.t); }
      for (const i in OVAR.idx) { const [x, y] = i.split('/').map(Number), f = await Fonte.ficha(14, x, y); for (const p of f.lugares) if (p.n && plano(p.n).includes(k) && !vis.has(p.n)) { vis.add(p.n); L.push({ d: p.n, t: p.n, s: '', c: [lonDe((x + p.x / EXT) / n), latDe((y + p.y / EXT) / n)], e: 10000 }); } }
      L = L.slice(0, 6);
    }
  } catch (e) { R.textContent = 'A pesquisa não respondeu. Tente daqui a pouco ou escreva as coordenadas.'; $('bq').disabled = false; return; }
  $('bq').disabled = false; if (!L.length) return aviso(R);
  for (const s of L) { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.d; b.onclick = () => vai(s); R.append(b); }
};
const fora = (lo, la) => { const b = Fonte.caixa(); return b && (mx(lo) < b[0] || mx(lo) > b[2] || my(la) < b[1] || my(la) > b[3]); };
const aviso = R => { R.textContent = Fonte.modo === 'direto' ? 'Nenhum resultado. Experimente juntar o concelho.' : 'Fora da zona de demonstração. Aqui só há mapa de Ovar e arredores.'; };

/* ---- percurso ---- */
let pedido = 0; /* só o último percurso pedido pode chegar ao mapa */
const recado = (s, t) => { const m = $('msg-p'); m.textContent = s; m.className = 'msg ' + (t || ''); m.hidden = !s; };
async function usa(r, titulo, sub, meu = ++pedido) {
  const pts = r.segs.flat(); if (pts.some(p => fora(p[0], p[1]))) throw new Error('Este percurso sai da zona de demonstração, que só cobre Ovar e arredores. No site funciona em qualquer lugar.');
  if (pts.filter(p => p[2] != null).length < pts.length * .8) {
    const b = caixaDe(pts); let h = null; try { h = await Promise.race([Fonte.relevo(...b), new Promise((_, no) => setTimeout(no, 8000))]); } catch (e) { }
    if (meu !== pedido) return false; for (const p of pts) p[2] = h ? Math.max(0, h(mx(p[0]), my(p[1]))) : null; r.mdt = !!h;
  }
  if (meu !== pedido) return false;
  E.rota = r; E.med = medir(r, r.mdt); E.titulo = titulo || r.nome || 'O meu percurso'; E.tempo = E.med.tempo ? hms(E.med.tempo) : ''; E.ritmo = true; E.corte = 0; E.limite = null;
  E.sub = sub || (E.med.data ? new Date(E.med.data).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }) : ''); enquadra(); pinta(); return true;
}
const enquadra = () => { if (E.rota) cabe(caixaDe(E.rota.segs.flat()), 1.2); };
const exemplo = async () => { if (await usa({ segs: [OVAR_BASE.exemplo.map(p => [p[0], p[1], null, null])] }, 'Ovar ao mar', 'Percurso de exemplo: Ovar, Furadouro e volta')) recado('Está a ver o percurso de exemplo. Escolha o seu ficheiro para o substituir.'); };
async function ficheiro(f) {
  if (!f) return; const meu = ++pedido; recado('A ler «' + f.name + '»…');
  try { const r = await Percursos.abrir(f); if (E.modo !== 'percurso') { outros[E.modo] = Object.fromEntries(CAMPOS.map(k => [k, E[k]])); E.modo = 'percurso'; } if (meu === pedido && await usa(r, '', '', meu)) recado('No mapa: «' + f.name + '», ' + nf(E.med.dist / 1000, 1) + ' km.', 'bem'); }
  catch (e) { if (meu === pedido) { mostra(); recado((e && e.message || 'Não foi possível ler o ficheiro.') + ' O mapa continua com o percurso anterior.', 'mal'); } }
}
$('gpx').onchange = e => { const f = e.target.files[0]; ficheiro(f); };
$('gpx').onclick = e => { e.target.value = ''; }; /* permite voltar a escolher o mesmo ficheiro */
 $('exemplo').onclick = exemplo; $('enquadrar').onclick = () => { enquadra(); pinta(); };
/* largar o ficheiro em qualquer ponto da página */
for (const t of ['dragover', 'dragenter']) addEventListener(t, e => { if ([...e.dataTransfer?.types || []].includes('Files')) { e.preventDefault(); $('largar').classList.add('sobre'); } });
addEventListener('dragleave', e => { if (!e.relatedTarget) $('largar').classList.remove('sobre'); }); addEventListener('drop', e => { $('largar').classList.remove('sobre'); if (e.dataTransfer?.files.length) { e.preventDefault(); ficheiro(e.dataTransfer.files[0]); } });
const CAMPOS = ['cx', 'cy', 'escala', 'titulo', 'sub', 'limite', 'marca'];
function modo(m) { if (m === E.modo) return; pedido++; outros[E.modo] = Object.fromEntries(CAMPOS.map(k => [k, E[k]])); E.modo = m; if (outros[m]) Object.assign(E, outros[m]); if (m === 'percurso' && !E.rota) { exemplo(); return; } pinta(); }
$('m-lugar').onclick = () => modo('lugar'); $('m-percurso').onclick = () => modo('percurso');

/* ---- opções ---- */
for (const i of ['titulo', 'sub', 'tempo']) $(i).oninput = e => { E[i] = e.target.value; breve(260); };
$('corte').oninput = e => { E.corte = E.med ? Math.min(+e.target.value, Math.floor(E.med.dist / 2.5)) : 0; $('corte-o').textContent = E.corte + ' m'; breve(); };
$('temas').onclick = e => { const b = e.target.closest('button'); if (b) { E.tema = b.dataset.t; pinta(); } };
$('camadas').onchange = e => { E.camadas[e.target.id.slice(2)] = e.target.checked; pinta(); };
for (const i of ['mao', 'moldura']) $(i).onchange = e => { E[i] = e.target.checked; pinta(); };
/* ao mudar de papel, mantém-se a área de terreno e ajusta-se a escala */
const papel = f => { const a = pagina(E).mapa.w; f(); const b = pagina(E).mapa.w; E.escala = Math.round(E.escala * a / b / 100) * 100; pinta(); };
$('formato').onchange = e => papel(() => { E.formato = e.target.value; }); $('deitado').onchange = e => papel(() => { E.deitado = e.target.checked; });
const REDONDAS = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5].flatMap(v => [1e3, 1e4, 1e5, 1e6, 1e7].map(p => v * p)).sort((a, b) => a - b);
$('mais').onclick = () => { E.escala = [...REDONDAS].reverse().find(v => v < E.escala * .99) || 1000; pinta(); }; $('menos').onclick = () => { E.escala = REDONDAS.find(v => v > E.escala * 1.01) || 2e7; pinta(); };
$('escala').onchange = e => { const v = +e.target.value.replace(/^1\s*:/, '').replace(/\D/g, ''); if (v) E.escala = v; pinta(); };
$('repor').onclick = () => { pedido++; const r = E.rota, m = E.med; E = base(); outros = {}; if (r) { E.rota = r; E.med = m; E.ritmo = true; } pinta(); };

/* ---- arrastar e ampliar ---- */
{ const D = new Map(); let ini = null; const pmm = () => pagina(E).W / cv.clientWidth; const meio = () => { const p = [...D.values()]; return p.length > 1 ? { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) } : { ...p[0], d: 0 }; };
  const larga = () => { if (!ini) return; const { dx, dy, f } = ini; if (dx || dy || f !== 1) { E.escala = Math.round(E.escala / f / 50) * 50; const S = mmMundo(E), k = pmm(); E.cx -= dx * k / S; E.cy -= dy * k / S; pinta(); } ini = null; };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); if (ini) larga(); D.set(e.pointerId, { x: e.clientX, y: e.clientY }); ini = { ...meio(), dx: 0, dy: 0, f: 1 }; cv.classList.add('arrasta'); };
  cv.onpointermove = e => { if (!D.has(e.pointerId) || !ini) return; D.set(e.pointerId, { x: e.clientX, y: e.clientY }); const m = meio(); ini.dx = m.x - ini.x; ini.dy = m.y - ini.y; ini.f = ini.d && m.d ? m.d / ini.d : 1; cv.style.transform = `translate(${ini.dx}px,${ini.dy}px) scale(${ini.f})`; };
  cv.onpointerup = cv.onpointercancel = e => { if (!D.has(e.pointerId)) return; larga(); D.delete(e.pointerId); if (D.size) ini = { ...meio(), dx: 0, dy: 0, f: 1 }; else cv.classList.remove('arrasta'); };
  cv.addEventListener('wheel', e => { if (innerWidth <= 900) return; e.preventDefault(); E.escala = lim(E.escala * Math.exp(lim(e.deltaY, -120, 120) * .002), 1000, 2e7); E.escala = Math.round(E.escala / 100) * 100; $('escala').value = nf(E.escala); breve(200); }, { passive: false });
  cv.onkeydown = e => { const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (v) { e.preventDefault(); const S = mmMundo(E), w = pagina(E).mapa.w * .08 / S; E.cx += v[0] * w; E.cy += v[1] * w; breve(60); } };
}
let lg = innerWidth; addEventListener('resize', () => { if (innerWidth !== lg || innerWidth > 900) { lg = innerWidth; breve(200); } });

/* ---- descarregar ---- */
const emBlob = (c, t, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('memoria')), t, q));
async function exporta(tipo) {
  if (E.modo === 'percurso' && !E.rota) return; const P = pagina(E), apple = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform);
  let k = P.f.px || 300 / 25.4; if (apple) k = Math.min(k, Math.sqrt(16.5e6 / (P.W * P.H))); const bt = [$('pdf'), $('png')]; bt.forEach(b => b.disabled = true); diz('A preparar o ficheiro em alta resolução…'); await new Promise(r => setTimeout(r, 30));
  try {
    const c = document.createElement('canvas'), foto = { ...E, camadas: { ...E.camadas } }; await desenhar(c, k, foto); if (foto._faltam || foto._semRelevo) { $('tentar').hidden = false; throw { code: 'incompleto' }; } const nome = 'cartaz-' + (plano(E.titulo).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'territorio') + '-' + E.formato + '.' + tipo;
    const b = tipo === 'pdf' ? await pdfDeJpeg(await emBlob(c, 'image/jpeg', .94), c.width, c.height, P.W, P.H, E.titulo) : await pngComDpi(await emBlob(c, 'image/png'), k * 25.4); c.width = c.height = 1;
    if (descarga) { await descarga.save({ filename: nome, data: b }); diz('Ficheiro entregue: ' + nome); }
    else if (window.claude) diz('A descarga não está disponível nesta vista.');
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); diz('Ficheiro criado: ' + nome); }
  } catch (e) { diz(e && e.code === 'incompleto' ? 'O mapa não carregou por completo, por isso não criei o ficheiro. Carregue em «Tentar de novo».' : e && e.code === 'declined' ? 'Descarga cancelada.' : e && e.code ? 'Não foi possível guardar o ficheiro nesta vista.' : 'Não foi possível criar o ficheiro. Experimente um formato mais pequeno.'); }
  bt.forEach(b => b.disabled = false);
}
$('tentar').onclick = () => { if (Fonte.modo === 'amostra' && !window.claude) location.reload(); else pinta(); };
$('pdf').onclick = () => exporta('pdf'); $('png').onclick = () => exporta('png');
if (window.claude && claude.use) claude.use('downloads').then(d => { descarga = d; }).catch(() => { });

/* ---- interesse no cartaz impresso (formulários do Netlify; só existe no site) ---- */
if (!window.claude) {
  $('z-impresso').hidden = false; const F = $('imp'), msg = (s, t) => { const m = $('imp-msg'); m.textContent = s; m.className = 'msg ' + (t || ''); m.hidden = !s; };
  /* no percurso não seguem coordenadas nem o ficheiro */
  const resumo = () => [E.modo === 'percurso' ? 'Percurso' : 'Lugar', '«' + E.titulo + '»', E.sub, 'estilo ' + TEMAS[E.tema].nome, FORMATOS[E.formato].nome, 'escala 1:' + nf(E.escala), E.modo === 'lugar' && latDe(E.cy).toFixed(4) + ', ' + lonDe(E.cx).toFixed(4)].filter(Boolean).join(' · ');
  const poe = () => { $('imp-cartaz').value = resumo(); $('imp-resumo').textContent = 'Segue também a descrição do cartaz: ' + resumo() + '.' + (E.modo === 'percurso' ? ' O ficheiro do percurso não é enviado.' : ''); };
  $('imp-abre').onclick = () => { F.hidden = !F.hidden; $('imp-abre').setAttribute('aria-expanded', !F.hidden); msg(''); if (!F.hidden) { poe(); $('imp-nome').focus(); } };
  F.addEventListener('focusin', poe);
  F.onsubmit = async ev => {
    ev.preventDefault(); if (!F.checkValidity()) { F.reportValidity(); return; } poe(); $('imp-envia').disabled = true; msg('A enviar…');
    try {
      const d = new URLSearchParams(new FormData(F)); d.set('form-name', 'cartaz-impresso');
      const r = await fetch('/cartazes/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: d.toString() }); if (!r.ok) throw 0;
      F.reset(); F.hidden = true; $('imp-abre').hidden = true; $('imp-intro').hidden = true; msg('Pedido registado. Avisamos por email se avançarmos com os cartazes impressos.', 'bem');
    } catch (e) { msg('O pedido não foi enviado. Tente de novo ou escreva-nos no Instagram, em @geogest.pt.', 'mal'); }
    $('imp-envia').disabled = false;
  };
}

/* ---- arranque ---- */
async function arranca(d) {
  if (d && d.E) { repoe(d.E); if (d.rota) { E.rota = d.rota; E.med = medir(d.rota, d.rota.mdt); E.ritmo = true; } else if (E.modo === 'percurso') E.modo = 'lugar'; }
  else try { repoe(JSON.parse(localStorage.getItem(CH) || 'null')); } catch (e) { }
  mostra();
  try { await Fonte.iniciar(); } catch (e) { diz('O mapa não carregou. Verifique a ligação e volte a abrir a página.'); return; }
  if (Fonte.modo === 'amostra') { $('aviso').hidden = false; $('aviso').textContent = window.claude ? 'Versão de demonstração: o mapa cobre Ovar e arredores. A versão para o site funciona em qualquer lugar.' : 'O mapa em direto não respondeu. Por agora, só está disponível a amostra de Ovar e arredores.'; }
  /* sem mapa em direto só há Ovar: se o último lugar ficar fora, abre no Furadouro sem o esquecer */
  if (Fonte.modo === 'amostra' && !E.rota && (E.cx !== lim(E.cx, Fonte.caixa()[0], Fonte.caixa()[2]) || E.cy !== lim(E.cy, Fonte.caixa()[1], Fonte.caixa()[3]))) E = base();
  await pinta(); if (Fonte.modo === 'amostra' && !window.claude) $('tentar').hidden = false;
}
const hot = window.claude && claude.hot; hot?.snapshot(() => ({ E: semRota(), rota: E.rota && E.rota.segs.flat().length < 6000 ? E.rota : null }));
hot?.ready ? hot.ready(arranca) : arranca(hot?.data);
window.__cartaz = { get E() { return E; }, vai, modo, pinta, exporta, usa, ficheiro, SITIOS };
}
