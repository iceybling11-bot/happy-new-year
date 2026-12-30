import React, { useEffect, useState } from 'react';
import * as db from './store.js';
import { Sky, Hearts, Music } from './fx.jsx';
import { Img, Modal, FileButton, Painter, Letter, useSrc, shrink, upload } from './parts.jsx';

const TARGET = Date.parse('2027-01-01T00:00:00+08:00');
const ACTS = [
  ['🍪', 'Sweet Little Moments', "Let's Make Something Sweet!", ["Let's make Graham and bake some cookies together! It doesn't matter if they're perfect. What matters is that we made them together."], 'A picture of us making Graham or baking cookies'],
  ['🌳', 'Our Little Tree', "Let's Grow Something Together.", ["Let's create a digital artwork together. Our task is to paint a simple tree.", 'This tree represents our relationship. Just like a real tree, our love needs patience, care, time, and effort to grow.', 'Every branch represents a memory. Every leaf represents a moment. And every year, I hope we continue growing together.'], 'A picture of us creating our artwork together'],
  ['🎬', 'Movie Night', 'A Cozy Night Together.', ["Let's watch a movie, eat leche flan, enjoy our favorite foods, and just spend time together. No rush, no distractions. Just us."], 'A picture of our movie night'],
  ['👕❤️', 'Matching Colors', 'Matching With My Favorite Person.', ["Let's wear matching or coordinated couple-colored shirts and take pictures together. A simple outfit, but a special memory."], 'Our couple outfit picture'],
  ['🎆', 'A Little Spark in the Sky', "Let's Welcome the New Year Together.", ["Let's buy some simple fireworks and enjoy the beautiful lights together at Loma, a peaceful place where we can appreciate the moment."], 'A picture from our fireworks moment'],
  ['🥂', 'A Message for Our Future Selves', 'A Promise to Our Future Selves.', ["Let's bring our favorite drinks, Smirnoff, and spend some quiet time together at Loma.", "We'll bring a Pentel pen and write a heartfelt message to our future selves.", 'It will be a secret message, hidden away for both of us to discover in the future.', "This message is not just about the happy moments. It's about remembering why we chose each other.", 'Even when life gets difficult, when misunderstandings happen, or when we have disagreements, I hope this message reminds us of the love we have today.', "A little reminder to never forget how far we've come, and why we started."], 'A picture of us writing or preparing our future message'],
  ['🎥', 'Our Story, Our Memories', 'One Last Thing Before the Year Ends.', ['Before we welcome another year, I want you to watch something.', "I made a special video containing our memories, our adventures, our random moments, and all the beautiful things we've experienced together.", 'Every picture and every clip tells a little part of our story.', 'This is my reminder that every moment with you means something to me.'], 'A photo of us, after watching the video'],
];
const done = (s, i) => !!s['photo' + i] && (i !== 7 || !!s.watched);

function Countdown() {
  const [now, set] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => set(Date.now()), 250); return () => clearInterval(t); }, []);
  const s = Math.max(0, Math.ceil((TARGET - now) / 1000));
  if (!s) return <p className="hny">Happy New Year, babe! 🎆</p>;
  return <div className="count">{[['Days', s / 86400], ['Hours', s / 3600 % 24], ['Minutes', s / 60 % 60], ['Seconds', s % 60]].map(([l, v]) =>
    <div key={l}><b>{String(Math.floor(v)).padStart(2, '0')}</b><span>{l}</span></div>)}</div>;
}

function VideoBox({ refx, onEnded, onPlaying }) {
  const src = useSrc(refx);
  useEffect(() => () => onPlaying(false), []);
  return src ? <video src={src} controls playsInline preload="metadata" onPlay={() => onPlaying(true)} onPause={() => onPlaying(false)} onEnded={() => { onPlaying(false); onEnded?.(); }} /> : null;
}

