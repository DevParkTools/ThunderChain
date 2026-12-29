'use strict';
const Versus = (() => {
  const V = { on: false, held: false, match: null, mp: null, count: 0 };
  const shield = document.createElement('div');
  const layer = document.createElement('div');
  shield.id = 'vsShield';
  layer.id = 'vsLayer';
  const exit = document.createElement('button');
  let exitT = 0;
  exit.id = 'vsExit';
  exit.type = 'button';
  exit.textContent = '✕';
  exit.setAttribute('aria-label', '대전 나가기');
  const disarm = () => {
    clearTimeout(exitT);
    exit.classList.remove('ask');
    exit.textContent = '✕';
  };
  exit.addEventListener('click', () => {
    if (exit.classList.contains('ask')) {
      disarm();
      if (V.match) V.match.quit();
      return;
    }
    exit.classList.add('ask');
    exit.textContent = '나가기';
    exitT = setTimeout(disarm, 2200);
  });
  document.body.append(shield, layer, exit);
  const block = (e) => { if (V.held) e.stopImmediatePropagation(); };
  for (const type of ['keydown', 'keyup']) window.addEventListener(type, block, true);
  V.hold = (v) => {
    V.held = v;
    shield.classList.toggle('on', v);
  };
  V.rand = () => (V.match ? V.match.rand() : Math.random());
  V.splat = (html, n, cls) => {
    for (let i = 0; i < n; i++) {
      const e = document.createElement('span');
      e.className = 'vsSplat ' + (cls || '');
      e.innerHTML = html;
      e.style.left = 6 + Math.random() * 88 + '%';
      e.style.top = 20 + Math.random() * 58 + '%';
      e.style.setProperty('--r', (Math.random() * 70 - 35) + 'deg');
      e.style.animationDelay = Math.random() * 0.5 + 's';
      e.addEventListener('animationend', () => e.remove());
      layer.append(e);
    }
  };
  V.setup = (o) => {
    const { onPrepare, onStart, onEnd, onExit } = o;
    V.mp = DPMulti.setup(Object.assign({}, o, {
      onPrepare: (m) => {
        V.on = true;
        V.match = m;
        V.count = 0;
        layer.textContent = '';
        document.body.classList.add('versus');
        V.hold(true);
        onPrepare(m);
      },
      onStart: (m) => {
        V.hold(false);
        onStart(m);
      },
      onEnd: (r, m) => {
        V.hold(true);
        onEnd(r, m);
      },
      onExit: (m) => {
        V.on = false;
        V.match = null;
        layer.textContent = '';
        document.body.classList.remove('versus');
        disarm();
        V.hold(false);
        onExit(m);
      }
    }));
  };
  V.button = (cls, text, after) => {
    const b = document.createElement('button');
    b.id = 'vsBtn';
    b.type = 'button';
    b.className = cls;
    b.textContent = text;
    b.addEventListener('click', () => V.mp.open());
    after.after(b);
    return b;
  };
  let inner = null;
  V.rotateButton = (cls, after, text) => {
    if (!DPRotate.can || !after) return null;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = text || '화면 회전';
    b.addEventListener('click', DPRotate.toggle);
    after.after(b);
    inner = b;
    return b;
  };
  V.rotateTitle = (root) => DPRotate.button({
    css: 'left:8px;top:8px', z: 20,
    when: () => !V.on && !V.mp.busy && !(inner && inner.getClientRects().length) && root.getClientRects().length > 0 && getComputedStyle(root).visibility !== 'hidden'
  });
  return V;
})();
