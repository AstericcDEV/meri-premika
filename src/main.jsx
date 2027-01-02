
main.jsx
package.json
styles.css
Search within code
 
‎README.md‎
+45
Lines changed: 45 additions & 0 deletions


Original file line number	Diff line number	Diff line change
@@ -0,0 +1,45 @@
# Meri Premika — Yashashwi's Little Universe
A responsive React + Vite single-page website with an animated orbital homepage, a local love-letter library, instant search, and saved appearance settings.
## Run locally
1. Install **Node.js 18 or newer** from https://nodejs.org/
2. Extract this project folder.
3. Open a terminal inside the folder and run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local URL Vite prints (usually `http://localhost:5173`).
To make a production build:
```bash
npm run build
npm run preview
```
## Included
- Orbital nickname composition with touch/click interaction and subtle motion.
- Love letter creation, editing, reading, deleting, title/content/date search.
- Optional cover image upload (stored as a small data URL; 1.5 MB limit).
- Newest-first letter cards.
- Instant global search for letters and the four main sections.
- Dark/light themes and working motion/ambient toggles.
- Responsive navigation and mobile layouts.
- Reduced-motion preference support.
## Storage and privacy
Letters, theme choice, and settings are saved in this browser's `localStorage`. This is **device/browser-local storage**, not a cloud database. It will not sync automatically to Yashashwi's phone or another browser. Clearing site data or using private browsing can remove locally stored letters. Export or back up important letters separately.
The app is structured so the `saveLetter` and load logic in `src/main.jsx` can later be replaced with API calls to a backend (for example, a database plus authenticated storage). Do not put private API keys in frontend code.
## Notes
- Google Fonts are loaded from fonts.googleapis.com; system fallbacks are provided.
- No account or server is required for this first version.
‎index.html‎
+11
Lines changed: 11 additions & 0 deletions
Original file line number	Diff line number	Diff line change
@@ -0,0 +1,11 @@
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#080a19" />
    <meta name="description" content="A little universe made for Yashashwi." />
    <title>Meri Premika — Yashashwi's Little Universe</title>
  </head>
  <body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body>