function Card({ i, s, put, view, celebrate, setPlaying }) {
  const [icon, chapter, title, text, need] = ACTS[i - 1];
  const photo = s['photo' + i], ok = done(s, i);
  const change = async (patch) => { const next = await put(patch); if (!ok && done(next, i)) celebrate(); };
  return <article className={'card' + (ok ? ' done' : '')}>
    <div className="icon">{icon}</div>
    <p className="chapter">Chapter {i} · {chapter}</p>
    <h3>{title}</h3>
    {text.map((t) => <p key={t}>{t}</p>)}
    {i === 2 && <details><summary>🎨 Open our painting canvas</summary><Painter saved={s.tree} onSave={(tree) => put({ tree })} /></details>}
    {i === 6 && <Letter />}
    {i === 7 && <div className="video">
      {s.video && <VideoBox refx={s.video} onPlaying={setPlaying} onEnded={() => change({ watched: true })} />}
      <FileButton className="btn ghost" accept="video/*" label={s.video ? 'Replace the video' : 'Upload our video (max 50 MB)'} onFile={async (f) => {
        if (f.size > 50 * 1024 * 1024) throw new Error('That video is over 50 MB. Please export a smaller copy (720p works well).');
        await put({ video: await upload(f, f.name), watched: false });
      }} />
      {s.video && (s.watched ? <p>✔ Watched</p> : <button className="btn ghost" onClick={() => change({ watched: true })}>Mark as watched</button>)}
    </div>}
    {photo && <button className="proof" onClick={() => view(photo)}><Img refx={photo} alt={'Our memory: ' + chapter} /></button>}
    <p className="status">{ok ? <><span className="check">✓</span> MEMORY UNLOCKED ❤️</> : i === 7 && photo ? 'Watch the video to unlock' : 'Waiting for our memory…'}</p>
    <p className="small">Needs: {need}</p>
    <FileButton accept="image/*" label={photo ? 'Replace picture' : '📷 Upload our picture'} onFile={async (f) => change({ ['photo' + i]: await upload(await shrink(f), 'p.jpg') })} />
    {photo && <button className="link" onClick={() => view(photo)}>View picture</button>}
  </article>;
}

function Question({ n, s, put }) {
  const [q, lead, clue] = n === 1
    ? ['Do you love me?', 'Well, I have something waiting for you...', 'Look behind the TV. 👀']
    : ['Can you be my girlfriend?', "There's one more little surprise waiting for you...", 'Look under the bed. 🎁'];
  const answer = s['q' + n];
  return <div className="letter rise">
    <p className="chapter">Question {n}</p><h2>{q}</h2>
    {!answer ? <div className="row">
      <button className="btn" onClick={() => put({ ['q' + n]: 'yes' })}>YES ❤️</button>
      <button className="btn" onClick={() => put({ ['q' + n]: 'no' })}>NO 🤍</button>
    </div> : <>
      <p className="rise">{lead}</p>
      <p className="clue">{clue}</p>
      {s['found' + n] ? <p>Found it ❤️</p> : <button className="btn late" onClick={() => put({ ['found' + n]: true })}>I FOUND IT! ❤️</button>}
    </>}
  </div>;
}

