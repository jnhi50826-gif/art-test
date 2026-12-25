  /* ───────── 전공 ───────── */
  const M = {
    V: { n: '시각디자인', a: '형태를 읽고 정리하는 눈', j: '그래픽  브랜딩  UX/UI' },
    I: { n: '산업디자인', a: '입체를 머릿속에서 돌리는 힘', j: '제품  모빌리티  가구' },
    S: { n: '공간디자인', a: '위치와 시점을 그리는 힘', j: '실내  전시  무대' },
    F: { n: '패션디자인', a: '평면을 옷으로 바꾸는 힘', j: '의상  텍스타일  스타일링' },
    C: { n: '공예디자인', a: '재료의 변화를 내다보는 힘', j: '도자  금속  목조형' },
    H: { n: '캐릭터 디자인', s: '캐릭터', a: '성격을 생김새에 담는 힘' },
    T: { n: '칸 배치', a: '중요한 장면을 살리는 힘' },
    E: { n: '연출', a: '화면으로 마음을 전하는 힘' },
    G: { n: '색감', a: '빛과 분위기를 칠하는 힘' },
    A: { n: '움직임', a: '그림을 살아 있게 하는 힘' },
  };
  const short = k => M[k].s || M[k].n;                                    // 좁은 자리에 쓰는 이름
  const fit = (t, size, w) => f1(Math.min(size, w / (t.length * .93)));    // 긴 이름은 폭에 맞게 줄인다
  const BANDS = [[80, '매우 높음'], [65, '높음'], [50, '보통'], [35, '낮음'], [0, '매우 낮음']];

  /* 점수 = 20 + 정답형 60 + 그림 선택 10×2. 동점: 선택 → 주 문항 → 풀이 시간 */
  const score = (ans, kind = 'd') => {
    const { keys: KEYS, items } = SET[kind];
    const r = Object.fromEntries(KEYS.map(k => [k, { k, got: 0, max: 0, like: 0, main: 0, ms: 0, items: [] }])), likes = []; let slow = null;
    items.forEach((q, i) => {
      const a = ans[i]; if (!a) return;
      if (q.pref) { const k = q.keys[a.pos]; likes.push(k); if (k) r[k].like++; return; }
      const c = q.c[q.order[a.pos]]; if (!slow || a.ms > slow[2]) slow = [q.name, c, a.ms];
      for (const k in q.w) { r[k].got += q.w[k] * c; r[k].max += q.w[k]; if (q.w[k] === 3) { r[k].main += c; r[k].ms += a.ms; r[k].items.push([q.name, c]); } }
    });
    const list = KEYS.map(k => { const o = r[k]; o.score = Math.round(20 + 60 * (o.max ? o.got / o.max : 0) + 10 * o.like); return o; });
    const rank = [...list].sort((a, b) => b.score - a.score || b.like - a.like || b.main - a.main || a.ms - b.ms);
    return { kind, keys: KEYS, list, rank, likes, slow, top: [rank[0].k, rank[1].k] };
  };

  /* ───────── A4 결과지 (794×1123 = 210×297mm) ───────── */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FF = `H5T, 'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif`;
  const FS = FF.replace('H5T, ', '');                                   // 직접 적은 글자는 기기 글꼴로 고르게
  const star = (x, y, r, fill) => P('M' + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; return f1(x + q * Math.cos(a)) + ' ' + f1(y + q * Math.sin(a)); }).join('L') + 'Z', fill);
  const tx = (x, y, s, size, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${o.w || 500}" fill="${o.f || K}" text-anchor="${o.a || 'start'}" xml:space="preserve">${esc(s)}</text>`;
  const pic = (k, x, y, w, h, cls = '') => `<image class="${cls}" href="${IMG[k]}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" preserveAspectRatio="xMidYMid slice"/>`;
  const HAIR = '#CFCAC1';
  const radar = (res, cx, cy, Rr, z) => {
    const KEYS = res.keys;
    const by = Object.fromEntries(res.list.map(o => [o.k, o])), pt = (i, r) => { const t = -Math.PI / 2 + i * Math.PI * 2 / 5; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
    const hex = r => 'M' + KEYS.map((_, i) => pt(i, r).map(f1).join(' ')).join('L') + 'Z'; let s = '';
    [100, 80, 60, 40, 20].forEach(v => { s += `<path d="${hex(Rr * v / 100)}" fill="none" stroke="${HAIR}" stroke-width=".9"/>`; });
    KEYS.forEach((_, i) => { const [x, y] = pt(i, Rr); s += L(`M${cx} ${cy}L${f1(x)} ${f1(y)}`, HAIR, .9); });
    s += `<g class="x-r" style="transform-origin:${cx}px ${cy}px">` + P('M' + KEYS.map((k, i) => pt(i, Rr * by[k].score / 100).map(f1).join(' ')).join('L') + 'Z', U, 'fill-opacity=".84"');
    KEYS.forEach((k, i) => { const [px, py] = pt(i, Rr * by[k].score / 100), t = res.top.includes(k); s += C(f1(px), f1(py), t ? 5 : 3, t ? Y : U, `stroke="${W}" stroke-width="1.2"`); });
    s += '</g><g class="x-l">';
    KEYS.forEach((k, i) => {
      const t = res.top.includes(k), [x, y] = pt(i, Rr + 16 * z), side = [0, 1, 1, -1, -1][i];
      const an = side > 0 ? 'start' : side < 0 ? 'end' : 'middle', ty = i === 0 ? y - 26 * z : i === 2 || i === 3 ? y + 6 * z : y - 4, X = side * 6 * z + x;
      s += tx(f1(X), f1(ty), z < 1 ? short(k) : M[k].n, f1(14 * z), { w: t ? 700 : 500, a: an, f: t ? U : K }) + tx(f1(X), f1(ty + 26 * z), by[k].score, f1(25 * z), { w: t ? 700 : 300, a: an, f: t ? U : K });
      if (t) s += side ? star(f1(X + side * 43 * z), f1(ty + 17 * z), 7 * z, U) : star(X + 28 * z, ty + 17 * z, 7 * z, U);
    });
    return s + '</g>';
  };
  const dot = (x, y, v, q = 4.4) => C(f1(x), y, q, 'none', `stroke="${U}" stroke-width="1.1"`) + (v === 1 ? C(f1(x), y, q, U) : v > 0 ? P(`M${f1(x - q)} ${y}a${q} ${q} 0 0 0 ${2 * q} 0Z`, U) : '');
  // 기기 글꼴로 폭을 재서 줄을 나눈다
  const lines = (t, size, w) => { const c = lines.c = lines.c || document.createElement('canvas').getContext('2d'); c.font = `500 ${size}px ${FS}`; const o = ['']; t.split(' ').forEach(v => { const n = o[o.length - 1], m = n ? n + ' ' + v : v; if (n && c.measureText(m).width > w) o.push(v); else o[o.length - 1] = m; }); return o; };
  const talk = (res, name, x, y, w, size, gap) => { const l = lines(story(res, name), size, w * .98); return [`<g class="x-s" font-family="${FS}">${tx(x, y, '학생 성향 분석', size + 2.5, { w: 700, f: U })}${l.map((t, i) => tx(x, f1(y + gap * 1.25 + i * gap), t, size)).join('')}</g>`, y + gap * (.25 + l.length)]; };
  const label = res => esc('미술적성테스트 결과. ' + res.rank.map(o => M[o.k].n + ' ' + o.score + '점').join(', '));

  /* 휴대폰 결과 화면 (폭 375 기준) */
  const phoneAble = (res, y) => {
    let s = `<g font-family="${FS}">`;
    res.keys.forEach((k, i) => {
      const A = ABLE[k], l = lines(A.d + ' ' + A.say[stars(res.list[i]) - 1], 14, 327), j = lines(A.job.join('  '), 13, 335);
      s += L(`M20 ${y}H355`, HAIR, 1) + tx(20, y + 38, A.n, 22, { w: 700 }) + rate(303, y + 30, stars(res.list[i]), 9, 22) + body(l, 20, y + 68, 14, 23) + body(j, 20, y + 74 + l.length * 23, 13, 21, U);
      y += 74 + l.length * 23 + j.length * 21 + 8;
    });
    return [s + L(`M20 ${y}H355`, HAIR, 1) + '</g>', y];
  };
  const phone = (res, name, date) => {
    const [a, b] = res.top, able = phoneAble(res, 1232), [say, end] = talk(res, name, 20, able[1] + 32, 335, 14.5, 25), h = Math.ceil(end + 36); let s = R(0, 0, 375, h, W);
    // 학교 이름이 길어 로고에 닿으면 두 줄로 나눈다
    const room = 325 - 138 * LOGO.w / 1424, part = date.split('   '), two = part.length === 3 && [...date].reduce((n, c) => n + (/[가-힣]/.test(c) ? .93 : /[ .]/.test(c) ? .28 : .57), 0) * 11.5 > room;
    s += `<g transform="translate(20 22) scale(${138 / 1424})">${LOGO.g}</g><g font-family="${FS}">${tx(355, two ? 28 : 34, name || '', fit(name || '-', 15, room), { a: 'end', w: 700 })}${two ? tx(355, 44, part[1], fit(part[1], 11.5, room), { a: 'end' }) + tx(355, 60, part[0] + '   ' + part[2], 11.5, { a: 'end' }) : tx(355, 51, date, 11.5, { a: 'end' })}</g>`;
    s += pic('a' + a, 20, 74, 335, 320, 'x-pic');
    s += `<g class="x-t">${star(28, 427, 8, U)}${tx(18, 480, M[a].n, fit(M[a].n, 46, 335), { w: 300 })}${tx(20, 512, M[a].a, 17, { w: 700 })}${tx(20, 538, M[a].j || '어울리는 분야  ' + fieldOf(res), 14, M[a].j ? {} : { f: U, w: 700 })}</g>`;
    s += `<g class="x-t2">${L('M20 566H355', HAIR, 1)}${pic('a' + b, 20, 586, 72, 92)}${star(116, 604, 6, U)}${tx(108, 639, M[b].n, 25, { w: 300 })}${tx(108, 664, M[b].a, 14)}</g>`;
    s += L('M20 700H355', HAIR, 1) + radar(res, 187.5, 862, 88, .96) + L('M20 1022H355', HAIR, 1) + able[0] + say;
    res.keys.forEach((k, i) => {
      const o = res.list[i], t = res.top.includes(k), y = 1034 + i * 38;
      s += pic('a' + k, 20, y, 30, 30) + tx(62, y + 20, short(k), 14, { w: 700, f: t ? U : K });
      o.items.forEach(([n, v], j) => { s += dot(150 + j * 82, y + 15, v, 4) + tx(158 + j * 82, y + 19.5, n, 11.5); });
      s += tx(355, y + 20, o.score, 16, { w: 700, a: 'end', f: t ? U : K });
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 375 ${h}" font-family="${FF}" role="img" aria-label="${label(res)}">${s}</svg>`;
  };
  const sheet = (res, name, date, file) => {   // file: 1 = PDF(글꼴 포함), 2 = 인쇄
    const [a, b] = res.top, by = Object.fromEntries(res.list.map(o => [o.k, o]));
    let s = R(0, 0, 794, 1123, file ? '#FFFFFF' : W);
    s += `<g transform="translate(48 42) scale(${220 / 1424})">${LOGO.g}</g>`;
    s += `<g font-family="${FS}">${tx(746, 60, name || '', 16, { a: 'end', w: 700 })}${tx(746, 80, date, 12, { a: 'end' })}</g>`;
    // 1·2순위
    s += pic('a' + a, 48, 118, 262, 300, 'x-pic');
    s += `<g class="x-t">${star(356, 146, 9, U)}${tx(344, 220, M[a].n, fit(M[a].n, 60, 398), { w: 300 })}${tx(348, 254, M[a].a, 17, { w: 700 })}${M[a].j ? tx(348, 279, M[a].j, 13.5) : tx(348, 282, '어울리는 분야  ' + fieldOf(res), 15, { f: U, w: 700 })}</g>`;
    s += `<g class="x-t2">${L('M348 314H746', HAIR, 1)}${pic('a' + b, 348, 334, 64, 84)}${star(436, 356, 6, U)}${tx(430, 390, M[b].n, 22, { w: 300 })}${tx(430, 412, M[b].a, 13)}</g>`;
    s += radar(res, 397, 650, 140, 1);
    // 전공별
    res.keys.forEach((k, i) => {
      const o = by[k], gap = 14, w = (698 - gap * 4) / 5, x = 48 + i * (w + gap), t = res.top.includes(k), y = 852, bd = BANDS.find(v => o.score >= v[0])[1];
      s += pic('a' + k, x, y, w, 118, 'x-c') + (t ? R(f1(x), y + 118, f1(w), 3, U) : '');
      s += tx(f1(x), y + 146, short(k), 14, { w: 700, f: t ? U : K }) + tx(f1(x + w), y + 146, bd, 12, { a: 'end' });
      o.items.forEach(([n, v], j) => {
        const yy = y + 171 + j * 20, bx = x + 5;
        s += C(f1(bx), yy - 4, 4.4, 'none', `stroke="${U}" stroke-width="1.1"`) + (v === 1 ? C(f1(bx), yy - 4, 4.4, U) : v > 0 ? P(`M${f1(bx - 4.4)} ${yy - 4}a4.4 4.4 0 0 0 8.8 0Z`, U) : '') + tx(f1(bx + 10), yy, n, 11.5);
      });
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 794 1123" width="794" height="1123" font-family="${FF}" role="img" aria-label="${esc(`미술적성테스트 결과. ` + res.rank.map(o => M[o.k].n + ' ' + o.score + '점').join(', '))}">${file === 1 ? `<style>${FONTCSS}</style>` : ''}${s}</svg>`;
  };

  // 둘째 장: 영역 · 수준 · 설명 · 대표직업
  const rate = (x, y, n, r, gap) => [0, 1, 2].map(i => star(x + i * gap, y, r, i < n ? U : '#DEDAD2')).join('');
  const body = (l, x, y, size, gap, f) => l.map((t, i) => tx(x, f1(y + i * gap), t, size, { f })).join('');
  const sheet2 = (res, name, date, file) => {
    let s = R(0, 0, 794, 1123, file ? '#FFFFFF' : W);
    s += `<g transform="translate(48 42) scale(${220 / 1424})">${LOGO.g}</g><g font-family="${FS}">${tx(746, 60, name || '', 16, { a: 'end', w: 700 })}${tx(746, 80, date, 12, { a: 'end' })}`;
    s += R(48, 116, 698, 40, U) + [['영역', 92], ['수준', 185], ['설명', 418], ['대표직업', 672]].map(([t, x]) => tx(x, 141, t, 14, { w: 700, a: 'middle', f: '#FFFFFF' })).join('');
    const H = 146; res.keys.forEach((k, i) => {
      const A = ABLE[k], n = stars(res.list[i]), y = 156 + i * H, mid = y + H / 2, l = lines(A.d + ' ' + A.say[n - 1], 12.5, 346);
      s += tx(92, mid + 8, A.n, 23, { w: 700, a: 'middle' }) + rate(161, mid, n, 9.5, 24);
      s += body(l, 245, mid + 4.5 - (l.length - 1) * 10, 12.5, 20) + body(A.job, 620, mid + 4.5 - (A.job.length - 1) * 10.5, 12.5, 21, U) + L(`M48 ${y + H}H746`, HAIR, 1);
    });
    s += '</g>' + talk(res, name, 48, 924, 698, 13.5, 22.5)[0];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 794 1123" width="794" height="1123" font-family="${FF}" role="img" aria-label="${esc('능력별 평가. ' + res.list.map((o, i) => `${ABLE[o.k].n} 별 ${stars(o)}개`).join(', ') + '. ' + story(res, name))}">${s}</svg>`;
  };
  const both = (...a) => [sheet(...a), sheet2(...a)];

  /* JPEG 여러 장 → A4 PDF (한 장에 하나) */
  const pdfOf = (jpgs, w, h) => {
    const enc = new TextEncoder(), parts = [], off = []; let n = 0;
    const put = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); n += b.length; };
    const obj = (i, d) => { off[i] = n; put(`${i} 0 obj\n${d}\nendobj\n`); };
    const c = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
    put('%PDF-1.4\n');
    obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Kids[${jpgs.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]/Count ${jpgs.length}>>`);
    jpgs.forEach((jpg, i) => { const p = 3 + i * 3;
    obj(p, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${p + 2} 0 R>>>>/Contents ${p + 1} 0 R>>`);
    obj(p + 1, `<</Length ${c.length}>>\nstream\n${c}\nendstream`);
    off[p + 2] = n; put(`${p + 2} 0 obj\n<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`); put(jpg); put('\nendstream\nendobj\n'); });
    const x = n; put(`xref\n0 ${off.length}\n0000000000 65535 f \n` + off.slice(1).map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${off.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  };
  const toPDF = async strs => {
    const w = 1985, h = 2807, out = [];
    for (const str of strs) {
    const im = new Image();
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str);
    await im.decode(); await new Promise(r => setTimeout(r, 200));   // Safari: 내장 글꼴 준비 시간
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
    const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .93));
    out.push(new Uint8Array(await b.arrayBuffer())); }
    return pdfOf(out, w, h);
  };

  /* ───────── 물감 (WebGL, 안 되면 정지 이미지) ───────── */
  const INK_FS = `precision highp float;uniform vec2 r,c;uniform float t;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float H(vec2 p){float l=length(p),a=3.6*exp(-l*1.15)+t*.05;float s=sin(a),k=cos(a);vec2 q=mat2(k,-s,s,k)*p;
q+=.16*vec2(n(q*1.7+t*.06),n(q*1.7+9.-t*.05));float v=n(q*vec2(1.5,3.4)+3.);float w=n(q*vec2(2.6,7.5)+v*1.6);return v*.62+w*.2+.02*n(q*vec2(4.,12.)+w*2.)-.12*exp(-l*l*9.);}
void main(){vec2 p=(gl_FragCoord.xy-c)/min(r.x,r.y)*2.1;float e=.006,h=H(p);vec3 N=normalize(vec3(h-H(p+vec2(e,0)),h-H(p+vec2(0,e)),e*1.05));
vec3 R=reflect(vec3(0,0,-1),N);float d=clamp(dot(N,normalize(vec3(-.5,.65,.6))),0.,1.);
vec3 col=mix(vec3(.055,.05,.36),vec3(.15,.15,.86),smoothstep(.15,.95,d));col*=.72+.5*h;
float s1=smoothstep(.55,.95,dot(R,normalize(vec3(-.55,.75,.5))));float s2=smoothstep(.86,.985,dot(R,normalize(vec3(.75,.2,.62))));
col+=vec3(.60,.62,.92)*s1*s1*.75+vec3(.36,.36,.8)*s2*.4+pow(1.-N.z,3.)*vec3(.05,.05,.2);
gl_FragColor=vec4(col,1);}`;
  class Ink {
    constructor(host, app) {
      this.el = host; this.app = app; this.center = [.5, .5]; this.on = false; this.t0 = performance.now(); this.seen = true;
      const cv = host.querySelector('canvas'), gl = !CALM && cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
      if (!gl) { cv.remove(); return; }
      const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, INK_FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); return; }
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
      this.gl = gl; this.cv = cv; this.u = ['r', 'c', 't'].map(k => gl.getUniformLocation(pr, k)); this.q = .8;
      cv.addEventListener('webglcontextlost', () => { this.gl = null; cv.remove(); });
    }
    draw(now) {
      const { gl, cv } = this; if (!gl) return;
      if (this.last && now - this.last < 30) return;                      // 30fps면 충분
      if (this.last && now - this.last > 90 && this.q > .35) this.q *= .85;   // 느린 기기는 해상도를 낮춤
      this.last = now;
      const w = Math.max(2, Math.round(this.el.clientWidth * this.q)), h = Math.max(2, Math.round(this.el.clientHeight * this.q));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(this.u[0], w, h); gl.uniform2f(this.u[1], this.center[0] * w, (1 - this.center[1]) * h); gl.uniform1f(this.u[2], (now - this.t0) / 1000 + 20);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    clip(t, r, b, l) { this.box = [t, r, b, l]; this.el.style.clipPath = `inset(${t}px ${r}px ${b}px ${l}px)`; }
    rect(node) { const a = this.app.getBoundingClientRect(), b = node.getBoundingClientRect(); return [b.top - a.top, a.right - b.right, a.bottom - b.bottom, b.left - a.left]; }
  }

  const give = async (blob, filename) => {
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && !(window.claude && window.claude.use)) {        // 휴대폰: 공유 창에서 저장·전송
      const f = new File([blob], filename, { type: blob.type }); if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    }
    if (window.claude && typeof window.claude.use === 'function') { const dl = await window.claude.use('downloads'); if (!dl) throw 0; await dl.save({ filename, data: blob }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  };

  /* ───────── 명단 ─────────
     API가 있으면 학원 구글 시트로 모으고, 없으면 이 기기에만 저장 */
  const API = '__API__', SITE = '__SITE__';                              // SITE: d 디자인 웹, a 애니메이션 웹. build.py 가 넣는다
  const call = async b => { const c = window.AbortController && new AbortController(), t = c && setTimeout(() => c.abort(), 25000); try { return await (await fetch(API, { method: 'POST', body: JSON.stringify(b), signal: c ? c.signal : undefined })).json(); } finally { clearTimeout(t); } };
  const Book = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('hifive-art-' + k)) || d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('hifive-art-' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    list() { const l = this.get('list', []); return Array.isArray(l) ? l : []; },
    wait: null,                                                            // 아직 못 보낸 기록
    async put(r) {
      if (!API) { const l = this.list(), i = l.findIndex(x => x.id === r.id); i < 0 ? l.push(r) : l[i] = r; return this.set('list', l); }
      this.wait = [...(this.wait || this.get('wait', [])).filter(x => x.id !== r.id), r]; this.set('wait', this.wait);
      return this.flush();
    },
    flush() {
      if (!API) return Promise.resolve(true);
      return this.job = (this.job || Promise.resolve()).then(async () => {
        if (!this.wait) this.wait = this.get('wait', []);
        for (const r of [...this.wait]) { try { const o = await call({ a: 'put', r }); if (!o.ok) return false; } catch (e) { return false; } this.wait = this.wait.filter(x => x !== r); this.set('wait', this.wait); }
        return true;
      });
    },
    hash(s) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let n = 0; n < 2000; n++) for (const c of 'h5' + s) { const k = c.charCodeAt(0); a = Math.imul(a ^ k, 2654435761); b = Math.imul(b ^ k, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); },
    csv(l) {
      const q = v => { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
      const all = SET[SITE].keys;
      return '\ufeff' + [['날짜', '이름', '학교', '전화번호', '1순위', '2순위', ...all.map(k => M[k].n)], ...l.map(x => { const r = redo(x); return [x.at, x.name, x.school, x.tel, ...(r ? [...r.top.map(k => M[k].n), ...all.map(k => (r.list.find(o => o.k === k) || {}).score)] : [])]; })].map(l => l.map(q).join(',')).join('\r\n');
    },
  };
  /* 저장된 답안 → 결과 */
  // 어느 테스트인지: 답안 끝의 'a', 아직 푸는 중이면 1순위 칸의 표시로 안다. 둘 다 없으면 디자인
  const DOING = '애니메이션 진행 중', isA = a => Array.isArray(a) && a.length === 13 && a[12] === 'a';
  const mineOnly = l => l.filter(x => kindOf(x) === SITE);                 // 시트는 하나지만 명단에는 이 웹의 학생만 보인다
  const kindOf = x => x.kind || (isA(x.ans) || (x.top && x.top[0] === DOING) ? 'a' : 'd');
  // 회화과가 있던 때(14문항)의 기록은 회화 문제와 회화 그림을 빼고 다시 센다
  const OLD = ['FVCPIS', 'SPIVFC'], trim = a => a.length !== 14 ? a : a.filter((v, i) => i !== 5 && i !== 11).map((v, i) => i < 10 || !Array.isArray(v) ? v : [items[i].keys.indexOf(OLD[i - 10][v[0]]), v[1]]);
  const redo = x => { const kind = isA(x && x.ans) ? 'a' : 'd', { items } = SET[kind], raw = x && x.ans, a = Array.isArray(raw) && (kind === 'a' ? raw.slice(0, 12) : trim(raw)); if (!Array.isArray(a) || a.length !== items.length || !a.every((v, i) => Array.isArray(v) && v[0] >= (raw.length === 14 && items[i].pref ? -1 : 0) && v[0] < (items[i].keys || items[i].order).length)) return null; return score(a.map(v => ({ pos: v[0], ms: +v[1] || 0 })), kind); };
  const sub = x => SET[kindOf(x)].n + '   ' + (x.school ? x.school + '   ' : '') + String(x.at || '').slice(0, 10);
  const nameOf = x => `중랑하이파이브_미술적성테스트_${SET[kindOf(x)].n}${x.name ? '_' + x.name.replace(/[\\/:*?"<>|]/g, '') : ''}`;
  /* A4: 학생마다 한 장 */
  const print = (svgs, title) => {
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    f.srcdoc = `<!DOCTYPE html><title>${esc(title)}</title><style>${FONTCSS}@page{size:A4 portrait;margin:0}html,body{margin:0}svg{display:block;width:210mm;height:296.6mm;break-inside:avoid}svg+svg{break-before:page}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style>${svgs.join('')}`;
    f.onload = async () => { try { await f.contentDocument.fonts.ready; } catch (e) {} f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 6e4); };
    document.body.append(f);
  };
  const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const telFmt = v => { const d = v.replace(/\D/g, '').slice(0, 11), a = d.startsWith('02') ? 2 : 3; if (d.length <= a) return d; if (d.length <= a + 3) return d.slice(0, a) + '-' + d.slice(a); const m = d.length > a + 7 ? 4 : 3; return d.slice(0, a) + '-' + d.slice(a, a + m) + '-' + d.slice(a + m); };
  const telOk = v => /^(01[016789]\d{7,8}|02\d{7,8}|0[3-7]\d{8,9})$/.test(v.replace(/\D/g, ''));

  /* ───────── 화면 ───────── */
  const CALM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.22,1,.36,1)', INOUT = 'cubic-bezier(.76,0,.24,1)';
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const move = (n, k, o) => { if (CALM || !n || !n.animate) return; n.animate(k, { easing: EASE, fill: 'backwards', ...o }); };
  const CSS = `
:host{all:initial;display:block;container-type:inline-size;color-scheme:light;--u:${U};--k:${K};--bg:#E6E4DF;--card:${W}}
*{box-sizing:border-box;margin:0;padding:0;min-width:0}
.app{position:relative;overflow:hidden;background:var(--bg);color:var(--k);font:500 15px/1.5 ${FF};min-height:var(--h5-min,680px);display:flex;flex-direction:column;-webkit-tap-highlight-color:transparent;word-break:keep-all}
.view{flex:1;display:flex;flex-direction:column}
svg,img{display:block;width:100%}svg{height:auto}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
button:focus-visible,input:focus-visible{outline:2px solid var(--u);outline-offset:4px}
.ink{visibility:hidden;position:absolute;inset:0;z-index:2;pointer-events:none;clip-path:inset(0 0 100% 0);background:#1a1a9c url(${IMG.ink}) center/cover}
.ink canvas{position:absolute;inset:0;width:100%;height:100%}
.pill{display:inline-flex;align-items:center;gap:18px;height:56px;padding:0 26px;border:1px solid var(--k);border-radius:28px;font-weight:500;font-size:16px;transition:background .45s ${EASE},color .45s ${EASE},border-color .45s ${EASE}}
.pill svg{width:64px;transition:transform .6s ${EASE}}
@media(hover:hover){.pill:hover{background:var(--u);border-color:var(--u);color:var(--card)}.pill:hover svg{transform:translateX(8px)}}
.start{--H:var(--h5-min,680px);--p:min(4.4cqw,calc(var(--H)*.06));position:relative;flex:1;display:flex;flex-direction:column;overflow:hidden}
.txt{position:relative;z-index:1;flex:1;display:flex;flex-direction:column;width:59%;padding:var(--p) 0 var(--p) max(28px,4.4cqw);pointer-events:none}.txt>*{pointer-events:auto}
.start .logo{width:calc(min(230px,60cqw)*${LOGO.w / 1424})}
.mid{margin:auto 0;padding:20px 0 calc(var(--H)*.035)}
h1{font-size:clamp(52px,min(9.2cqw,calc(var(--H)*.132)),146px);line-height:1.14;font-weight:300;letter-spacing:-.055em;margin-left:-.05em}
h1 span{display:block;overflow:hidden;padding-bottom:.06em}h1 b{display:block;font-weight:300}
.wall{position:absolute;inset:0 0 0 61.8%;overflow:hidden;--g:clamp(8px,1.1cqw,18px);--c:calc((38.2cqw - var(--g)*3)/3)}
.tilt{display:flex;gap:var(--g)}
.col{width:var(--c);flex:none;height:max-content;animation:fall 70s linear infinite;will-change:transform}
@keyframes fall{from{transform:translateY(-50%)}to{transform:none}}
.s{position:relative;height:calc(var(--c)*2);margin-bottom:var(--g);border-radius:calc(var(--c)*.07);overflow:hidden;background:var(--card)}
.s>img,.s>svg{height:100%;object-fit:cover}
.go-w{margin-top:clamp(18px,2.4cqw,34px)}.form{display:grid;gap:2px;max-width:min(560px,40cqw)}
.f{display:grid;grid-template-columns:76px minmax(0,1fr);align-items:center;border-bottom:1px solid #A8A299;transition:border-color .4s}.f:focus-within{border-color:var(--u)}
.f span{font-size:14px}.f input{height:clamp(44px,calc(var(--H)*.06),62px);border:0;background:none;font:500 16px ${FS};color:var(--k);border-radius:0;width:100%;outline:0}
.f input:-webkit-autofill{-webkit-box-shadow:0 0 0 50px var(--bg) inset}
.f.bad{border-color:#A3392B}.hint:empty{display:none}.hint{margin-top:6px;font-size:13px;color:#5F5750}.hint.bad{color:#A3392B}
.two{display:flex;flex-wrap:wrap;gap:12px;margin-top:clamp(28px,calc(var(--H)*.05),48px)}.go[disabled]{cursor:default;border-color:#A8A299;color:#6F6861}.go:not([disabled]){background:var(--u);border-color:var(--u);color:var(--card)}
.txt .roll{position:absolute;top:calc(var(--p) - 2px);right:0;height:44px;padding:0 4px;font-size:14px}
@media(hover:hover){.go:not([disabled]):hover{background:var(--k);border-color:var(--k)}.roll:hover{color:var(--u)}}
.adm{position:absolute;inset:0;z-index:5;background:var(--card);padding:clamp(20px,4.4cqw,60px);display:flex;flex-direction:column;gap:22px;overflow:auto}
.adm header{display:flex;justify-content:space-between;align-items:center;gap:12px}.adm h2{text-align:left}
.adm form{display:grid;gap:18px;max-width:360px;margin:auto;width:100%}.adm form .f{grid-template-columns:minmax(0,1fr)}
.btns{display:flex;flex-wrap:wrap;gap:10px}.btns button,.x,.adm form button{height:46px;padding:0 22px;border:1px solid var(--k);border-radius:23px}
.btns .main,.adm form button{background:var(--u);border-color:var(--u);color:var(--card)}.btns button[disabled]{opacity:.4;cursor:default}
.tb tr[tabindex]{cursor:pointer}.tb tr[tabindex]:focus-visible{outline:2px solid var(--u);outline-offset:-2px}.tb .see{color:var(--u);font-weight:700}@media(hover:hover){.tb tr[tabindex]:hover td{background:#ECEAE4}}
.adm .paper{margin:0 auto;flex:none}.adm .paper svg{box-shadow:0 0 0 1px #DAD6CE}
.tb input{width:20px;height:20px;display:block;accent-color:var(--u);cursor:pointer}.tb label{display:block;cursor:pointer}
.tb{overflow-x:auto}.tb table{font-family:${FS};border-collapse:collapse;width:100%;min-width:640px;font-size:14px}.tb th,.tb td{text-align:left;padding:12px 14px 12px 0;border-bottom:1px solid #DAD6CE;white-space:nowrap}.tb th{font-weight:700}.tb td{font-variant-numeric:tabular-nums}
.bar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:clamp(16px,2.4cqw,30px) clamp(16px,3cqw,40px) clamp(12px,1.6cqw,18px)}
.bar .logo{width:calc(clamp(118px,14cqw,168px)*${LOGO.w / 1424});justify-self:end}
.back{width:64px;height:36px;border:1px solid var(--k);border-radius:18px;display:grid;place-items:center;transition:opacity .4s,background .4s ${EASE},color .4s ${EASE}}
.back svg{width:34px}.back[disabled]{opacity:0;pointer-events:none}
@media(hover:hover){.back:hover{background:var(--k);color:var(--card)}}
.no{font-size:14px;font-variant-numeric:tabular-nums}
.line{height:1px;background:#C9C5BC;margin:0 clamp(16px,3cqw,40px)}.line i{display:block;height:3px;margin-top:-1px;position:relative;top:-1px;background:var(--u);transform-origin:0 50%;transform:scaleX(0);transition:transform .9s ${EASE}}
.q{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(18px,2.6cqw,34px);padding:clamp(18px,2.4cqw,30px) clamp(16px,3cqw,40px) clamp(26px,3.4cqw,44px)}
h2{font-size:clamp(21px,2.7cqw,32px);line-height:1.35;font-weight:300;letter-spacing:-.035em;text-align:center;text-wrap:balance}
.stim{width:min(500px,100%)}
.opts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(10px,1.7cqw,20px);width:min(820px,100%)}
.o{position:relative;display:grid;place-items:center;width:100%;aspect-ratio:5/6;padding:11%;background:var(--card);transition:transform .6s ${EASE},opacity .35s ease,box-shadow .35s ease}
.o::after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 0 0 var(--u);transition:box-shadow .35s ${EASE};pointer-events:none}
.o.sel::after{box-shadow:inset 0 0 0 3px var(--u)}
.fl{width:min(980px,100%,max(560px,calc((100svh - 260px)*2.8)))}.fl .o{aspect-ratio:auto;padding:0}
.six{grid-template-columns:repeat(5,minmax(0,1fr));width:min(900px,100%)}
.six .o{padding:0;aspect-ratio:9/16;overflow:hidden}.six.full .o{aspect-ratio:3/4}.six img{height:100%;object-fit:cover;transition:transform 1.2s ${EASE}}
@media(hover:hover){.o:hover{transform:translateY(-6px)}.six .o:hover img{transform:scale(1.05)}}
.pick .o:not(.sel){opacity:.35}
.res{flex:1;padding:clamp(14px,3cqw,40px);display:flex;flex-direction:column;align-items:center;gap:20px}
.tools{justify-content:flex-end;display:flex;flex-wrap:wrap;gap:10px;width:min(794px,100%)}
.tools button{height:48px;padding:0 24px;border:1px solid var(--k);border-radius:24px;transition:background .4s ${EASE},color .4s ${EASE}}
.tools .main{background:var(--u);border-color:var(--u);color:var(--card)}.tools button[disabled]{opacity:.5}
@media(hover:hover){.tools button:hover{background:var(--k);border-color:var(--k);color:var(--card)}}
.paper{width:min(794px,100%)}.paper svg+svg{margin-top:20px}.mob{display:none}
.msg:empty{display:none}.msg{width:min(794px,100%);font-size:14px}
.in .x-pic{animation:open 1.3s .15s ${INOUT} both}.in .x-t{animation:rise 1.1s .7s ${EASE} both}.in .x-t2{animation:rise 1.1s .9s ${EASE} both}
.in .x-r{animation:grow 1.5s 1s ${EASE} both}.in .x-l,.in .x-s{animation:fade 1s 1.4s both}
.in .x-c{animation:open 1s 1.3s ${INOUT} both}
@keyframes open{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0)}}@keyframes rise{from{opacity:0;transform:translateY(-22px)}to{opacity:1;transform:none}}
@keyframes grow{from{transform:scale(0)}to{transform:none}}@keyframes fade{from{opacity:0}to{opacity:1}}
@container (max-width:760px){
.start{display:grid;grid-template-rows:38.2fr 61.8fr;min-height:var(--H)}
.wall{grid-row:1;position:relative;inset:auto;contain:size;--g:8px;--c:calc((100cqw - 16px)/3)}.s{height:calc(var(--c)*1.32);border-radius:0}
.txt{grid-row:2;width:100%;padding:calc(var(--H)*.028) 24px calc(var(--H)*.034)}.start .logo{width:calc(min(178px,46cqw)*${LOGO.w / 1424})}.txt .roll{top:calc(var(--H)*.028 - 7px);right:20px}
.mid{flex:1;margin:0;padding:calc(var(--H)*.03) 0 0;display:flex;flex-direction:column}
h1{display:flex;gap:.2em;font-size:min(13.4cqw,64px,calc(var(--H)*.088));line-height:1.15}
.go-w{margin-top:calc(var(--H)*.012);flex:1;display:flex;flex-direction:column}.form{max-width:none}.f{grid-template-columns:76px minmax(0,1fr)}.f span{font-size:15px}.f input{height:clamp(40px,calc(var(--H)*.066),60px)}
.hint{margin-top:0}.bar .logo{width:126px}
.two{flex-wrap:nowrap;gap:10px;margin-top:auto}.go{justify-content:space-between;flex:1 1 0;height:clamp(50px,calc(var(--H)*.07),60px)}.adm{padding:20px}
.q{justify-content:flex-start;padding-top:max(18px,calc((100svh - 730px)/2))}
.opts{grid-template-columns:repeat(2,minmax(0,1fr));width:min(360px,100%,max(236px,calc(100svh - 396px)))}.o{aspect-ratio:1;padding:9%}.fl .o{aspect-ratio:auto;padding:0}
.six{grid-template-columns:repeat(6,minmax(0,1fr));width:min(440px,100%,max(260px,calc((100svh - 190px)*.86)))}.six .o,.six.full .o{grid-column:span 2}.six .o{aspect-ratio:9/15}.six .o:nth-child(4){grid-column:2/span 2}
.tools button{flex:1;padding:0 6px}.tools .prt{display:none}.a4{display:none}.mob{display:block}.res{padding:0 0 28px}.res .tools{order:2;padding:0 20px}.res .msg{order:3;padding:0 20px}.paper{width:100%}}
${MOTION}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}`;
  const logo = `<svg viewBox="0 0 ${LOGO.w} ${LOGO.h}" role="img" aria-label="${LOGO.name}">${LOGO.g}</svg>`;
  const far = '<svg viewBox="0 0 64 12" aria-hidden="true"><path d="M0 6H63M58 1l5 5l-5 5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
  const near = '<svg viewBox="0 0 34 12" aria-hidden="true"><path d="M34 6H1M6 1l-5 5l5 5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';

  const loadFont = () => { if (!('FontFace' in window)) return; for (const [w, b, r] of FACES) { try { new FontFace('H5T', `url(data:font/woff;base64,${b})`, r ? { weight: w, unicodeRange: r } : { weight: w }).load().then(f => document.fonts.add(f)).catch(() => {}); } catch (e) {} } };

  class HifiveArtTest extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) {
        this.attachShadow({ mode: 'open' }).innerHTML = `<style>${CSS}</style><div class="app"><div class="view"></div><div class="ink" aria-hidden="true"><canvas></canvas></div></div>`;
        this.app = this.shadowRoot.querySelector('.app'); this.view = this.$('.view'); this.ink = new Ink(this.$('.ink'), this.app);
        this.addEventListener('keydown', e => { if (e.composedPath()[0].tagName !== 'INPUT' && this.i >= 0 && this.i < this.items.length && /^[1-5]$/.test(e.key)) { const b = this.view.querySelectorAll('.o')[e.key - 1]; if (b) b.click(); } });
        this.app.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const r = this.app.getBoundingClientRect(); this.ptr = [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5]; } });
        loadFont(); this.start(true); this.first = true;
      }
      this.io = window.IntersectionObserver && new IntersectionObserver(([x]) => { this.seen = x.isIntersecting; }); if (this.io) this.io.observe(this);
      this.seen = true; this.alive = true; this.loop();
      Book.flush(); window.addEventListener('online', () => Book.flush());
      if (this.first) { this.first = false; this.veil(() => {}); }
    }
    disconnectedCallback() { this.alive = false; clearInterval(this.cyc); if (this.io) this.io.disconnect(); }
    $(s) { return this.app.querySelector(s); }
    top() { if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ block: 'start' }); }

    /* 물감 막: 메인의 카드 → 화면 전체 → 위로 걷힘 */
    loop() {
      let par = [0, 0];
      const f = now => {
        if (!this.alive) return; requestAnimationFrame(f);
        if (!this.seen) return;
        if (this.i === -1 && this.ptr && !CALM && innerWidth > 760) { par = par.map((v, i) => v + (this.ptr[i] - v) * .04); const w = this.$('.wall'); if (w) w.style.transform = `translate(${f1(par[0] * -22)}px,${f1(par[1] * -16)}px)`; }
        if (this.busy) this.ink.draw(now);
      };
      requestAnimationFrame(f);
    }
    /* lag: 위, 오른쪽, 아래, 왼쪽 가장자리가 움직이기 시작하는 때(0~.4) */
    tween(to, ms, center, lag = [0, 0, 0, 0]) {
      if (CALM) { this.ink.clip(...to); return Promise.resolve(); }
      return new Promise(done => {
        const a = this.ink.box || to, c0 = this.ink.center, t0 = performance.now(); let end = false;
        const io = k => k < .5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2, at = (k, d) => io(Math.min(1, Math.max(0, (k - d) / (1 - Math.max(...lag)))));
        const fin = () => { if (end) return; end = true; this.ink.clip(...to); if (center) this.ink.center = center; done(); };
        const f = now => { if (end) return; const k = Math.min(1, Math.max(0, (now - t0) / ms));
          this.ink.clip(...a.map((v, i) => v + (to[i] - v) * at(k, lag[i]))); if (center) this.ink.center = c0.map((v, i) => v + (center[i] - v) * io(k));
          k < 1 ? requestAnimationFrame(f) : fin(); };
        requestAnimationFrame(f); setTimeout(fin, ms + 150);
      });
    }
    /* 물감이 위에서 쏟아져 화면을 덮고, 아래로 흘러내리며 걷힌다 */
    async veil(swap) {
      if (this.busy) return; this.busy = true;
      const h = () => this.app.clientHeight;
      const film = this.$('.ink'); film.style.visibility = 'visible'; this.ink.clip(0, 0, h(), 0); this.ink.center = [.5, .5];
      await this.tween([0, 0, 0, 0], 900);
      swap(); this.top();
      await wait(CALM ? 0 : 200);
      if (this.enter) this.enter(CALM ? 0 : 420);
      await this.tween([h() + 2, 0, 0, 0], 1050); film.style.visibility = '';   // 끝나면 숨긴다: 창이 커져도 아래에 띠로 드러나지 않게
      this.busy = false;
    }

    start(first) {
      this.i = -1; this.ans = []; this.who = null; this.enter = null;
      const fld = (k, t, x) => `<label class="f"><span>${t}</span><input id="${k}" ${x} required></label>`;
      const im = k => `<div class="s"><img alt="" src="${IMG[k]}"></div>`, ps = d => `<div class="s"><svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice">${d}</svg></div>`, seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
      // 그래픽 포스터 4장
      const half = (x, y, r, a, c) => `<path d="M${-r} 0A${r} ${r} 0 0 1 ${r} 0Z" fill="${c}" transform="translate(${x} ${y}) rotate(${a})"/>`;
      const p1 = ps(R(0, 0, 100, 200, W) + C(50, 50, 50, U) + half(50, 50, 50, 90, K) + half(50, 100, 50, 180, Y) + half(50, 200, 50, 0, U) + C(50, 100, 14, W));
      const p2 = ps(R(0, 0, 100, 200, U) + seq(9, i => `<circle cx="100" cy="200" r="${172 - i * 19}" fill="${[W, U][i % 2]}"/>`) + C(27, 32, 13, Y));
      const p3 = ps(R(0, 0, 100, 200, Y) + seq(11, i => `<path d="M-10 ${i * 20 - 6}q15 -14 30 0t30 0t30 0t30 0" fill="none" stroke="${i % 3 === 1 ? U : K}" stroke-width="8"/>`));
      const p4 = ps(R(0, 0, 100, 200, K) + seq(50, i => { const x = i % 5, y = Math.floor(i / 5); return C(10 + x * 20, 10 + y * 20, f1(1.6 + 7.6 * Math.abs(Math.sin((x + y) * .42))), y === 6 && x === 3 ? Y : W); }));
      const cols = SITE === 'a' ? [[im('aH'), im('ink'), im('tT'), p4, im('aG')], [im('aT'), p2, im('aA'), im('tG'), p3], [im('tH'), im('aE'), p1, im('tA'), im('tE')]]
        : [[im('ink'), im('d1'), im('aI'), p1, im('tS'), im('d4'), im('aC')], [im('aF'), im('d2'), p2, im('still'), im('d3'), im('tV'), p3], [im('aS'), p4, im('d5'), im('tI'), im('tF'), im('aV'), im('tC')]];
      this.view.innerHTML = `<div class="start"><div class="txt"><div class="logo">${logo}</div><button class="roll">명단</button><div class="mid"><h1 aria-label="미술 적성테스트"><span><b>미술</b></span><span><b>적성테스트</b></span></h1><form class="go-w" novalidate><div class="form">${fld('name', '이름', 'maxlength="12" autocomplete="name"')}${fld('school', '학교', 'maxlength="20" autocomplete="off"')}${fld('tel', '전화번호', 'type="tel" inputmode="numeric" maxlength="13" autocomplete="tel-national"')}</div><div class="hint" role="status"></div><div class="two"><button type="button" class="pill go" disabled>시작 ${far}</button></div></form></div></div>
<div class="wall" aria-hidden="true"><div class="tilt">${cols.map((c, i) => `<div class="col" style="animation-duration:${[84, 104, 78][i]}s;animation-delay:-${[21, 47, 8][i]}s">${c.join('')}${c.join('')}</div>`).join('')}</div></div></div>`;
      // 위에 있는 것부터 차례로 내려온다
      const d0 = first ? 1150 : 350;
      [[this.$('.logo'), 0], [this.$('.roll'), 60]].forEach(([b, d]) => move(b, [{ opacity: 0, transform: 'translateY(-20px)' }, { opacity: 1, transform: 'none' }], { duration: 1100, delay: d0 + d }));
      this.view.querySelectorAll('h1 b').forEach((b, j) => move(b, [{ transform: 'translateY(-108%)' }, { transform: 'none' }], { duration: 1400, delay: d0 + 160 + j * 150 }));
      [...this.view.querySelectorAll('.f'), this.$('.two')].forEach((b, j) => move(b, [{ opacity: 0, transform: 'translateY(-22px)' }, { opacity: 1, transform: 'none' }], { duration: 1100, delay: d0 + 480 + j * 110 }));
      move(this.$('.tilt'), [{ transform: 'translateY(-260px)' }, { transform: 'none' }], { duration: 2600, delay: d0 - 250 });

      const F = Object.fromEntries([...this.view.querySelectorAll('.f input')].map(x => [x.id, x])), go = this.$('.go'), hint = this.$('.hint'), base = '';
      const val = () => ({ name: F.name.value.trim(), school: F.school.value.trim(), tel: telFmt(F.tel.value) }), ok = v => !!(v.name && v.school && telOk(v.tel)), chk = () => { go.disabled = !ok(val()); };
      const say = bad => { hint.textContent = bad ? '전화번호를 끝까지 적어 주세요' : base; hint.classList.toggle('bad', bad); F.tel.parentNode.classList.toggle('bad', bad); };
      say(false);
      this.view.querySelectorAll('.f input').forEach(x => ['input', 'change'].forEach(t => x.addEventListener(t, () => { if (x === F.tel) { const end = x.selectionStart === x.value.length, t = telFmt(x.value); if (end && t !== x.value) x.value = t; if (telOk(x.value)) say(false); } chk(); })));
      F.tel.addEventListener('blur', () => { if (F.tel.value) { F.tel.value = telFmt(F.tel.value); say(!telOk(F.tel.value)); chk(); } });
      this.$('.go-w').onsubmit = e => e.preventDefault();
      this.$('.form').addEventListener('keydown', e => { if (e.key === 'Enter') { chk(); if (!go.disabled) go.focus(); } });
      const begin = () => {
        const v = val(); if (!ok(v) || this.busy) return;
        const kind = this.kind = SITE; this.items = SET[kind].items;
        this.who = { kind, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 10), at: stamp(), ...v, agree: '화면 동의 없음', ans: null, ...(kind === 'a' ? { top: [DOING] } : {}) };
        Book.put(this.who); if (this.shadowRoot.activeElement) this.shadowRoot.activeElement.blur();
        this.veil(() => this.quiz());
      };
      go.onclick = begin;
      this.$('.roll').onclick = () => { if (!this.busy) this.admin(); };
    }
    /* 명단: 비밀번호 → 목록 → 학생별 A4 결과지 */
    admin() {
      const box = document.createElement('div'); box.className = 'adm'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '명단'); this.app.append(box);
      move(box, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 850, easing: INOUT });
      const hosted = window.claude && typeof window.claude.use === 'function', q = s => box.querySelector(s), top = (t, b = '닫기') => `<header><h2>${t}</h2><button class="x" type="button">${b}</button></header>`;
      const close = () => { const a = !CALM && box.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)' }], { duration: 700, easing: INOUT, fill: 'forwards' }); if (a) a.onfinish = () => box.remove(); else box.remove(); setTimeout(() => box.remove(), 900); const b = this.$('.roll'); if (b) b.focus(); };
      let back = close; box.addEventListener('keydown', e => { if (e.key === 'Escape') back(); });
      const fail = '저장되지 않았습니다. 크롬이나 사파리에서 다시 열어 주세요.';
      const one = (x, l) => {                                               // 학생 한 명의 A4 결과지
        const res = redo(x), draw = f => both(res, x.name, sub(x), f); back = () => list(l);
        box.innerHTML = `${top(esc(x.name), '명단으로')}<div class="btns">${hosted ? '' : '<button class="main pr">인쇄</button>'}<button class="pf">PDF 저장</button></div><div class="hint" role="status"></div><div class="paper">${draw().join('')}</div>`;
        box.scrollTop = 0; q('.x').onclick = back; q('.x').focus();
        if (q('.pr')) q('.pr').onclick = () => print(draw(2), nameOf(x));
        q('.pf').onclick = async () => { try { await give(await toPDF(draw(1)), nameOf(x) + '.pdf'); } catch (e) { q('.hint').textContent = fail; } };
      };
      const WHY = { pin: '비밀번호가 다릅니다', none: '구글 시트의 설정 탭에 비밀번호를 먼저 적어 주세요', lock: '여러 번 틀려 잠겼습니다. 10분 뒤 다시 열어 주세요', net: '명단을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요' };
      const table = (head, rows) => `<div class="tb"><table><thead><tr>${head.map(t => `<th>${t}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
      const list = l => {
        back = close; const done = l.filter(redo);
        box.innerHTML = `${top(`${SET[SITE].n} 명단 ${l.length}명`)}<div class="btns">${hosted ? '' : `<button class="main all" ${done.length ? '' : 'disabled'}>결과지 모두 인쇄</button>`}<button class="sv" ${l.length ? '' : 'disabled'}>엑셀로 저장</button><button class="del" ${l.length ? '' : 'disabled'}>삭제</button></div><div class="hint" role="status"></div>${l.length ? `<div class="tb"><table><thead><tr>${['이름', '결과', '1순위', '2순위', '학교', '전화번호', '날짜'].map(t => `<th>${t}</th>`).join('')}</tr></thead><tbody>${l.map((x, i) => { const r = redo(x), td = v => `<td>${esc(v == null ? '' : v)}</td>`; return `<tr ${r ? `tabindex="0" data-i="${i}"` : ''}>${td(x.name)}<td class="${r ? 'see' : ''}">${r ? '결과지 보기' : '진행 중'}</td>${[r ? M[r.top[0]].n : '', r ? M[r.top[1]].n : '', x.school, x.tel, x.at].map(td).join('')}</tr>`; }).join('')}</tbody></table></div>` : '<p>테스트를 시작한 학생이 여기에 모입니다</p>'}`;
        q('.x').onclick = close; q('.x').focus();
        box.querySelectorAll('tr[data-i]').forEach(t => { const f = () => one(l[+t.dataset.i], l); t.onclick = f; t.onkeydown = e => { if (e.key === 'Enter') f(); }; });
        if (q('.all')) q('.all').onclick = () => print(done.flatMap(x => both(redo(x), x.name, sub(x), 2)), `중랑하이파이브_미술적성테스트_${SET[SITE].n}_결과지`);
        q('.sv').onclick = async () => { try { await give(new Blob([Book.csv(l)], { type: 'text/csv;charset=utf-8' }), `중랑하이파이브_${SET[SITE].n}_명단_${stamp().slice(0, 10).replace(/\./g, '')}.csv`); } catch (e) { q('.hint').textContent = fail; } };
        q('.del').onclick = () => gate('명단 삭제', '확인', pick, () => list(l));
      };
      // 비밀번호 → go(명단, 비밀번호). 삭제 화면에 들어갈 때도 같은 비밀번호를 다시 묻는다
      const gate = (title, label, go, out) => {
        const pin = API ? 'sheet' : Book.get('pin', '');
        back = out || close;
        box.innerHTML = `${top(title, out ? '명단으로' : '닫기')}<form novalidate><label class="f"><input type="password" maxlength="40" autocomplete="off" aria-label="비밀번호" placeholder="${pin ? '비밀번호' : '새 비밀번호 (4자리 이상)'}"></label><button>${pin ? label : '비밀번호 만들기'}</button><div class="hint" role="status"></div></form>`;
        q('.x').onclick = back; const form = q('form'); q('input').focus({ preventScroll: true });
        form.onsubmit = async e => {
          e.preventDefault(); const v = q('input').value, h = q('.hint'), b = q('form button'), mine = () => go(mineOnly(Book.list()).reverse(), v); h.classList.add('bad');
          if (API) {
            if (!v || b.disabled) return; b.disabled = true; b.textContent = '불러오는 중'; h.textContent = '';
            let o; try { o = await call({ a: 'list', pin: v }); } catch (x) { o = { e: 'net' }; }
            if (!form.isConnected) return; if (o.ok) return go(mineOnly(o.list), v);
            b.disabled = false; b.textContent = label; q('input').value = ''; h.textContent = WHY[o.e] || WHY.net; return;
          }
          if (!pin) { if (v.length < 4) { h.textContent = '4자리 이상 적어 주세요'; return; } if (!Book.set('pin', Book.hash(v))) { h.textContent = '이 브라우저에서는 명단을 저장할 수 없습니다'; return; } return mine(); }
          if (Book.hash(v) !== pin) { h.textContent = WHY.pin; q('input').value = ''; return; }
          mine();
        };
      };
      // 삭제 화면: 학생을 고르고, 한 번 더 눌러야 지워진다
      const pick = (l, pin) => {
        back = () => list(l);
        box.innerHTML = `${top('명단 삭제', '명단으로')}<div class="btns"><button class="main rm" disabled>삭제</button><button class="every" ${l.length ? '' : 'disabled'}>모두 선택</button></div><div class="hint" role="status"></div>${table(['', '이름', '학교', '전화번호', '날짜'], l.map((x, i) => `<tr><td><input type="checkbox" id="rm${i}" aria-label="${esc(x.name)}"></td>${[x.name, x.school, x.tel, x.at].map(v => `<td><label for="rm${i}">${esc(v == null ? '' : v)}</label></td>`).join('')}</tr>`))}`;
        q('.x').onclick = back; q('.x').focus();
        const c = [...box.querySelectorAll('.tb input')], rm = q('.rm'), h = q('.hint'); let sure = false;
        const n = () => c.filter(x => x.checked).length, show = () => { sure = false; const k = n(); rm.disabled = !k; rm.textContent = k ? `${k}명 삭제` : '삭제'; h.textContent = ''; h.classList.remove('bad'); };
        c.forEach(x => { x.onchange = show; });
        q('.every').onclick = () => { const on = n() < c.length; c.forEach(x => { x.checked = on; }); show(); };
        rm.onclick = async () => {
          if (!sure) { sure = true; rm.textContent = '정말 삭제하기'; h.classList.add('bad'); h.textContent = '삭제한 명단은 되돌릴 수 없습니다'; return; }
          const ids = l.filter((x, i) => c[i].checked).map(x => x.id), rest = () => l.filter((x, i) => !c[i].checked);
          if (!API) { Book.set('list', Book.list().filter(x => !ids.includes(x.id))); return list(rest()); }
          [rm, q('.every'), ...c].forEach(x => { x.disabled = true; }); rm.textContent = '삭제하는 중'; h.textContent = '';
          let o; try { o = await call({ a: 'del', pin, ids }); } catch (x) { o = { e: 'net' }; }
          if (!rm.isConnected) return; if (o.ok) return list(rest());
          [q('.every'), ...c].forEach(x => { x.disabled = false; }); show(); h.classList.add('bad'); h.textContent = o.e === 'net' || !WHY[o.e] ? '삭제하지 못했습니다. 명단을 다시 열어 확인해 주세요' : WHY[o.e];
        };
      };
      gate('명단', '열기', list);
    }
    quiz() {
      this.view.innerHTML = `<div class="bar"><button class="back" aria-label="이전 문항">${near}</button><div class="no" aria-hidden="true"></div><div class="logo">${logo}</div></div><div class="line"><i></i></div><div class="q" aria-live="polite"></div>`;
      this.$('.back').onclick = () => { if (!this.lock && !this.busy) this.go(this.i - 1, -1); };
      this.paint(0);
      const q = this.$('.q'); q.style.visibility = 'hidden';
      this.enter = d => { q.style.visibility = ''; this.arrive(1, d); this.enter = null; };
    }
    parts() { return [this.$('h2'), this.$('.stim'), ...this.view.querySelectorAll('.o')].filter(Boolean); }
    arrive(dir, delay = 0) { this.t0 = performance.now(); this.parts().forEach((n, j) => move(n, [{ opacity: 0, transform: `translate(${dir * 36}px,0)` }, { opacity: 1, transform: 'none' }], { duration: 850, delay: delay + j * 55 })); }
    async go(i, dir = 1) {
      this.lock = true;
      if (i >= this.items.length) { await this.veil(() => this.result()); this.lock = false; return; }
      if (!CALM) { this.parts().forEach((n, j) => n.animate([{ opacity: getComputedStyle(n).opacity, transform: 'none' }, { opacity: 0, transform: `translate(${dir * -28}px,0)` }], { duration: 300, delay: j * 14, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' })); await wait(390); }
      this.paint(i); this.arrive(dir); this.top();
    }
    paint(i) {
      this.i = i; this.lock = false;
      const { items } = this, q = items[i], old = this.ans[i];
      const opts = q.pref ? q.keys.map(k => `<img alt="" src="${IMG[q.pref + k]}">`) : q.order.map(n => q.v ? q.o[n] : svg(100, 100, q.o[n]));
      this.$('.back').disabled = !i; this.$('.no').textContent = `${i + 1} / ${items.length}`;
      const ln = this.$('.line i'); ln.getBoundingClientRect(); ln.style.transform = `scaleX(${(i + 1) / items.length})`;
      this.$('.q').innerHTML = `<h2>${ASK[q.id]}</h2>${q.s ? `<div class="stim">${q.s}</div>` : ''}<div class="opts ${q.pref ? 'six' + (this.kind === 'a' ? ' full' : '') : q.v ? 'fl' : ''}">${opts.map((o, n) => `<button class="o ${old && old.pos === n ? 'sel' : ''}" aria-label="보기 ${n + 1}">${o}</button>`).join('')}</div>`;
      this.t0 = performance.now();
      this.view.querySelectorAll('.o').forEach((b, n) => b.onclick = async () => {
        if (this.lock || this.busy) return; this.lock = true;
        this.view.querySelectorAll('.o').forEach(x => x.classList.toggle('sel', x === b)); this.$('.opts').classList.add('pick');
        this.ans[i] = { pos: n, ms: (old ? old.ms : 0) + performance.now() - this.t0 };
        await wait(CALM ? 120 : 380); this.go(i + 1);
      });
    }
    result() {
      const res = this.res = score(this.ans, this.kind), who = this.who || { name: '', at: stamp(), kind: this.kind };
      const draw = f => both(res, who.name, sub(who), f), msg = t => { this.$('.msg').textContent = t; };
      this.i = this.items.length;
      this.view.innerHTML = `<div class="res"><div class="tools"><button class="main pdf">PDF 저장</button><button class="prt">인쇄</button><button class="re">다시 하기</button></div><div class="msg" role="status"></div><div class="paper in"><div class="a4">${draw().join('')}</div><div class="mob">${phone(res, who.name, sub(who))}</div></div></div>`;
      (async () => {
        if (!this.who) return;
        const r = { ...this.who, ans: [...this.ans.map(a => [a.pos, Math.round(a.ms)]), ...(this.kind === 'a' ? ['a'] : [])], top: res.top.map(k => M[k].n), pts: this.kind === 'a' ? [] : res.list.map(o => o.score) };   // 시트의 점수 칸은 디자인 전공 이름이라 애니메이션은 비워 둔다
        let ok = await Book.put(r); for (let n = 0; API && !ok && n < 3; n++) { await wait(4000); ok = await Book.flush(); }
        if (API && !ok && this.i === this.items.length && this.$('.msg')) msg('결과가 학원에 전달되지 않았습니다. 인터넷을 확인하고 이 주소를 다시 열어 주세요.');
      })();
      const pp = this.$('.paper'); pp.style.visibility = 'hidden';
      this.enter = () => { pp.classList.remove('in'); pp.getBoundingClientRect(); pp.style.visibility = ''; pp.classList.add('in'); this.enter = null; };
      this.$('.re').onclick = () => this.veil(() => this.start());
      if (window.claude && typeof window.claude.use === 'function') this.$('.prt').remove(); else this.$('.prt').onclick = () => print(draw(2), nameOf(who));   // 홈페이지 본문은 빼고 결과지만 인쇄
      this.$('.pdf').onclick = async e => { const b = e.currentTarget; b.disabled = true; msg(''); try { await give(await toPDF(draw(1)), nameOf(who) + '.pdf'); } catch (x) { msg('저장되지 않았습니다. 크롬이나 사파리에서 다시 열어 주세요.'); } b.disabled = false; };
      this.dispatchEvent(new CustomEvent('hifive-result', { bubbles: true, detail: { test: SET[this.kind].n, scores: Object.fromEntries(res.list.map(o => [M[o.k].n, o.score])), top: res.top.map(k => M[k].n) } }));
      this.top();
    }
  }
  if (!customElements.get('__TAG__')) customElements.define('__TAG__', HifiveArtTest);