</html>
‎main.jsx‎
+149
Lines changed: 149 additions & 0 deletions
Original file line number	Diff line number	Diff line change
@@ -0,0 +1,149 @@
import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart, Search, Settings2, Sparkles, PenLine, X, ArrowUpRight, Moon, Sun, Trash2, Edit3, BookOpen, Stars, Menu } from "lucide-react";
import "./styles.css";
const NAMES = [
  { text: "Meri Pyaari Yashu", color: "#ff9fca", angle: -90, radius: 42 },
  { text: "Meri Cutie", color: "#c9a7ff", angle: -18, radius: 42 },
  { text: "Meri Blee Kahin Ki", color: "#f6c77b", angle: 54, radius: 42 },
  { text: "Meri Rasmalai", color: "#ff8d91", angle: 126, radius: 42 },
  { text: "Meri Jaan", color: "#9bd7ff", angle: 198, radius: 42 }
];
const seedNotes = [
  "You make ordinary moments feel extraordinary.",
  "Some people become a beautiful part of your story.",
  "In my little universe, you have your own constellation.",
  "Not everything beautiful needs a reason. Sometimes, it is simply you."
];
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
function App() {
  const reduced = useReducedMotion();
  const [theme, setTheme] = useState(() => read("mp-theme", "dark"));
  const [letters, setLetters] = useState(() => read("mp-letters", []));
  const [settings, setSettings] = useState(() => read("mp-settings", { motion: true, hearts: true, intensity: 1, ambient: true }));
  const [page, setPage] = useState("home");
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState(null);
  const [reading, setReading] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [activeName, setActiveName] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  useEffect(() => localStorage.setItem("mp-theme", JSON.stringify(theme)), [theme]);
  useEffect(() => localStorage.setItem("mp-letters", JSON.stringify(letters)), [letters]);
  useEffect(() => localStorage.setItem("mp-settings", JSON.stringify(settings)), [settings]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 2600); return () => clearTimeout(t); }, [toast]);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const matched = letters.filter(l => [l.title, l.content, l.date].some(v => String(v || "").toLowerCase().includes(q)));
    const sections = ["Home", "Love Letters", "Our Little Universe", "Settings"].filter(s => s.toLowerCase().includes(q));
    return [...matched.map(l => ({ type: "letter", label: l.title, detail: l.date, id: l.id })), ...sections.map(s => ({ type: "section", label: s }))].slice(0, 7);
  }, [query, letters]);
  const go = (p) => { setPage(p); setReading(null); setMobileMenu(false); window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); };
  const saveLetter = (data) => {
    if (!data.title.trim() || !data.content.trim()) { setToast("Add a title and a few words before saving."); return; }
    if (editor?.id) setLetters(old => old.map(l => l.id === editor.id ? { ...l, ...data, updatedAt: Date.now() } : l));
    else setLetters(old => [{ ...data, id: crypto.randomUUID(), createdAt: Date.now() }, ...old]);
    setEditor(null); setToast("Your letter has been saved ✦");
  };
  const removeLetter = () => {
    setLetters(old => old.filter(l => l.id !== confirmDelete));
    setConfirmDelete(null); setReading(null); setToast("Letter deleted.");
  };
  return <div className={`app ${theme}`} style={{ "--intensity": settings.intensity }}>
    {settings.ambient && settings.motion && !reduced && <div className="ambient" aria-hidden="true"><i/><i/><i/></div>}
    <header className="nav">
      <button className="brand" onClick={() => go("home")}><span className="brand-mark"><Heart size={15} fill="currentColor"/></span> MERI PREMIKA <span className="brand-heart">♡</span></button>
      <div className="nav-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search this little universe…" aria-label="Search website and letters"/>{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={15}/></button>}
        {query && <div className="suggestions">{results.length ? results.map((r,i)=><button key={i} onClick={() => { if(r.type==="letter") setReading(letters.find(l=>l.id===r.id)); else go(r.label.toLowerCase().replaceAll(" ","-")); setQuery(""); }}><span>{r.label}</span><small>{r.type==="letter" ? r.detail : "Section"}</small></button>) : <p>No little discoveries found.</p>}</div>}
      </div>
      <nav className={mobileMenu ? "links open" : "links"}>
        {[["Home","home"],["Love Letters","love-letters"],["Our Little Universe","universe"],["Settings","settings"]].map(([label,id])=><button className={page===id?"selected":""} key={id} onClick={()=>go(id)}>{label}</button>)}
      </nav>
      <button className="menu-toggle" onClick={()=>setMobileMenu(v=>!v)} aria-label="Toggle menu"><Menu size={20}/></button>
      <button className="theme-quick" onClick={()=>setTheme(t=>t==="dark"?"light":"dark")} aria-label="Toggle theme">{theme==="dark"?<Sun size={17}/>:<Moon size={17}/>}</button>
    </header>
    <main>
      <AnimatePresence mode="wait">
        {page==="home" && <motion.section key="home" className="hero page" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.45}}>
          <div className="eyebrow"><span/> A SMALL PLACE, JUST FOR YOU <span/></div>
          <h1>Welcome to your little<br/><em>universe, Yashashwi.</em></h1>
          <p className="hero-sub">Out of all the beautiful things in this universe,<br className="desktop"/> somehow, my favourite is you.</p>
          <Orbital activeName={activeName} setActiveName={setActiveName} reduced={reduced || !settings.motion}/>
          <div className="orbit-caption">{activeName ? <><span className="caption-dot"/> {activeName} — one of a thousand ways to say it.</> : "Every name here is different, but every name belongs to the same person."}</div>
          <button className="primary" onClick={()=>go("universe")}>Explore Your Universe <ArrowUpRight size={17}/></button>
          <div className="scroll-hint"><span/> A LITTLE FURTHER DOWN</div>
        </motion.section>}
        {page==="love-letters" && <motion.section key="letters" className="page content-page" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
          <div className="section-kicker"><BookOpen size={15}/> THE LETTER LIBRARY</div><h2>Letters Written<br/><em>With Love.</em> <span className="inline-emoji">💌</span></h2>
          <p className="section-lead">Little pieces of my thoughts, saved in one place for you.</p>
          <div className="library-tools"><span>{letters.length} {letters.length===1?"letter":"letters"} saved here</span><button className="primary small" onClick={()=>setEditor({})}><PenLine size={16}/> Write a Love Letter</button></div>
          {letters.length===0 ? <div className="empty"><div className="empty-icon"><PenLine size={25}/></div><h3>Your first letter is waiting.</h3><p>Start a little collection of moments, thoughts and words meant for Yashashwi.</p><button className="text-button" onClick={()=>setEditor({})}>Write the first one <ArrowUpRight size={15}/></button></div> :
          <div className="letter-grid">{[...letters].sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).map(l=><motion.article layout key={l.id} className="letter-card" whileHover={reduced?{}:{y:-5}}><button className="letter-open" onClick={()=>setReading(l)}><div className="letter-cover" style={l.cover?{backgroundImage:`linear-gradient(180deg,#1115,#1119),url(${l.cover})`}:{}}><span> A LETTER FOR YASHASHWI </span><Heart size={22}/></div><div className="letter-info"><small>{l.date || "A day worth keeping"}</small><h3>{l.title}</h3><p>{l.content.slice(0,105)}{l.content.length>105?"…":""}</p><span className="read-link">Open letter <ArrowUpRight size={14}/></span></div></button><div className="card-actions"><button onClick={()=>setEditor(l)} aria-label="Edit letter"><Edit3 size={15}/></button><button onClick={()=>setConfirmDelete(l.id)} aria-label="Delete letter"><Trash2 size={15}/></button></div></motion.article>)}</div>}
          <p className="storage-note"><span/> Stored on this device only. Letters do not automatically sync to another phone or browser.</p>
        </motion.section>}
        {page==="universe" && <motion.section key="universe" className="page content-page" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
          <div className="section-kicker"><Stars size={15}/> CONSTELLATIONS & LITTLE THOUGHTS</div><h2>Our Little<br/><em>Universe.</em></h2><p className="section-lead">A few things worth remembering, whenever you need a little brightness.</p>
          <div className="thought-grid">{seedNotes.map((note,i)=><motion.div className="thought-card" key={note} whileHover={reduced?{}:{y:-7,scale:1.015}}><div className="thought-top"><span>0{i+1}</span><Sparkles size={17}/></div><p>{note}</p><div className="thought-star">✧</div></motion.div>)}</div>
          <div className="closing-note">Somewhere between all the stars,<br/><em>I found my favourite universe.</em></div>
        </motion.section>}
        {page==="settings" && <motion.section key="settings" className="page content-page settings-page" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
          <div className="section-kicker"><Settings2 size={15}/> MAKE IT YOURS</div><h2>A little space<br/><em>to adjust things.</em></h2><p className="section-lead">Set the atmosphere just the way you like it.</p>
          <div className="settings-panel"><h3>Appearance</h3><p>Choose the universe's colour palette.</p><div className="theme-options"><button className={theme==="dark"?"active":""} onClick={()=>setTheme("dark")}><span className="theme-preview dark-preview"><i/></span><b>Midnight</b><small>Dark theme</small></button><button className={theme==="light"?"active":""} onClick={()=>setTheme("light")}><span className="theme-preview light-preview"><i/></span><b>Daydream</b><small>Light theme</small></button></div>
          <div className="setting-row"><div><b>Background motion</b><small>Slow-moving ambient gradients</small></div><Toggle value={settings.motion} onChange={v=>setSettings(s=>({...s,motion:v}))}/></div>
          <div className="setting-row"><div><b>Floating hearts</b><small>Small heart details around the page</small></div><Toggle value={settings.hearts} onChange={v=>setSettings(s=>({...s,hearts:v}))}/></div>
          <div className="setting-row"><div><b>Ambient visual effects</b><small>Soft glows and atmospheric light</small></div><Toggle value={settings.ambient} onChange={v=>setSettings(s=>({...s,ambient:v}))}/></div>
          <div className="intensity"><div><b>Animation intensity</b><span>{settings.intensity===0?"Still":settings.intensity===1?"Gentle":"Dreamy"}</span></div><input type="range" min="0" max="2" value={settings.intensity} onChange={e=>setSettings(s=>({...s,intensity:Number(e.target.value)}))}/></div></div>
          <p className="storage-note"><span/> Your preferences are saved in this browser on this device.</p>
        </motion.section>}
      </AnimatePresence>
    </main>
    <footer><div className="footer-mark">M <Heart size={13} fill="currentColor"/> Y</div><p>Made of little thoughts, with Yashashwi in mind.</p><span>♡ &nbsp; ALWAYS A LITTLE UNIVERSE</span></footer>
    <AnimatePresence>{editor && <LetterEditor initial={editor} onClose={()=>setEditor(null)} onSave={saveLetter}/>}</AnimatePresence>
    <AnimatePresence>{reading && <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setReading(null)}><motion.article className="reader" initial={{y:25,opacity:0}} animate={{y:0,opacity:1}} exit={{y:20,opacity:0}} onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setReading(null)}><X/></button><div className="reader-top">A LETTER, JUST FOR YOU <Heart size={14}/></div><div className="paper"><small>{reading.date}</small><h2>{reading.title}</h2><div className="letter-body">{reading.content}</div><div className="signature">With love, always. <span>♡</span></div></div><div className="reader-actions"><button className="quiet" onClick={()=>{setEditor(reading);setReading(null)}}><Edit3 size={15}/> Edit letter</button><button className="quiet danger" onClick={()=>setConfirmDelete(reading.id)}><Trash2 size={15}/> Delete</button></div></motion.article></motion.div>}</AnimatePresence>
    <AnimatePresence>{confirmDelete && <motion.div className="modal-backdrop confirm-layer" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><motion.div className="confirm-box" initial={{scale:.94}} animate={{scale:1}}><div className="empty-icon"><Trash2/></div><h3>Delete this letter?</h3><p>This removes it from this browser's saved collection.</p><div><button className="quiet" onClick={()=>setConfirmDelete(null)}>Keep it</button><button className="primary small" onClick={removeLetter}>Delete letter</button></div></motion.div></motion.div>}</AnimatePresence>
    {toast && <div className="toast"><Sparkles size={15}/>{toast}</div>}
  </div>;
}
function Orbital({activeName,setActiveName,reduced}) {
  const [spark,setSpark] = useState(0);
  return <div className="orbit-wrap">
    <div className="orbit-glow"/>
    <div className="orbit-ring ring-one"/><div className="orbit-ring ring-two"/><div className="orbit-ring ring-three"/>
    <div className="orbit-center"><div className="center-star">✧</div><div className="center-title">MERI<br/><em>PREMIKA</em></div><div className="center-line"/><small>YASHASHWI</small></div>
    {NAMES.map((n,i)=><motion.button key={n.text} className={`orbit-name name-${i} ${activeName===n.text?"is-active":""}`} style={{"--name-color":n.color,"--angle":`${n.angle}deg`,"--radius":`${n.radius}%`}} animate={reduced?{}:{y:[0,-5,0],transition:{duration:3.5+i*.45,repeat:Infinity,ease:"easeInOut",delay:i*.25}}} whileHover={{scale:1.12}} whileTap={{scale:1.08}} onClick={()=>{setActiveName(n.text);setSpark(v=>v+1);}}>{n.text}<span className="name-spark">✦</span></motion.button>)}
    <div key={spark} className="orbit-pulse"/>
  </div>;
}
function Toggle({value,onChange}) { return <button className={`toggle ${value?"on":""}`} role="switch" aria-checked={value} onClick={()=>onChange(!value)}><i/></button>; }
function LetterEditor({initial,onClose,onSave}) {
  const [title,setTitle] = useState(initial.title||"");
  const [content,setContent] = useState(initial.content||"");
  const [date,setDate] = useState(initial.date||new Date().toISOString().slice(0,10));
  const [cover,setCover] = useState(initial.cover||"");
  const [error,setError] = useState("");
  const submit = e => { e.preventDefault(); if(!title.trim()||!content.trim()){setError("A title and the letter itself are both needed.");return;} onSave({title:title.trim(),content:content.trim(),date,cover}); };
  const image = e => { const f=e.target.files?.[0]; if(!f)return; if(f.size>1.5*1024*1024){setError("Please choose an image under 1.5 MB.");return;} const r=new FileReader();r.onload=()=>setCover(r.result);r.readAsDataURL(f); };
  return <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={onClose}><motion.form className="editor" onSubmit={submit} initial={{y:25,opacity:0}} animate={{y:0,opacity:1}} exit={{y:20,opacity:0}} onClick={e=>e.stopPropagation()}><div className="editor-head"><div><span className="section-kicker"><PenLine size={14}/> A NOTE FROM THE HEART</span><h2>{initial.id?"Edit your letter":"Write a Love Letter"}</h2></div><button type="button" className="close" onClick={onClose}><X/></button></div>
    <label>LETTER TITLE<input value={title} onChange={e=>setTitle(e.target.value)} maxLength="90" placeholder="A little thought for you…" autoFocus/></label>
    <label>DATE<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    <label>YOUR LETTER<textarea value={content} onChange={e=>setContent(e.target.value)} rows="9" maxLength="12000" placeholder="Dear Yashashwi,&#10;&#10;…"/></label>
    <label className="cover-label">COVER IMAGE <span>Optional · under 1.5 MB</span><input type="file" accept="image/*" onChange={image}/></label>{cover&&<div className="cover-preview"><img src={cover} alt="Selected letter cover"/><button type="button" onClick={()=>setCover("")}>Remove image</button></div>}
    {error&&<p className="form-error">{error}</p>}<div className="editor-foot"><span>{content.length}/12,000 characters</span><button className="primary" type="submit">Save this letter <Heart size={15}/></button></div>
  </motion.form></motion.div>;
}
createRoot(document.getElementById("root")).render(<App/>);