export default function App() {
  const [s, setS] = useState(null), [fail, setFail] = useState(''), [page, setPage] = useState('home');
  const [viewing, view] = useState(null), [burst, setBurst] = useState(0), [playing, setPlaying] = useState(false), [replay, setReplay] = useState(false);
  const refresh = () => db.load().then((d) => { setS(d); setFail(''); }).catch((e) => setFail(e.message));
  useEffect(() => {
    setTimeout(refresh, 900);
    const f = () => !document.hidden && refresh();
    document.addEventListener('visibilitychange', f);
    const t = setInterval(f, 15000);
    return () => { document.removeEventListener('visibilitychange', f); clearInterval(t); };
  }, []);
  useEffect(() => { scrollTo(0, 0); setPlaying(false); }, [page]);

  if (!s) return <><Sky /><main className="center"><div className="beat">❤️</div><p>Preparing our little memories...</p>
    {fail && <><p className="err">{fail}</p><button className="btn" onClick={refresh}>Try again</button></>}</main></>;

  const put = async (patch) => {
    try { const next = await db.save(patch); setS(next); setFail(''); return next; }
    catch (e) { setFail("Couldn't save. Check the internet and try again."); throw e; }
  };
  const tap = (patch) => put(patch).catch(() => {});
  const count = ACTS.filter((_, k) => done(s, k + 1)).length;
  const all = count === 7 || !!s.unlocked;
  const final = all && s.q1 && s.q2 && s.found1 && s.found2;

  return <>
    <Sky party={page === 'final'} />
    <Music hold={playing || replay} />
    {(db.testMode || !db.online) && <p className="banner">{db.testMode ? 'REHEARSAL MODE · ' : ''}{db.online ? 'Saved separately from the real adventure' : 'Saved on this device only (Supabase not connected)'}</p>}
    {fail && <p className="banner err" role="alert">{fail}</p>}
    {burst > 0 && <Hearts key={burst} />}
    <div key={page} className="page">
      {page === 'home' && <main className="center">
        <h1>One More Beautiful Year With You ❤️</h1>
        <p className="sub">Before the year ends, let's make a few more memories together.</p>
        <Countdown />
        <button className="btn big" onClick={() => setPage('list')}>START OUR LITTLE ADVENTURE ❤️</button>
      </main>}

      {page === 'list' && <main>
        <button className="link" onClick={() => setPage('home')}>← Countdown</button>
        <header className="progress">
          <h2>Our Memories Together</h2>
          <div className="bar"><i style={{ width: count / 7 * 100 + '%' }} /></div>
          <p>{count}/7 memories unlocked.</p>
        </header>
        <div className="grid">{ACTS.map((_, k) => <Card key={k} i={k + 1} s={s} put={put} view={view} setPlaying={setPlaying}
          celebrate={() => setBurst((b) => b + 1)} />)}</div>
        {all && <section className="letter unlock">
          <div className="beat">🔓</div><h2>YOU DID IT! ❤️</h2><p>Seven little adventures. A lifetime of memories.</p>
          <button className="btn big" onClick={async () => { try { if (!s.unlocked) await put({ unlocked: true }); setPage(final ? 'final' : 'surprise'); } catch {} }}>UNLOCK YOUR LAST SURPRISE 🔐</button>
        </section>}
      </main>}

      {page === 'surprise' && all && <main className="center open">
        <h1>Hey, my love...</h1>
        <p className="sub">Before we end this year, I have two little questions for you.<br />There are no wrong answers. Just answer honestly.</p>
        <Question n={1} s={s} put={tap} />
        {s.found1 && <Question n={2} s={s} put={tap} />}
        {final && <button className="btn big rise" onClick={() => setPage('final')}>One last page… ✨</button>}
        <button className="link" onClick={() => setPage('list')}>← Our memories</button>
      </main>}

      {page === 'final' && final && <main className="center">
        <Hearts loop count={16} />
        <h1 className="hny">HAPPY NEW YEAR, BABE!!! ❤️</h1>
        <div className="gallery">{ACTS.map((a, k) => <figure key={k} style={{ '--r': [-5, 4, -2, 6, -4, 3, -3][k] + 'deg', animationDelay: k * .25 + 's' }} onClick={() => view(s['photo' + (k + 1)])}>
          <Img refx={s['photo' + (k + 1)]} alt={a[1]} /><figcaption>{a[0]} {a[1]}</figcaption></figure>)}
          {s.tree && <figure style={{ '--r': '4deg', animationDelay: '1.75s' }}><Img refx={s.tree} alt="Our little tree" /><figcaption>🌳 Our little tree</figcaption></figure>}
        </div>
        <div className="letter message">
          <p>Another year is about to begin, and I just want you to know how grateful I am to have you in my life.</p>
          <p>Thank you for every laugh, every adventure, every random moment, and every memory we've created together.</p>
          <p>I don't know exactly what the next year will bring, but I hope we continue making memories, growing together, learning together, and choosing each other every single day.</p>
          <p>I hope that little tree we painted reminds us that love is something we build and nurture together.</p>
          <p>Here's to more adventures, more laughter, more food, more pictures, more dreams, and more years together.</p>
          <p>I love you, babe.</p><p>Happy New Year! ❤️</p>
        </div>
        {s.video && <button className="btn big" onClick={() => setReplay(true)}>PLAY OUR MEMORIES AGAIN</button>}
        <button className="link" onClick={() => setPage('list')}>← Our memories</button>
      </main>}
    </div>
    <footer>Made with love, just for you. ❤️</footer>
    {viewing && <Modal onClose={() => view(null)}><Img refx={viewing} alt="Our memory" /></Modal>}
    {replay && <Modal onClose={() => setReplay(false)}><VideoBox refx={s.video} onPlaying={() => {}} /></Modal>}
  </>;
}
