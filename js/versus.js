'use strict';
Versus.setup({
  game: 'ThunderChain', title: '모기 잡기 대전', desc: '60초 동안 모기를 더 많이 잡으면 이깁니다. 100마리를 잡을 때마다 상대 방 창문이 열립니다.',
  rule: 'score', time: 60, unit: '마리', aiScore: [350, 700, 1100], attackEvery: 100, attackText: '누가 창문을 열었습니다',
  theme: { accent: '#ffdc5e', accentInk: '#1a1f4a', bg: '#fff', ink: '#1a1f4a', line: '#1a1f4a', font: 'Title,system-ui,sans-serif' },
  getScore: () => Versus.count,
  onPrepare: (m) => {
    initAudio();
    endOne();
    setAuto(false);
    G.slot = -1;
    G.reel = 0;
    PRO = newProfile();
    startRun('timed', m.seed % 10);
    layout();
  },
  onStart: () => {},
  onAttack: (n) => { swarm(Math.min(60, 18 * n), 8, 15); Versus.splat('🦟', 4); shake(.8); },
  onEnd: () => {},
  onExit: goTitle
});
Versus.button('big', '⚔️ 모기 잡기 대전', $('startBtn'));
Versus.rotateTitle($('title'));
Versus.rotateButton('mid', $('setFull'));
