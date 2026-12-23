  /* ───────── 색 / 도형 도구 ───────── */
  const U = '#1D1DC4', K = '#2A1D1A', W = '#F5F4F0', T = '#CACBE9', Y = '#C29A7C', S0 = '#DAD6CE';
  const f1 = n => Math.round(n * 10) / 10;
  const g = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
  const P = (d, fill = U, x = '') => `<path d="${d}" fill="${fill}" ${x}/>`;
  const L = (d, st = K, w = 2.5, x = '') => `<path d="${d}" fill="none" stroke="${st}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
  const C = (x, y, r, fill = U, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${e}/>`;
  const E = (x, y, rx, ry, fill = U, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${e}/>`;
  const R = (x, y, w, h, fill = U, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${e}/>`;
  const frame = R(1, 1, 98, 98, W, `stroke="${K}" stroke-width=".9"`);
  const arrow = (x, y) => L(`M${x - 6} ${y}h42m-6 -5l6 5l-6 5`, K, 1.4);
  const plus = (x, y) => L(`M${x - 6} ${y}h12M${x} ${y - 6}v12`, K, 1.4);
  const ask = (x, y, s = 100) => `<g transform="translate(${x} ${y}) scale(${s / 100})">${R(1.5, 1.5, 97, 97, W, `stroke="${K}" stroke-width=".9" stroke-dasharray="3 3.5"`)}<path d="M36 38c0-10 7-16 15-16s15 6 15 14c0 12-14 12-14 25" fill="none" stroke="${U}" stroke-width="4.4"/>${C(51.5, 75, 3.2)}</g>`;
  const svg = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`;
  let uid = 0;

  /* ───────── 3D ───────── */
  const iso = (cubes, size, cx, cy) => {                 // z가 위, +y면이 왼쪽 앞, +x면이 오른쪽 앞
    const has = new Set(cubes.map(String)), c = size * .866, s = size * .5;
    const p = (x, y, z) => [(x - y) * c, (x + y) * s - z * size];
    const face = (pts, fill) => ({ pts, fill });
    let fs = [];
    [...cubes].sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2])).forEach(([x, y, z]) => {
      if (!has.has([x, y, z + 1] + '')) fs.push(face([p(x, y, z + 1), p(x + 1, y, z + 1), p(x + 1, y + 1, z + 1), p(x, y + 1, z + 1)], T));
      if (!has.has([x, y + 1, z] + '')) fs.push(face([p(x, y + 1, z + 1), p(x + 1, y + 1, z + 1), p(x + 1, y + 1, z), p(x, y + 1, z)], U));
      if (!has.has([x + 1, y, z] + '')) fs.push(face([p(x + 1, y, z + 1), p(x + 1, y + 1, z + 1), p(x + 1, y + 1, z), p(x + 1, y, z)], K));
    });
    const all = fs.flatMap(f => f.pts), X = all.map(a => a[0]), Yy = all.map(a => a[1]);
    const dx = cx - (Math.min(...X) + Math.max(...X)) / 2, dy = cy - (Math.min(...Yy) + Math.max(...Yy)) / 2;
    return fs.map(f => P('M' + f.pts.map(a => f1(a[0] + dx) + ' ' + f1(a[1] + dy)).join('L') + 'Z', f.fill, `stroke="${W}" stroke-width="1.1" stroke-linejoin="round"`)).join('');
  };
  const heights = h => h.flatMap((r, y) => r.flatMap((k, x) => Array.from({ length: k }, (_, z) => [x, y, z])));
  const view = (cells, fill, x0, y0, u) => cells.map(([a, b]) => R(x0 + a * u, y0 + b * u, u, u, fill, `stroke="${W}" stroke-width="1.4"`)).join('');

  /* ───────── 문항 12 + 선택 2 ─────────
     o[0]이 정답. c = 보기별 점수(0~1), order = 화면 배치, w = 전공 가중치 */
  const items = [];
  const add = (id, name, w, order, c, s, o) => items.push({ id, name, w, order, c, s, o });

  /* 1 반전 해석 — 시각 */
  {
    const ci = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
    const a = 'M18 18H66V66H18Z', b = ci(60, 60, 26), a2 = 'M50 12L88 82H12Z', b2 = ci(50, 62, 24), b3 = ci(50, 62, 10);
    const xor = (...d) => P(d.join(''), U, 'fill-rule="evenodd"');
    const f = (x, y, i) => g(x, y, 1, frame + i);
    add('xor', '반전 해석', { V: 3, F: 1 }, [2, 0, 3, 1], [1, .4, 0, 0],
      svg(430, 220,
        f(20, 0, P(a)) + plus(138, 50) + f(156, 0, P(b)) + arrow(273, 50) + f(320, 0, xor(a, b)) +
        f(20, 118, P(a2)) + plus(138, 168) + f(156, 118, xor(b2, b3)) + arrow(273, 168) + ask(320, 118)),
      [frame + xor(a2, b2, b3),
       frame + P(a2) + P(b2, W) ,
       frame + P(a2) + P(b2),
       frame + xor(b2, b3) + L(a2, U, 3)]);
  }

  /* 2 평면 → 입체 — 산업 */
  {
    const O = [[[3, 2, 1], [2, 0, 0], [1, 0, 0]], [[3, 2, 1], [2, 1, 0], [1, 0, 0]], [[3, 2, 1], [1, 0, 0], [1, 0, 0]], [[3, 1, 1], [2, 0, 0], [1, 0, 0]]];
    const h = O[0], top = [], front = [], right = [];
    h.forEach((r, y) => r.forEach((k, x) => { if (k) top.push([x, y]); }));
    for (let x = 0; x < 3; x++) for (let z = 0; z < Math.max(...h.map(r => r[x])); z++) front.push([x, 2 - z]);
    for (let y = 0; y < 3; y++) for (let z = 0; z < Math.max(...h[y]); z++) right.push([2 - y, 2 - z]);
    add('views', '삼면도 읽기', { I: 3, S: 1 }, [1, 3, 2, 0], [1, .4, .2, .2],
      svg(430, 220, view(top, T, 40, 8, 31) + view(front, U, 40, 117, 31) + view(right, K, 149, 117, 31) + arrow(268, 110) + ask(320, 60) + [["위", 22, 60], ["앞", 22, 169], ["옆", 195, 106]].map(([t, x, y]) => `<text x="${x}" y="${y}" font-size="14" text-anchor="middle" fill="${K}">${t}</text>`).join("")),
      O.map(o => iso(heights(o), 17, 50, 50)));
  }

  /* 3 시점 전환 — 공간 */
  {
    const p = (x, y, z = 0) => [215 + (x - y) * 34, 62 + (x + y) * 19 - z * 38], q = a => f1(a[0]) + ' ' + f1(a[1]);
    const floor = P(`M${q(p(0, 0))}L${q(p(4, 0))}L${q(p(4, 4))}L${q(p(0, 4))}Z`, S0);
    const grid = [1, 2, 3].map(i => L(`M${q(p(i, 0))}L${q(p(i, 4))}M${q(p(0, i))}L${q(p(4, i))}`, W, 1.5)).join('');
    const cyl = (x, y, r, h) => { const [a, b] = p(x, y), [, t] = p(x, y, h), rx = r * 48, ry = r * 27; return P(`M${a - rx} ${t}V${b}A${rx} ${ry} 0 0 0 ${a + rx} ${b}V${t}Z`, U) + E(a, t, rx, ry, T); };
    const cone = (x, y, r, h) => { const [a, b] = p(x, y), [, t] = p(x, y, h), rx = r * 48, ry = r * 27; return P(`M${a - rx} ${b}L${a} ${t}L${a + rx} ${b}A${rx} ${ry} 0 0 1 ${a - rx} ${b}Z`, Y); };
    const box = (x, y, r, h) => { const v = (i, j, k) => q(p(x + i * r, y + j * r, k)); return P(`M${v(-1, -1, h)}L${v(1, -1, h)}L${v(1, 1, h)}L${v(-1, 1, h)}Z`, '#77747A') + P(`M${v(-1, 1, h)}L${v(1, 1, h)}V${p(x + r, y + r)[1]}L${v(-1, 1, 0)}Z`, K) + P(`M${v(1, -1, h)}L${v(1, 1, h)}L${v(1, 1, 0)}L${v(1, -1, 0)}Z`, '#38343A'); };
    const [ex, ey] = p(-1.15, 2);
    const eye = `<g transform="translate(${ex} ${ey})">${P('M-25 0Q0 -23 25 0Q0 23 -25 0Z', W, `stroke="${K}" stroke-width="3"`)}${C(0, 0, 9)}${C(0, 0, 3.6, W)}</g>`;
    const [ax, ay] = p(-.45, 2), [bx, by] = p(.3, 2);
    const ar = L(`M${ax} ${ay}L${bx} ${by}m-11 1l11 -1l-5 -10`, K, 3);
    // −x쪽에서 보면 y가 오른쪽, x가 깊이
    const el = (o) => frame + P('M1.8 80H98.2V98.2H1.8Z', S0) + o.map(([t, x]) => t === 'c' ? R(x - 11, 24, 22, 56) : t === 'b' ? R(x - 14, 48, 28, 32, K) : P(`M${x - 14} 80L${x} 40L${x + 14} 80Z`, Y)).join('');
    add('view', '시점 전환', { S: 3, P: 1 }, [3, 1, 0, 2], [1, .4, .3, 0],
      svg(430, 220, floor + grid + cone(3, .8, .42, 1) + box(1.6, 1.8, .42, .8) + cyl(2.2, 3.4, .34, 1.45) + eye + ar),
      [el([['t', 22], ['c', 74], ['b', 48]]),
       el([['t', 78], ['c', 26], ['b', 52]]),
       el([['t', 22], ['b', 74], ['c', 48]]),
       el([['t', 74], ['c', 48], ['b', 24]])]);
  }

  /* 4 골선 재단 — 패션 */
  {
    const half = (v, m) => { // 중심선 x=0 기준 반쪽 (오른쪽)
      const neck = v.neck === 'v' ? 'M0 34L11 8' : 'M0 22Q10 21 12 8';
      return neck + `L24 12L${v.sleeve ? '44 40L33 47L25 37' : '26 20Q21 28 25 37'}L${v.waist} 56L${v.hem} 90Q${v.hem / 2} 94 0 94`;
    };
    const full = (v) => { const d = half(v); return `<g transform="translate(50 0)">${P(d + 'Z')}<g transform="scale(-1 1)">${P(d + 'Z')}</g>${L(`M0 ${v.neck === 'v' ? 36 : 24}V93`, U, 1)}</g>`; };
    const A = { neck: 'v', sleeve: 1, waist: 17, hem: 34 };
    const cloth = g(60, 10, 2, R(0, 0, 54, 100, T) + P('M0 0H54V100H0Z M0 0', 'none', `stroke="${K}" stroke-width=".8"`) + P(half(A) + 'Z', W) + L(half(A), K, 1, 'stroke-dasharray="3 2.4"') + L('M0 -3V103', U, 2.2, 'stroke-dasharray="9 3 1 3"'));
    const sc = `<g transform="translate(176 192) rotate(-128)">${L('M0 0L30 11M0 0', K, 3)}${L('M0 11L30 0', K, 3)}${C(-6, -2, 5.5, W, `stroke="${K}" stroke-width="3"`)}${C(-6, 13, 5.5, W, `stroke="${K}" stroke-width="3"`)}</g>`;
    const fold = L('M94 172Q62 132 28 168m1 -15l-1 15l15 -1', U, 4);
    const split = `<g transform="translate(4 0)">${P(half(A) + 'Z')}</g><g transform="translate(96 0) scale(-1 1)">${P(half(A) + 'Z')}</g>`;
    add('fold', '골선 재단', { F: 3, C: 1 }, [0, 2, 3, 1], [1, .3, .4, .2],
      svg(430, 220, cloth + fold + arrow(230, 110) + ask(290, 50, 120)),
      [full(A), split, full({ ...A, neck: 'r' }), full({ ...A, waist: 25, hem: 25 })]);
  }

  /* 5 회전체 — 공예 */
  {
    // [y, r]
    const A = [[12, 20], [24, 11], [34, 11], [58, 34], [90, 14]];
    const curve = (pts, m = 1) => { let d = ''; for (let i = 0; i < pts.length - 1; i++) { const [y0, r0] = pts[i], [y1, r1] = pts[i + 1], h = (y1 - y0) / 2; d += `C${m * r0} ${y0 + h} ${m * r1} ${y1 - h} ${m * r1} ${y1}`; } return d; };
    const pot = pts => { const [y0, r0] = pts[0], [yn, rn] = pts[pts.length - 1], up = pts.slice().reverse(); const back = (() => { let d = ''; for (let i = 0; i < up.length - 1; i++) { const [a, ra] = up[i], [b, rb] = up[i + 1], h = (a - b) / 2; d += `C${-ra} ${a - h} ${-rb} ${b + h} ${-rb} ${b}`; } return d; })();
      return `<g transform="translate(50 0)">${P(`M${r0} ${y0}${curve(pts)}A${rn} ${rn * .24} 0 0 1 ${-rn} ${yn}${back}Z`)}${E(0, y0, r0, r0 * .26, T)}${E(0, y0 + 1, r0 * .78, r0 * .16, K)}</g>`; };
    const flip = A.map(([y, r]) => [102 - y, r]).reverse(), inv = A.map(([y, r]) => [y, 44 - r]);
    const prof = g(90, 6, 2, L('M0 0V104', K, 1.3, 'stroke-dasharray="7 2.5 1 2.5"') + P(`M0 ${A[0][0]}H${A[0][1]}${curve(A)}H0Z`, U));
    const spin = L('M58 206A34 9 0 1 0 122 206m-9 4l9 -7l6 9', K, 3);
    add('lathe', '회전체 상상', { C: 3, I: 1 }, [2, 1, 0, 3], [1, .3, .4, .2],
      svg(430, 226, prof + spin + arrow(220, 110) + ask(290, 50, 120)),
      [pot(A), pot(flip), pot(inv), pot([[12, 20], [24, 17], [34, 21], [58, 34], [90, 14]])]);
  }

  /* 6 명도 — 회화 */
  {
    const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); const y = .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; const l = y > .008856 ? 116 * y ** (1 / 3) - 16 : 903.3 * y; const s = l / 100, q = s <= .08 ? s * 100 / 903.3 : ((s * 100 + 16) / 116) ** 3; const v = Math.round(255 * (q <= .0031308 ? 12.92 * q : 1.055 * q ** (1 / 2.4) - .055)); return `rgb(${v},${v},${v})`; };
    const col = ['#F7A8B8', '#FFE14A', '#2B35B8', '#E23B2E', '#0F5B3C'];
    const scene = c => R(0, 0, 100, 100, c[0]) + C(66, 34, 19, c[1]) + P('M0 58L30 26L64 72L100 46V100H0Z', c[2]) + P('M0 74Q30 56 58 76T100 72V100H0Z', c[3]) + P('M0 92Q40 74 100 94V100H0Z', c[4]) + R(.8, .8, 98.4, 98.4, 'none', `stroke="${K}" stroke-width="1.6"`);
    const v = col.map(lum), perm = a => a.map(i => v[i]);
    add('value', '명도 판단', { P: 3, V: 1 }, [1, 0, 2, 3], [1, .3, 0, .3],
      svg(430, 220, g(20, 10, 2, scene(col)) + arrow(242, 110) + ask(300, 50, 120)),
      [scene(v), scene(perm([0, 3, 2, 1, 4])), scene(perm([4, 2, 1, 0, 3])), scene(perm([3, 1, 0, 2, 4]))]);
  }

  /* 7 숨은 형태 — 시각 */
  {
    const B = [[[0, 0], [4, 0]], [[4, 0], [4, 4]], [[4, 4], [0, 4]], [[0, 4], [0, 0]]];
    const net = (l, u = 21, o = 8) => l.map(([a, b]) => L(`M${o + a[0] * u} ${o + a[1] * u}L${o + b[0] * u} ${o + b[1] * u}`, K, 2)).join('');
    const pl = (pts, u = 21, o = 8, f = U) => P('M' + pts.map(p => `${o + p[0] * u} ${o + p[1] * u}`).join('L') + 'Z', f);
    const ex = [...B, [[0, 2], [4, 2]], [[2, 0], [4, 2]], [[1, 0], [1, 4]], [[0, 1], [4, 1]], [[3, 0], [3, 2]], [[0, 1], [3, 4]], [[1, 4], [3, 2]]];
    const ok = [...B, [[1, 0], [4, 3]], [[0, 3], [4, 3]], [[1, 2], [3, 4]], [[0, 2], [4, 2]], [[0, 2], [2, 0]], [[2, 1], [2, 4]], [[2, 0], [4, 2]]];
    const n1 = [...B, [[1, 0], [4, 3]], [[3, 0], [3, 4]], [[1, 2], [3, 4]], [[0, 3], [4, 3]], [[2, 4], [4, 2]], [[1, 0], [1, 4]], [[0, 4], [4, 0]]];
    const n2 = [...B, [[1, 0], [4, 3]], [[0, 2], [2, 0]], [[1, 3], [3, 1]], [[0, 0], [4, 4]], [[2, 0], [2, 3]], [[1, 1], [4, 1]], [[0, 3], [4, 3]]];
    const n3 = [...B, [[2, 3], [4, 3]], [[0, 1], [3, 1]], [[0, 2], [2, 2]], [[2, 1], [2, 4]], [[2, 0], [4, 2]], [[1, 2], [3, 4]], [[1, 0], [1, 4]]];
    add('hidden', '숨은 형태', { V: 3, P: 1 }, [3, 2, 1, 0], [1, .3, 0, 0],
      svg(430, 220, g(70, 0, 1, pl([[1, 1], [3, 1], [1, 3]])) + arrow(200, 50) + g(262, 0, 1, pl([[1, 2], [3, 2], [1, 4]]) + net(ex)) + g(70, 118, 1, pl([[.5, 1.5], [2.5, 1.5], [3.5, 2.5], [1.5, 2.5]])) + arrow(200, 168) + ask(262, 118)),
      [ok, n1, n2, n3].map(l => net(l)));
  }

  /* 8 입체 회전 — 산업 */
  {
    const base = [[0, 0, 0], [0, 1, 0], [0, 2, 0], [1, 0, 0], [1, 0, 1], [1, 0, 2], [2, 0, 2], [3, 0, 2]];
    const o = [
      [[0, 0, 2], [0, 1, 2], [0, 2, 2], [1, 2, 0], [1, 2, 1], [1, 2, 2], [2, 2, 0], [3, 2, 0]],
      [[0, 0, 0], [0, 0, 1], [0, 0, 2], [1, 0, 0], [1, 1, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0]],
      [[0, 0, 2], [0, 1, 2], [0, 2, 2], [1, 0, 0], [1, 0, 1], [1, 0, 2], [2, 0, 0], [3, 0, 0]],
      [[0, 0, 3], [0, 1, 3], [0, 2, 2], [0, 2, 3], [1, 2, 2], [2, 2, 0], [2, 2, 1], [2, 2, 2]]];
    add('rotate', '입체 회전', { I: 3, C: 1 }, [2, 0, 1, 3], [1, 0, 0, 0],
      svg(430, 210, iso(base, 29, 98, 105) + L('M214.4 112.9A23 23 0 1 1 246.8 125.3', U, 3, 'style="stroke-linecap:butt"') + P('M234.5 129.5L245.3 117.9L250.2 132.1Z', U) + ask(300, 45, 120)),
      o.map(v => iso(v, 14, 50, 50)));
  }

  /* 9 전개도 — 공간 */
  {
    const F = { // 100×100이 아닌 1×1 면 그림
      a: P('M0 0H1V1H0Z', T) + P('M.5 .14L.84 .5H.64V.86H.36V.5H.16Z', U),
      b: P('M0 0H1V1H0Z', T) + P('M0 0L1 1H0Z', K),
      c: P('M0 0H1V1H0Z', T) + C(.5, .5, .27, Y),
      d: P('M0 0H1V1H0Z', U), e: P('M0 0H1V1H0Z', T) + R(.36, 0, .28, 1, K), f: P('M0 0H1V1H0Z', T) + C(.5, .5, .3, W) };
    const edge = `<path d="M0 0H1V1H0Z" fill="none" stroke="${K}" stroke-width=".028"/>`;
    const nets = { a: [1, 1], b: [2, 1], c: [1, 0], d: [0, 1], e: [1, 2], f: [3, 1] };
    const net = Object.entries(nets).map(([k, [x, y]]) => `<g transform="translate(${34 + x * 50} ${14 + y * 50 + (0)}) scale(50)">${F[k]}${edge}</g>`).join('');
    // 접기: n 바깥, u 오른쪽, v 아래
    const N = v => v.map(x => -x), fc = { a: { n: [0, 0, 1], u: [1, 0, 0], v: [0, -1, 0] } };
    const right = f => ({ n: f.u, u: N(f.n), v: f.v }), left = f => ({ n: N(f.u), u: f.n, v: f.v }), up = f => ({ n: N(f.v), u: f.u, v: f.n }), down = f => ({ n: f.v, u: f.u, v: N(f.n) });
    fc.b = right(fc.a); fc.f = right(fc.b); fc.d = left(fc.a); fc.c = up(fc.a); fc.e = down(fc.a);
    const S = 33, pr = ([x, y, z]) => [(x - z) * .866 * S, (-(y) + (x + z) * .5) * S];
    const draw = m => Object.keys(m).map(k => { const f = m[k]; if (f.n[0] + f.n[1] + f.n[2] <= 0) return ''; const o = f.n.map((c, i) => (c - f.u[i] - f.v[i]) / 2), [a, b] = pr(f.u), [c, d] = pr(f.v), [e, h] = pr(o); return `<g transform="matrix(${[a, b, c, d, 50 + e, 50 + h].map(v => v.toFixed(3))})">${F[k]}${edge}</g>`; }).join('');
    const rot = M => Object.fromEntries(Object.entries(fc).map(([k, f]) => [k, Object.fromEntries(['n', 'u', 'v'].map(q => [q, M.map(r => r[0] * f[q][0] + r[1] * f[q][1] + r[2] * f[q][2])]))]));
    const M1 = [[0, 0, 1], [1, 0, 0], [0, 1, 0]];      // 정방향 120° 회전
    const base = rot(M1), id3 = rot([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
    const sw = (m, p, q) => ({ ...m, [p]: m[q], [q]: m[p] });
    const turn = (m, k) => ({ ...m, [k]: { n: m[k].n, u: m[k].v, v: N(m[k].u) } });
    add('net', '전개도 접기', { S: 3, I: 1 }, [1, 2, 3, 0], [1, .4, .2, 0],
      svg(430, 180, net + arrow(268, 90) + ask(310, 34, 110)),
      [draw(base), draw(turn(id3, 'a')), draw(sw(base, 'b', 'c')), draw(sw(id3, 'c', 'e'))]);
  }

  /* 10 반복 패턴 — 패션 */
  {
    const n = 7, u = 30, q = (r, x, y) => { const c = [[0, 0, 0, 1], [1, 0, 0, 1], [1, 1, 0, 1], [0, 1, 0, 1]][r]; const [a, b] = c; const X = x + a, Yy = y + b, x1 = x + 1 - a, y1 = y + 1 - b; const sw = (a ^ b) ? 0 : 1; return `M${X} ${Yy}L${x1} ${Yy}A1 1 0 0 ${sw} ${X} ${y1}Z`; };
    const cell = (i, j, r, c) => R(i, j, 1.01, 1.01, c ? T : W) + P(q(r, i, j), c ? K : U);
    const rule = (i, j) => [(i + 2 * j) % 4, (i + j) % 2];
    const patch = f => g(5, 5, 45, [0, 1].flatMap(j => [0, 1].map(i => { const [r, c] = f(i + 3, j + 2, i, j); return cell(i, j, r, c); })).join('')) + R(5, 5, 90, 90, 'none', `stroke="${K}" stroke-width="1.6"`);
    let big = ''; for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) if (!((i === 3 || i === 4) && (j === 2 || j === 3))) big += cell(i, j, ...rule(i, j));
    add('repeat', '패턴 연결', { F: 3, V: 1 }, [3, 0, 2, 1], [1, .4, .2, .2],
      svg(430, 224, g(53, 4, 36, big) + ask(161, 76, 72)),
      [patch(rule), patch((i, j) => [rule(i, j)[0], 1 - rule(i, j)[1]]), patch((i, j) => [(rule(i, j)[0] + 1) % 4, rule(i, j)[1]]), patch((i, j, a) => rule(i + (a ? -1 : 1), j))]);
  }

  /* 11 접고 뚫기 — 공예 */
  {
    const tri = (x, y, sx, sy, f = W) => P(`M${x} ${y}l${15 * sx} 0l0 ${15 * sy}Z`, f, `stroke="${K}" stroke-width="1.4"`), ho = (x, y, f = W) => C(x, y, 5, f, `stroke="${K}" stroke-width="1.4"`);
    const paper = R(1, 1, 98, 98, T, `stroke="${K}" stroke-width="1.6"`), ghost = (d) => L(d, K, 1.2, 'stroke-dasharray="4 4"');
    // 오른쪽 위 1/4에 구멍: 삼각(62,14) 원(88,40)
    const h = (mx, my) => { const X = x => mx ? 100 - x : x, Yy = y => my ? 100 - y : y; return tri(X(60), Yy(14), mx ? -1 : 1, my ? -1 : 1) + ho(X(86), Yy(40)); };
    const tr = (dx, dy) => tri(60 - dx, 14 + dy, 1, 1) + ho(86 - dx, 40 + dy);
    const s1 = paper + ghost('M50 2V98') + L('M24 50Q48 26 74 48m-13 1l13 -1l-2 -13', U, 3);
    const s2 = ghost('M50 1H1V99H50') + R(50, 1, 49, 98, T, `stroke="${K}" stroke-width="1.6"`) + ghost('M50 50H98') + L('M75 78Q92 52 77 26m-6 11l6 -11l11 7', U, 3);
    const s3 = ghost('M50 1H1V99H99V50') + R(50, 1, 49, 49, T, `stroke="${K}" stroke-width="1.6"`) + tri(60, 14, 1, 1, K) + ho(86, 40, K);
    add('punch', '접고 뚫기', { C: 3, F: 1 }, [2, 3, 0, 1], [1, .4, .2, 0],
      svg(470, 110, g(0, 5, 1, s1) + g(118, 5, 1, s2) + g(236, 5, 1, s3) + arrow(345, 55) + ask(384, 13, 84)),
      [paper + h(0, 0) + h(1, 0) + h(0, 1) + h(1, 1), paper + tr(0, 0) + tr(50, 0) + tr(0, 50) + tr(50, 50), paper + h(0, 0) + h(1, 0) + tr(0, 50) + `<g transform="translate(100 0) scale(-1 1)">${tr(0, 50)}</g>`, paper + h(0, 0) + h(1, 1)]);
  }

  /* 12 빛과 그림자 — 회화 */
  {
    const ball = (lx, ly, sx, r = 26) => { const id = 'h5g' + (++uid); return `<defs><radialGradient id="${id}" cx="${50 + lx * 24}%" cy="${50 + ly * 26}%" r="78%"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${T}"/><stop offset=".72" stop-color="${U}"/><stop offset="1" stop-color="#0B0B55"/></radialGradient></defs>` + P('M0 62H100V100H0Z', S0) + E(50 + sx * 25, 77, 33, 7, '#8F877F') + C(50, 52, r, `url(#${id})`) + R(.8, .8, 98.4, 98.4, 'none', `stroke="${K}" stroke-width="1.6"`); };
    const lamp = `<g transform="translate(338 46)">${C(0, 0, 17, Y)}${[0, 45, 90, 135, 180, 225, 270, 315].map(a => L('M25 0H34', Y, 5, `transform="rotate(${a})"`)).join('')}</g>`;
    const rays = L('M300 66L262 86m12 1l-12 -1l5 -11', K, 3);
    const obj = P('M60 160H370V206H60Z', S0) + C(208, 128, 52, W, `stroke="${K}" stroke-width="2.4"`);
    add('light', '빛과 그림자', { P: 3, S: 1 }, [0, 3, 1, 2], [1, .4, .4, 0],
      svg(430, 210, obj + lamp + rays),
      [ball(1, -1, -1), ball(1, -1, 1), ball(-1, -1, -1), ball(-1, -1, 1)]);
  }

  /* 끌리는 그림 2문항: 이미지 이름 = 접두어 + 전공 */
  const KEYS = ['V', 'I', 'S', 'F', 'C', 'P'];
  items.push({ id: 'like1', pref: 'a', keys: ['F', 'V', 'C', 'P', 'I', 'S'] });
  items.push({ id: 'like2', pref: 't', keys: ['S', 'P', 'I', 'V', 'F', 'C'] });
  const ASK = {
    xor: '두 도형이 겹친 부분은 색이 반전됩니다. 빈칸의 그림은?',
    views: '위, 앞, 옆에서 본 모습입니다. 어떤 입체일까요?',
    view: '눈이 있는 자리에서 보면 어떻게 보일까요?',
    fold: '반으로 접은 천을 점선대로 잘랐습니다. 펼치면?',
    lathe: '점선을 축으로 한 바퀴 돌리면 어떤 모양일까요?',
    value: '이 그림을 흑백으로 바꾸면?',
    hidden: '왼쪽 도형이 크기와 방향 그대로 숨어 있는 그림은?',
    rotate: '방향만 돌린 똑같은 입체는?',
    net: '전개도를 접으면 어떤 상자가 될까요?',
    repeat: '빈칸에 이어질 무늬는?',
    punch: '두 번 접어 구멍을 뚫었습니다. 다시 펼치면?',
    light: '빛이 이 방향에서 비칠 때 알맞은 명암은?',
    like1: '가장 마음이 가는 작업은?',
    like2: '가장 써 보고 싶은 도구는?',
  };
