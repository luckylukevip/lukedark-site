const game = (() => {
  const INK = '#07100a', LUKE_X = 76, LUKE_H = 118, UNIT = LUKE_H / 580, BOARD = 11, SHARP = 3, GOAL = 5, ROW = 3, CROUCH = .9, TALL = 106, LOW = 70, DIP = 32;
  const GRAVITY = 1950, JUMP = 640, STEP = 1 / 120;
  const SKIES = [['#020704', '#115221'], ['#03060f', '#0d5552'], ['#0a0312', '#4b2172'], ['#0b0702', '#7a5410']];
  const ART = {
    cone: [30, 36, '<path d="M15 3h6l8 26H7z" fill="#ff7a1a"/><path d="m11 16-2 7h18l-2-7z" fill="#fff"/><path d="M3 29h30v5H3z" fill="#ff7a1a"/>', '0 0 36 37'],
    hydrant: [32, 44, '<path d="M8 16h18v22H8z" fill="#f0341f"/><path d="M6 16c0-16 22-16 22 0z" fill="#d4240f"/><path d="M14 2h6v4h-6zM3 21h5v8H3zM26 21h5v8h-5zM4 38h26v5H4z" fill="#f0341f"/><circle cx="17" cy="26" r="5" fill="#ffcf33"/>', '0 0 34 45'],
    bin: [36, 48, '<path d="M5 13h28l-3 34H8z" fill="#7480a3"/><path d="M13 20l1 20M19 20v20M25 20l-1 20"/><path d="M3 7h32v6H3z" fill="#aeb7d2"/><path d="M14 3h10v4H14z" fill="#aeb7d2"/>', '0 0 38 49'],
    pair: [56, 36, '<g id="a"><path d="M15 3h6l8 26H7z" fill="#ff7a1a"/><path d="m11 16-2 7h18l-2-7z" fill="#fff"/><path d="M3 29h30v5H3z" fill="#ff7a1a"/></g><g transform="translate(28)"><path d="M15 3h6l8 26H7z" fill="#ffcf33"/><path d="m11 16-2 7h18l-2-7z" fill="#fff"/><path d="M3 29h30v5H3z" fill="#ffcf33"/></g>', '0 0 64 37'],
    ufo: [62, 42, '<path d="M17 24C17-4 51-4 51 24z" fill="#bff7ff"/><path d="M34 6c7 0 9 5 9 9 0 6-5 10-9 10s-9-4-9-10c0-4 2-9 9-9z" fill="#8be02f"/><path d="M29 14l3 3M39 14l-3 3"/><path d="M3 30c0-12 62-12 62 0S3 43 3 30z" fill="#8450f5"/><path d="M15 31h.1M28 34h.1M41 34h.1M54 31h.1" stroke="#ffcf33" stroke-width="5"/>', '0 0 68 44']
  };
  const box = document.getElementById('game-box'), canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
  const scoreText = box.querySelector('.score'), intro = box.querySelector('.ready'), end = box.querySelector('.end'), again = end.querySelector('button'), prize = box.querySelector('.prize');
  const stars = Array.from({ length: 34 }, () => [Math.random(), Math.random() * .6, Math.random() * 1.1 + .6]);
  const s = { mode: 'ready' };
  const sprites = {};
  let ready = null, wide = 390, high = 844, floor = 620, zoom = 1, scale = 1, frameId = 0, last = 0, spare = 0, openedAt = 0, endTimer = 0, prizeTimer = 0;

  async function open() {
    if (box.open) return;
    box.showModal();
    openedAt = performance.now();
    reset();
    resize();
    ready ??= load();
    await ready;
    cancelAnimationFrame(frameId);
    last = performance.now();
    frameId = requestAnimationFrame(frame);
  }

  function reset() {
    clearTimeout(endTimer);
    clearTimeout(prizeTimer);
    Object.assign(s, { mode: 'ready', y: 0, vy: 0, wish: 0, duck: 0, held: false, small: 0, row: 0, level: 0, speed: 0, time: 0, far: 0, crowns: 0, score: 0, gap: 420, lastKind: '', things: [], coins: [], crown: null, board: 0, shake: 0 });
    intro.hidden = false;
    end.hidden = prize.hidden = true;
    scoreText.textContent = '0';
  }

  function resize() {
    const ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    scale = Math.min(innerWidth / 390, innerHeight / 500);
    zoom = scale * ratio;
    wide = innerWidth / scale;
    high = innerHeight / scale;
    floor = high - Math.max(84, high * .17);
  }

  async function load() {
    const luke = document.querySelector('#luke svg').cloneNode(true);
    luke.querySelectorAll('.lids, .smile, .notes, .reach').forEach(e => e.remove());
    const crown = luke.querySelector('.crown');
    crown.remove();
    const crouch = luke.cloneNode(true);
    bend(luke, { legB: '12 134 376', shinB: '-12 134 434', legF: '-16 173 376', shinF: '16 173 434', armB: '48 106 280', armF: '-42 200 280' });
    bend(crouch, { legB: '34 134 376', shinB: '-34 134 434', legF: '-34 173 376', shinF: '34 173 434', armB: '62 106 280', armF: '-58 200 280' });
    for (const part of [...crouch.children]) {
      const wrap = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      wrap.setAttribute('transform', part.id.startsWith('leg') ? 'matrix(1 0 0 .3 0 360.5)' : part.matches('.head') ? `translate(6 ${DIP / UNIT})` : 'matrix(1 0 0 .75 0 195.5)');
      part.replaceWith(wrap);
      wrap.append(part);
    }
    const style = 'stroke="#07100a" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" fill="none"';
    sprites.far = city(.5, 420, '#0a2b14', '#1d6b31', 5);
    sprites.near = city(1, 300, '#030805', '#2aa845', 9);
    await Promise.all([
      raster('luke', 300 * UNIT, LUKE_H, '0 -60 300 580', `<g ${style}>${luke.innerHTML}</g>`, '#7dff3a'),
      raster('crouch', 300 * UNIT, LUKE_H, '0 -60 300 580', `<g ${style}>${crouch.innerHTML}</g>`, '#7dff3a'),
      raster('crown', 154 * UNIT, 120 * UNIT, '76 -60 154 120', `<g ${style}>${crown.innerHTML}</g>`, '#fff6b0'),
      ...Object.entries(ART).map(([name, [w, h, art, view]]) => raster(name, w, h, view, `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">${art}</g>`, '#fff'))
    ]);
  }

  function bend(figure, pose) {
    for (const id in pose) figure.querySelector('#' + id).setAttribute('transform', `rotate(${pose[id]})`);
  }

  function city(size, height, fill, edge, windows) {
    const tile = document.createElement('canvas'), c = tile.getContext('2d');
    tile.width = 1600;
    tile.height = height * 2;
    c.scale(2, 2);
    for (let x = 0; x < 790;) {
      const w = Math.min(800 - x, 62 + Math.random() * 54 * (1 + size)), h = height * (.35 + Math.random() * .6);
      c.fillStyle = fill;
      c.strokeStyle = edge;
      c.lineWidth = 2;
      c.fillRect(x + 3, height - h, w - 6, h);
      c.strokeRect(x + 3, height - h, w - 6, h + 9);
      for (let wy = height - h + 16; wy < height - 20; wy += 26) for (let wx = x + 13; wx < x + w - 18; wx += 20) {
        if (Math.random() * 20 > windows) continue;
        c.globalAlpha = size * .6;
        c.fillStyle = Math.random() < .5 ? '#ffcf33' : '#7dff3a';
        c.fillRect(wx, wy, 8, 11);
        c.globalAlpha = 1;
      }
      x += w;
    }
    return { image: tile, w: 800, h: height };
  }

  function raster(name, w, h, view, art, edge) {
    return new Promise((done, fail) => {
      const image = new Image(w * SHARP, h * SHARP);
      image.onload = () => {
        const [flat, full] = [0, 0].map(() => Object.assign(document.createElement('canvas'), { width: (w + 8) * SHARP, height: (h + 8) * SHARP }));
        const f = flat.getContext('2d'), c = full.getContext('2d'), pad = 4 * SHARP;
        f.drawImage(image, pad, pad, w * SHARP, h * SHARP);
        f.globalCompositeOperation = 'source-in';
        f.fillStyle = edge;
        f.fillRect(0, 0, flat.width, flat.height);
        for (let a = 0; a < 12; a++) c.drawImage(flat, Math.cos(a * Math.PI / 6) * 1.6 * SHARP, Math.sin(a * Math.PI / 6) * 1.6 * SHARP);
        c.drawImage(image, pad, pad, w * SHARP, h * SHARP);
        sprites[name] = { image: full, w, h };
        done();
      };
      image.onerror = fail;
      image.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * SHARP}" height="${h * SHARP}" viewBox="${view}">${art}</svg>`);
    });
  }

  function frame(now) {
    if (!box.open) return;
    spare += Math.min(.05, Math.max(0, (now - last) / 1000));
    last = now;
    for (; spare >= STEP; spare -= STEP) tick(STEP);
    paint();
    frameId = requestAnimationFrame(frame);
  }

  function tick(dt) {
    s.time += dt;
    if (s.mode === 'over') fall(dt);
    if (s.mode !== 'run') return;
    s.speed = Math.min(620, 240 + s.score * .45) * Math.min(1.5, Math.max(1, wide / 390));
    const move = s.speed * dt;
    s.far += move;
    ride(dt);
    spawn(move);
    for (const thing of [...s.things, ...s.coins]) thing.x -= move;
    s.things = s.things.filter(t => t.x > -80);
    s.coins = s.coins.filter(c => c.x > -40 && !(touches(c, 6) && ++s.crowns));
    if (Math.floor(s.crowns / GOAL) > s.small) award();
    const score = Math.floor(s.far / 25) + s.crowns * 10;
    if (score !== s.score) scoreText.textContent = s.score = score;
    if (s.things.some(t => touches(t, -5))) crash();
  }

  function ride(dt) {
    s.wish -= dt;
    if (s.y === 0 && s.wish > 0) { s.vy = JUMP; s.wish = s.duck = 0; s.held = false; }
    if (s.y === 0 && !s.held) s.duck = Math.max(0, s.duck - dt);
    s.vy -= GRAVITY * dt;
    s.y = Math.max(0, s.y + s.vy * dt);
    if (s.y === 0) s.vy = 0;
  }

  function spawn(move) {
    s.gap -= move;
    if (s.gap > 0) return;
    const kinds = ['cone', 'hydrant', 'bin'];
    if (s.score > 120) kinds.push('pair');
    if (s.score > 60 && s.lastKind !== 'ufo') kinds.push('ufo', 'ufo');
    const kind = kinds[Math.floor(Math.random() * kinds.length)], { w, h } = sprites[kind], x = wide + 50, flying = kind === 'ufo';
    s.things.push({ kind, x, y: flying ? 88 : 0, w, h });
    if (Math.random() < .65) s.coins.push({ x, y: flying ? 30 : 108, w: 30, h: 24 });
    s.lastKind = kind;
    s.gap = s.speed * (1.1 + Math.random() * .9);
  }

  function touches(t, slack) {
    return Math.abs(t.x - LUKE_X) < t.w / 2 + 15 + slack && t.y - slack < s.y + (crouching() ? LOW : TALL) && t.y + t.h + slack > s.y;
  }

  function crouching() {
    return s.duck > 0 && s.y === 0;
  }

  function award() {
    const won = ++s.small % ROW || ROW;
    if (won === ROW) s.level++;
    const main = s.level === 1 ? 'Główna korona jest Twoja!' : `Masz już ${s.level} ${many(s.level, 'główne korony', 'głównych koron')}!`;
    prize.querySelector('b').textContent = won === ROW ? main : won === 1 ? 'Masz koronę!' : `Masz już ${won} korony!`;
    s.row = won;
    prize.hidden = true;
    void prize.offsetWidth;
    prize.hidden = false;
    clearTimeout(prizeTimer);
    prizeTimer = setTimeout(() => { prize.hidden = true; if (s.row === ROW) s.row = 0; }, 1700);
  }

  function many(n, few, lots) {
    return n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? few : lots;
  }

  function crash() {
    s.mode = 'over';
    s.shake = .3;
    s.duck = 0;
    clearTimeout(prizeTimer);
    prize.hidden = true;
    if (s.level) s.crown = { x: LUKE_X, y: s.y + LUKE_H, vx: 70, vy: 430, turn: 0 };
    const best = record(), fresh = s.score > best;
    if (fresh) try { localStorage.setItem('luke-rekord', s.score); } catch {}
    end.querySelector('.result').textContent = `Wynik: ${s.score}`;
    end.querySelector('.earned').textContent = `Małe korony: ${s.crowns}, główne: ${s.level}`;
    end.querySelector('.best').textContent = fresh ? 'Nowy rekord!' : `Twój rekord: ${best}`;
    endTimer = setTimeout(() => { end.hidden = false; again.focus({ preventScroll: true }); }, 750);
  }

  function record() {
    try { return Number(localStorage.getItem('luke-rekord')) || 0; } catch { return 0; }
  }

  function fall(dt) {
    s.shake = Math.max(0, s.shake - dt);
    s.board += 190 * dt;
    s.vy -= GRAVITY * dt;
    s.y = Math.max(0, s.y + s.vy * dt);
    const c = s.crown;
    if (!c) return;
    c.vy -= 1100 * dt;
    c.y += c.vy * dt;
    c.x += c.vx * dt;
    c.turn += c.vx * dt * .09;
    if (c.y < 12) { c.y = 12; c.vy *= -.45; c.vx *= .6; }
  }

  function paint() {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, jolt = calm ? 0 : s.shake * 26;
    ctx.setTransform(zoom, 0, 0, zoom, (Math.random() - .5) * jolt * zoom, (Math.random() - .5) * jolt * zoom);
    sky();
    strip(sprites.far, .12);
    strip(sprites.near, .35);
    road();
    for (const c of s.coins) put('crown', c.x, floor - c.y - c.h / 2 + Math.sin(s.time * 5 + c.x / 60) * 3, 0);
    for (const t of s.things) put(t.kind, t.x, floor - t.y - t.h / 2 + (t.y ? Math.sin(s.time * 6) * 3 : 0), 0);
    skater();
    tally();
  }

  function sky() {
    const phase = s.score / 200, part = Math.min(1, Math.max(0, (phase % 1 - .8) * 5)), fill = ctx.createLinearGradient(0, 0, 0, floor);
    const now = SKIES[Math.floor(phase) % SKIES.length], next = SKIES[(Math.floor(phase) + 1) % SKIES.length];
    [0, 1].forEach(i => fill.addColorStop(i, mix(now[i], next[i], part)));
    ctx.fillStyle = fill;
    ctx.fillRect(-20, -20, wide + 40, high + 40);
    ctx.fillStyle = '#fff';
    for (const [x, y, r] of stars) { ctx.beginPath(); ctx.arc(x * wide, y * floor, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffe14a';
    ctx.beginPath();
    ctx.arc(wide * .8, floor * .5, 30, 0, 7);
    ctx.fill();
  }

  function mix(a, b, part) {
    const at = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
    return `rgb(${[1, 3, 5].map(i => Math.round(at(a, i) + (at(b, i) - at(a, i)) * part))})`;
  }

  function strip({ image, w, h }, pace) {
    for (let x = -(s.far * pace % w); x < wide + 20; x += w) ctx.drawImage(image, x, floor - h, w, h);
  }

  function road() {
    ctx.fillStyle = '#071e0c';
    ctx.fillRect(-20, floor, wide + 40, high - floor + 20);
    [['#39ff1444', 11], ['#39ff14', 5], ['#f4fff0', 1.6]].forEach(([colour, size]) => { ctx.fillStyle = colour; ctx.fillRect(-20, floor + 3 - size / 2, wide + 40, size); });
    ctx.fillStyle = '#1f8a3a';
    for (let x = -(s.far % 90); x < wide; x += 90) ctx.fillRect(x, floor + 32, 42, 6);
  }

  function put(name, x, y, turn) {
    const { image, w, h } = sprites[name];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.drawImage(image, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
    ctx.restore();
  }

  function skater() {
    const over = s.mode === 'over', down = crouching(), bob = s.mode === 'run' && s.y === 0 ? Math.sin(s.time * 14) * .8 : 0;
    ctx.fillStyle = '#000a';
    ctx.beginPath();
    ctx.ellipse(LUKE_X, floor + 4, Math.max(12, 34 - s.y * .16), 4, 0, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.translate(LUKE_X, floor - s.y);
    ctx.rotate(over ? 0 : Math.max(-.2, Math.min(.16, -s.vy / 2600)));
    board(over ? s.board : 0);
    if (over) ctx.rotate(-.16);
    put(down ? 'crouch' : 'luke', 2, -BOARD - LUKE_H / 2 + 3 + bob, 0);
    if (!over && s.level) put('crown', 3 + bob, -BOARD - LUKE_H + 15 + bob + (down ? DIP + 4 : 0) - Math.max(0, -s.vy / 90), .07);
    ctx.restore();
    if (s.crown) put('crown', s.crown.x, floor - s.crown.y, s.crown.turn);
  }

  function board(x) {
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const [colour, size] of [['#7dff3a', 11], [INK, 8], ['#ffcf33', 4]]) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = size;
      ctx.beginPath();
      ctx.moveTo(x - 34, -14);
      ctx.lineTo(x - 26, -9);
      ctx.lineTo(x + 26, -9);
      ctx.lineTo(x + 34, -14);
      ctx.stroke();
    }
    for (const wheel of [-19, 19]) {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x + wheel, -2.5, 4, 0, 7);
      ctx.fill();
      ctx.stroke();
    }
  }

  function tally() {
    for (let i = 0; i < s.row; i++) put('crown', 20 / scale + 15 + i * 36, 64 / scale + 14, 0);
  }

  function press() {
    if (performance.now() - openedAt < 350 || s.mode === 'over' || !sprites.luke) return;
    if (s.mode === 'ready') { s.mode = 'run'; intro.hidden = true; return; }
    s.wish = .13;
  }

  function squat(on) {
    s.held = on && s.mode === 'run';
    if (!s.held) return;
    s.duck = CROUCH;
    if (s.y > 0) s.vy = Math.min(s.vy, -1600);
  }

  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { id: e.pointerId, y: e.clientY, low: false }; press(); });
  canvas.addEventListener('pointermove', e => { if (drag?.id === e.pointerId && !drag.low && e.clientY - drag.y > 16) { drag.low = true; s.wish = 0; squat(true); } });
  ['pointerup', 'pointercancel'].forEach(name => canvas.addEventListener(name, e => { if (drag?.id !== e.pointerId) return; if (drag.low) squat(false); drag = null; }));
  box.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('blur', () => squat(false));
  box.addEventListener('keyup', e => { if (e.key === 'ArrowDown') squat(false); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!e.repeat) squat(true); return; }
    if (e.target.closest('button, a') || ![' ', 'ArrowUp', 'Enter'].includes(e.key)) return;
    e.preventDefault();
    if (!e.repeat) press();
  });
  box.addEventListener('wheel', e => e.preventDefault(), { passive: false });
  again.addEventListener('click', () => { reset(); s.mode = 'run'; intro.hidden = true; canvas.focus(); });
  box.querySelector('.leave').addEventListener('click', () => box.close());
  box.addEventListener('close', () => { cancelAnimationFrame(frameId); clearTimeout(endTimer); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && s.mode === 'run') { s.held = false; s.mode = 'ready'; intro.hidden = false; } });
  addEventListener('resize', () => { if (box.open) resize(); });

  return { open, tick, press, squat, reset, state: s };
})();
