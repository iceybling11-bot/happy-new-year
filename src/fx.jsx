import React, { useEffect, useRef, useState } from 'react';

export function Sky({ party }) {
  const ref = useRef();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = ref.current, x = c.getContext('2d');
    let w, h, raf, last = 0, stars = [], sparks = [];
    const size = () => {
      w = c.width = innerWidth; h = c.height = innerHeight;
      stars = Array.from({ length: Math.min(140, w / 6) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.4 + .3, p: Math.random() * 7 }));
    };
    size(); addEventListener('resize', size);
    const colors = ['#f6d27a', '#fff3d6', '#e85d6c', '#ffb3c1'];
    const draw = (t) => {
      x.clearRect(0, 0, w, h);
      stars.forEach((s) => {
        x.globalAlpha = .35 + .5 * Math.abs(Math.sin(t / 900 + s.p));
        x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(s.x, (s.y - t / 120 % h + h) % h, s.r, 0, 7); x.fill();
      });
      if (t - last > (party ? 550 : 2600)) {
        last = t;
        const cx = w * (.1 + Math.random() * .8), cy = h * (.08 + Math.random() * .4), col = colors[Math.random() * 4 | 0];
        for (let i = 0; i < 46; i++) {
          const a = i / 46 * 6.283, v = 1 + Math.random() * 2;
          sparks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col });
        }
      }
      sparks = sparks.filter((p) => p.life > 0);
      sparks.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += .018; p.vx *= .985; p.life -= .012;
        x.globalAlpha = Math.max(0, p.life) * (party ? .95 : .5);
        x.fillStyle = p.col; x.beginPath(); x.arc(p.x, p.y, 1.8, 0, 7); x.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); };
  }, [party]);
  return <canvas className="sky" ref={ref} aria-hidden="true" />;
}

export function Hearts({ count = 18, loop }) {
  const [items] = useState(() => Array.from({ length: count }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * (loop ? 8 : .8), dur: (loop ? 7 : 2.5) + Math.random() * 3, size: 14 + Math.random() * 20, ch: ['❤️', '🤍', '💛'][i % 3],
  })));
  return <div className="hearts" aria-hidden="true">{items.map((h, i) => (
    <span key={i} style={{ left: h.left + '%', fontSize: h.size, animationDelay: h.delay + 's', animationDuration: h.dur + 's', animationIterationCount: loop ? 'infinite' : 1 }}>{h.ch}</span>
  ))}</div>;
}

// Plays these files from the public folder in order, then repeats.
const PLAYLIST = ['venus.mp3', 'hong-kong.mp3', 'shinobi.mp3'];
export function Music({ hold }) {
  const [on, setOn] = useState(false);
  const r = useRef({});
  const stop = () => { clearInterval(r.current.timer); r.current.timer = null; r.current.ctx?.suspend(); r.current.audio?.pause(); };
  const synth = () => {
    if (r.current.timer) return;
    const ctx = r.current.ctx;
    ctx.resume();
    const chords = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]];
    let n = 0;
    r.current.timer = setInterval(() => {
      const note = chords[(n >> 3) % 4][[0, 1, 2, 3, 2, 1, 2, 3][n % 8]] + 12; n++;
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.frequency.value = 440 * 2 ** ((note - 69) / 12);
      g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.6);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1.7);
    }, 420);
  };
  const play = () => r.current.audio.play().catch((e) => { if (e.name === 'NotAllowedError') synth(); });
  const next = () => {
    r.current.track = (r.current.track + 1) % PLAYLIST.length;
    r.current.audio.src = PLAYLIST[r.current.track];
    if (r.current.on) play();
  };
  const start = () => {
    if (r.current.fails >= PLAYLIST.length) return synth();
    if (!r.current.audio) {
      const a = (r.current.audio = new Audio(PLAYLIST[0]));
      r.current.track = 0; r.current.fails = 0; a.volume = .45;
      a.onplaying = () => { r.current.fails = 0; };
      a.onended = next;
      // A missing song is skipped. If none of them load, fall back to the music box.
      a.onerror = () => { if (++r.current.fails < PLAYLIST.length) next(); else if (r.current.on) synth(); };
    }
    play();
  };
  useEffect(() => { r.current.on = on && !hold; if (on && !hold) start(); else stop(); return stop; }, [on, hold]);
  return <button className="music" onClick={() => {
    r.current.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    r.current.ctx.resume(); // must happen during the tap on iPhones
    setOn(!on);
  }} aria-pressed={on}>{on ? '🎵 Music on' : '🔇 Music off'}</button>;
}
