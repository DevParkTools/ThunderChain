const applyOpts = () => {
  store.set('opts', opts);
  if (sfxG) { sfxG.gain.value = opts.sfx; bgmG.gain.value = opts.bgm; }
  const s = $('ctrl').style;
  s.setProperty('--bs', opts.size);
  s.setProperty('--bo', opts.alpha);
  $('ctrl').classList.toggle('lefty', opts.lefty);
  bloomCleared = false;
};
const mosqOpt = () => opts;
const inRun = () => setFrom === 'play';
DPQuality.onChange(applySize);
DPSettings.setup({
  theme: { bg: '#1c2350', text: '#ffffff', accent: '#ffdc5e', accentText: '#1a1f4a', line: '#0d1130', off: '#59609c' },
  onChange: applyOpts,
  onClose: () => { if (setFrom === 'play' && G.mode === 'pause') G.mode = 'play'; },
  rows: [
    setRow('sound', 'range', '배경음', mosqOpt, 'bgm'),
    setRow('sound', 'range', '효과음', mosqOpt, 'sfx', { done: () => { initAudio(); sfxChime(0); } }),
    setFlag('screen', '특수 효과', () => GFX, 'on', { hint: '꺼지면 화면이 단순해지고 배터리를 아낍니다' }),
    setFlag('screen', '화면 흔들림', mosqOpt, 'shake'),
    setFlag('screen', '데미지 숫자', mosqOpt, 'num'),
    setFlag('screen', '빛 번짐', mosqOpt, 'bloom'),
    setFlag('screen', '번쩍임', mosqOpt, 'flash', { hint: '눈이 부시면 끄세요' }),
    setRow('control', 'range', '조이스틱 속도', mosqOpt, 'sens', { min: .6, max: 1.6, step: .1 }),
    setRow('control', 'range', '버튼 크기', mosqOpt, 'size', { min: .8, max: 1.4, step: .1 }),
    setRow('control', 'range', '버튼 진하기', mosqOpt, 'alpha', { min: .3, max: 1, step: .1 }),
    setFlag('control', '왼손 모드', mosqOpt, 'lefty', { hint: '조이스틱과 버튼 자리를 바꿉니다' }),
    setFlag('control', '진동', mosqOpt, 'vibe', { when: () => !!navigator.vibrate }),
    { tab: 'game', type: 'button', label: '처음부터 다시', text: '다시', danger: true, close: true, when: () => inRun() && !!G.checkpoint && !G.auto && !Versus.on, run: restartRun },
    { tab: 'game', type: 'button', label: '게임에서 나가기', text: '나가기', close: true, when: () => inRun() && !Versus.on, run: leaveRun },
    { tab: 'game', type: 'button', label: '세이브 코드', hint: '다른 기기로 기록을 옮깁니다', text: '열기', close: true, run: () => exportSave() },
    { tab: 'game', type: 'button', label: '릴스 촬영', text: '촬영', close: true, when: () => !Versus.on, run: () => fromSettings(reels) },
    { tab: 'game', type: 'button', label: '게시물 이미지 8장', text: '만들기', close: true, when: () => !Versus.on, run: () => fromSettings(makeShots) }
  ]
});
applyOpts();
applySize();
