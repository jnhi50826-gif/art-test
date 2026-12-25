  /* ───────── 애니메이션 문항 10 + 선택 2 ─────────
     H 캐릭터, T 칸 배치, E 연출, G 색감, A 움직임. 보기 그림은 draw-a.js, v = 보기 그림의 가로세로 */
  const AKEYS = ['H', 'T', 'E', 'G', 'A'], aitems = [];
  {
    const add = (id, name, w, order, c, o, v = [200, 200]) => aitems.push({ id, name, w, order, c, o, v });
    add('villain', '성격과 모양', { H: 3 }, [1, 2, 0, 3], [1, 0, .3, 0], VILLAIN, [200, 240]);
    add('reveal', '칸의 크기', { T: 3, E: 1 }, [2, 0, 3, 1], [1, 0, .3, 0], REVEAL, [150, 205]);
    add('lonely', '화면 크기', { E: 3, T: 1 }, [3, 1, 2, 0], [1, .2, .2, 0], LONELY);
    add('dusk', '빛과 색', { G: 3, E: 1 }, [1, 3, 2, 0], [1, .4, 0, 0], DUSK);
    add('ball', '무게와 속도', { A: 3 }, [0, 2, 1, 3], [1, .3, 0, .2], BALL);
    add('archer', '실루엣', { H: 3, A: 1 }, [2, 3, 1, 0], [1, .2, 0, .2], ARCHER);
    add('chase', '칸의 모양', { T: 3, A: 1 }, [1, 0, 2, 3], [1, 0, .2, .2], CHASE, [150, 205]);
    add('tower', '보는 높이', { E: 3, T: 1 }, [2, 1, 0, 3], [1, 0, .2, 0], TOWER);
    add('stand', '색 대비', { G: 3, H: 1 }, [3, 2, 1, 0], [1, 0, .3, 0], STAND);
    add('jump', '힘과 탄력', { A: 3, H: 1 }, [2, 0, 3, 1], [1, .2, 0, .2], JUMP);
    aitems.push({ id: 'like3', pref: 'a', keys: ['T', 'A', 'G', 'H', 'E'] }, { id: 'like4', pref: 't', keys: ['H', 'E', 'A', 'T', 'G'] });
  }
  Object.assign(ASK, {
    villain: '빠르고 교활한 악당에 가장 어울리는 모습은?',
    reveal: '괴물을 만난 순간이 가장 크게 다가오는 페이지는?',
    lonely: '주인공이 가장 외로워 보이는 화면은?',
    dusk: '노을 속 주인공을 가장 자연스럽게 칠한 것은?',
    ball: '무거운 쇠공이 떨어지는 움직임은?',
    archer: '무엇을 하는지 그림자로 가장 잘 보이는 것은?',
    chase: '쫓기는 장면이 가장 급박해 보이는 페이지는?',
    tower: '탑이 가장 높아 보이는 화면은?',
    stand: '주인공이 가장 눈에 띄는 색은?',
    jump: '가장 힘차게 뛰어오르는 움직임은?',
    like3: '가장 마음이 가는 작업은?',
    like4: '가장 써 보고 싶은 도구는?',
  });
  /* 두 테스트. 저장되는 답안은 디자인이 [[위치, 시간] × 12], 애니메이션은 끝에 'a'가 하나 더 붙는다 */
  const SET = { d: { n: '디자인', keys: KEYS, items }, a: { n: '애니메이션', keys: AKEYS, items: aitems } };
  /* 능력 점수로 어울리는 분야를 고른다 */
  const FIELD = [['웹툰', { T: 3, E: 1, H: 1 }], ['게임', { G: 2, H: 2, E: 1 }], ['애니메이션', { A: 3, E: 1, H: 1 }]];
  const fieldOf = res => FIELD.map(([n, w]) => [n, res.list.reduce((s, o) => s + (w[o.k] || 0) * o.score, 0)]).sort((a, b) => b[1] - a[1])[0][0];
