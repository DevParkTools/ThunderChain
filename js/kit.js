const KeyBind = { id: '', done: null };
addEventListener('keydown', (e) => {
  if (!KeyBind.id) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const f = KeyBind.done, id = KeyBind.id;
  KeyBind.id = '';
  if (e.code !== 'Escape') f(id, e.code);
  DPSettings.refresh();
}, true);
const IS_TOUCH = matchMedia('(pointer:coarse)').matches;
document.documentElement.classList.toggle('touch', IS_TOUCH);
const fxTier = () => {
  const q = DPQuality.ratio / Math.min(window.devicePixelRatio || 1, 2);
  return q > 0.8 ? 0 : q > 0.55 ? 1 : 2;
};
const setRow = (tab, type, label, obj, key, more) => Object.assign({
  tab, type, label, get: () => obj()[key], set: (v) => { obj()[key] = v; }
}, more);
const setFlag = (tab, label, obj, key, more) => setRow(tab, 'toggle', label, obj, key, Object.assign({
  get: () => !!obj()[key], set: (v) => { obj()[key] = typeof obj()[key] === 'number' ? +v : v; }
}, more));
const setKey = (label, id, keys, name, done) => ({
  tab: 'control', type: 'button', label: 'PC 키 · ' + label, when: () => !IS_TOUCH,
  text: () => (KeyBind.id === id ? '키를 누르세요' : name(keys()[id])),
  run: () => {
    KeyBind.id = id;
    KeyBind.done = (a, code) => {
      const k = keys();
      for (const o in k) if (o !== a && k[o] === code) k[o] = k[a];
      k[a] = code;
      done();
    };
  }
});
