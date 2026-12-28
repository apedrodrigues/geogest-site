/* Cartaz do Território · leitura de percursos: GPX, KML, KMZ e TCX (tudo no navegador) */
const Percursos = (() => {
  const inflar = async (b, tipo) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream(tipo))).arrayBuffer());
  /* KMZ é um ZIP: lê-se o índice no fim do ficheiro e extraem-se os .kml */
  async function abrirZip(b) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let f = b.length - 22; while (f >= 0 && v.getUint32(f, true) !== 0x06054b50) f--; if (f < 0) throw new Error('O ficheiro KMZ está incompleto ou danificado.');
    const L = []; let p = v.getUint32(f + 16, true); const n = v.getUint16(f + 10, true);
    for (let i = 0; i < n && p + 46 <= b.length && v.getUint32(p, true) === 0x02014b50; i++) {
      const met = v.getUint16(p + 10, true), tam = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), nome = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl)), o = v.getUint32(p + 42, true);
      if (/\.(kml|gpx|tcx)$/i.test(nome)) { const ini = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true), d = b.subarray(ini, ini + tam); L.push(met === 8 ? await inflar(d, 'deflate-raw') : d); }
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    if (!L.length) throw new Error('O ficheiro comprimido não tem nenhum KML ou GPX.'); return L;
  }
  function texto(b) {
    let enc = b[0] === 0xFF && b[1] === 0xFE ? 'utf-16le' : b[0] === 0xFE && b[1] === 0xFF ? 'utf-16be' : '';
    if (!enc) { const m = new TextDecoder('latin1').decode(b.subarray(0, 200)).match(/encoding=["']([\w-]+)/i); enc = m && !/^utf-?16/i.test(m[1]) ? m[1] : 'utf-8'; }
    try { return new TextDecoder(enc).decode(b); } catch (e) { return new TextDecoder().decode(b); }
  }
  /* XML com tolerância: espaços antes do cabeçalho, prefixos por declarar e «&» soltos */
  function xml(t) {
    t = t.replace(/^[\uFEFF\s]+/, ''); const abre = s => { const d = new DOMParser().parseFromString(s, 'application/xml'); return d.getElementsByTagName('parsererror').length ? null : d; };
    let d = abre(t); if (d) return d;
    t = t.replace(/<\?xml[^>]*\?>/, '').replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/gi, '&amp;').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
    if ((d = abre(t))) return d; d = abre(t.replace(/(<\/?)[\w.-]+:(?=[\w.-]+)/g, '$1').replace(/\s[\w.-]+:[\w.-]+=("[^"]*"|'[^']*')/g, '')); if (d) return d;
    throw new Error('Não consegui ler o ficheiro: parece incompleto ou não é GPX, KML, KMZ ou TCX.');
  }
  const pega = (r, n) => [...r.getElementsByTagNameNS('*', n)], filho = (p, n) => { const c = [...p.children].find(c => c.localName.toLowerCase() === n.toLowerCase()); return c ? c.textContent.trim() : ''; };
  const num = s => { const v = parseFloat(s); return Number.isFinite(v) ? v : null; }, data = s => { const v = Date.parse(s); return Number.isFinite(v) ? v : null; };
  const bom = s => s.filter(p => p[0] != null && p[1] != null && Math.abs(p[1]) <= 84 && Math.abs(p[0]) <= 180 && (p[0] || p[1])), usa = L => L.map(bom).filter(s => s.length > 1);
  function ler(x) {
    const raiz = x.documentElement, k = raiz.localName.toLowerCase(), nome = r => r ? filho(r, 'name').slice(0, 60) : ''; let segs = [], titulo = '';
    if (k === 'gpx') {
      const pt = p => [num(p.getAttribute('lon')), num(p.getAttribute('lat')), num(filho(p, 'ele')), data(filho(p, 'time'))];
      segs = usa(pega(x, 'trkseg').map(s => pega(s, 'trkpt').map(pt))); if (!segs.length) segs = usa(pega(x, 'trk').map(s => pega(s, 'trkpt').map(pt))); if (!segs.length) segs = usa(pega(x, 'rte').map(s => pega(s, 'rtept').map(pt)));
      titulo = nome(pega(x, 'trk')[0] || pega(x, 'rte')[0]) || nome(pega(x, 'metadata')[0]);
      if (!segs.length && pega(x, 'wpt').length) throw new Error('Este GPX só tem pontos marcados, sem percurso. Exporte o trajeto (track) e não os locais.');
    } else if (k === 'kml' || pega(x, 'Placemark').length || pega(x, 'coordinates').length) {
      const co = e => e.textContent.trim().split(/\s+/).map(c => { const [a, b, h] = c.split(',').map(num); return [a, b, h, null]; }), dono = e => { while (e && e.localName !== 'Placemark') e = e.parentElement; return e; };
      const tr = pega(x, 'Track').map(t => { const q = pega(t, 'when').map(w => data(w.textContent.trim())); return pega(t, 'coord').map((c, i) => { const [a, b, h] = c.textContent.trim().split(/\s+/).map(num); return [a, b, h, q[i] ?? null]; }); });
      segs = usa(tr); let el = pega(x, 'Track')[0];
      if (!segs.length) { const L = pega(x, 'LineString'); el = L[0]; segs = usa(L.map(l => { const c = pega(l, 'coordinates')[0]; return c ? co(c) : []; })); }
      if (!segs.length) { const L = pega(x, 'LinearRing'); el = L[0]; segs = usa(L.map(l => { const c = pega(l, 'coordinates')[0]; return c ? co(c) : []; })); }
      titulo = nome(dono(el)) || nome(pega(x, 'Document')[0]);
      if (!segs.length) throw new Error(pega(x, 'NetworkLink').length ? 'Este KML só tem uma ligação para o mapa na Internet. No Google My Maps, exporte sem a opção de manter os dados atualizados.' : 'Este KML só tem pontos, sem linhas. Exporte o trajeto ou desenhe uma linha.');
    } else if (k === 'trainingcenterdatabase') {
      const pt = p => { const o = pega(p, 'Position')[0]; return o ? [num(filho(o, 'LongitudeDegrees')), num(filho(o, 'LatitudeDegrees')), num(filho(p, 'AltitudeMeters')), data(filho(p, 'Time'))] : [null, null]; };
      segs = usa(pega(x, 'Track').map(t => pega(t, 'Trackpoint').map(pt)));
    } else throw new Error('O ficheiro não é GPX, KML, KMZ nem TCX.');
    if (!segs.length) throw new Error('O ficheiro não tem nenhum percurso com pontos.');
    /* altitude sempre a zero significa «colado ao terreno», não o nível do mar */
    const pts = segs.flat(); if (pts.every(p => !p[2])) for (const p of pts) p[2] = null;
    return { segs, nome: titulo };
  }
  return {
    ler: t => ler(xml(t)),
    async abrir(f) {
      if (f.size > 60e6) throw new Error('O ficheiro é demasiado grande (máximo 60 MB).'); let b = new Uint8Array(await f.arrayBuffer()); if (!b.length) throw new Error('O ficheiro está vazio.');
      if (/\.fit(\.gz)?$/i.test(f.name) || String.fromCharCode(...b.subarray(8, 12)) === '.FIT') throw new Error('Os ficheiros FIT ainda não são aceites. Na aplicação do relógio, escolha exportar em GPX.');
      if (b[0] === 0x1f && b[1] === 0x8b) b = await inflar(b, 'gzip');
      const partes = b[0] === 0x50 && b[1] === 0x4b ? await abrirZip(b) : [b]; const r = { segs: [], nome: '' }; let erro;
      for (const p of partes) try { const q = this.ler(texto(p)); r.segs.push(...q.segs); r.nome = r.nome || q.nome; } catch (e) { erro = erro || e; }
      if (!r.segs.length) throw erro; r.nome = r.nome || f.name.replace(/\.(gz)$/i, '').replace(/\.\w+$/, '').replace(/[_-]+/g, ' ').slice(0, 60); return r;
    }
  };
})();
