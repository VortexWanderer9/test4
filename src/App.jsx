  import { useEffect, useMemo, useRef, useState } from 'react'
  import { motion, AnimatePresence } from 'framer-motion'
  import {
    ArrowLeft, ArrowRight, Bell, BookOpen, Check, ChevronDown,
    Clock3, Download, Expand, FileText, Heart, Home, Library,
    ListMusic, Menu, Moon, Music2, Pause, Pin, Plus, RotateCcw, Search,
    SkipBack, SkipForward, Volume2, VolumeX,
    Settings, SlidersHorizontal, Sparkles, StickyNote, Trash2, Upload, X,
  } from 'lucide-react'
  import { themes } from './data/themes'
  import { usePersisted } from './hooks/usePersisted'
  import './App.css'

  const navItems = [
    ['home', Home, 'Home'], ['themes', Library, 'Explore Themes'], ['books', BookOpen, 'My Books'],
    ['notes', StickyNote, 'Sticky Notes'], ['journal', FileText, 'My Journal'],
    ['music', ListMusic, 'Music Room'], ['customize', SlidersHorizontal, 'Customize'], ['settings', Settings, 'Settings'],
  ]

  const initialBooks = [
    { id: 1, title: 'The Midnight Library', author: 'Matt Haig', page: 214, total: 304, status: 'Currently Reading', cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=500&q=80', notes: 'A quiet reminder that lives are made of choices.' },
    { id: 2, title: 'The Creative Act', author: 'Rick Rubin', page: 142, total: 432, status: 'Currently Reading', cover: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=500&q=80', notes: 'Keep the signal clear.' },
    { id: 3, title: 'Norwegian Wood', author: 'Haruki Murakami', page: 296, total: 296, status: 'Finished', cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=500&q=80', notes: '' },
  ]

  const musicTracks = [
    { name: 'Jesus Bus', artist: 'This Is A Robbery', url: '/music/mp3/This%20Is%20A%20Robbery%20-%20DIY%20Another%20Day%20-%2001%20Jesus%20Bus.mp3' },
    { name: 'Prove It If You’re Awful', artist: 'This Is A Robbery', url: '/music/mp3/This%20Is%20A%20Robbery%20-%20DIY%20Another%20Day%20-%2002%20Prove%20It%20If%20You%27re%20Awful.mp3' },
    { name: 'Basement', artist: 'This Is A Robbery', url: '/music/mp3/This%20Is%20A%20Robbery%20-%20DIY%20Another%20Day%20-%2003%20Basement.mp3' },
    { name: 'Farkanna Hola', artist: 'Tunna Bell Thapa', url: '/music/mp3/Farkanna%20Hola%20(%20Official%20Lyrical%20Video%20)%20Prod.%20by%20Tunna%20Bell%20Thapa%20%23shotoniphone.mp3' },
    { name: 'Mutu Mero Chorera', artist: 'Behos · Sushant KC', url: '/music/mp3/mutu%20mero%20chorera%20%5Bbehos-sushant%20kc%5Dkaran%20batta__lyrics.mp3' },
    { name: 'Kasari', artist: 'Yabesh Thapa', url: '/music/mp3/Yabesh%20Thapa%20-%20Kasari%20_%20%E0%A4%95%E0%A4%B8%E0%A4%B0%E0%A5%80.mp3' },
  ]

  function App() {
    const [active, setActive] = usePersisted('vibe-active', 'home')
    const [themeId, setThemeId] = usePersisted('vibe-theme', 'library')
    const [favorites, setFavorites] = usePersisted('vibe-favorites', ['library', 'zen', 'winter'])
    const [books, setBooks] = usePersisted('vibe-books', initialBooks)
    const [notes, setNotes] = usePersisted('vibe-notes', [
      { id: 1, text: 'Buy flowers for the windowsill', color: '#d8c69b', x: 80, y: 70, w: 220, h: 180, pinned: true },
      { id: 2, text: 'Read slowly. Notice everything.', color: '#b7c7b0', x: 360, y: 130, w: 220, h: 180, pinned: false },
    ])
    const [entries, setEntries] = usePersisted('vibe-journal', [
      { id: 1, date: '2026-12-16T09:20', mood: 'Calm', title: 'A quieter morning', body: 'The rain made the whole room feel smaller, softer. I opened the curtains and let the grey light stay awhile.' },
    ])
    const [vibe, setVibe] = useState(false)
    const [preview, setPreview] = useState(null)
    const [navOpen, setNavOpen] = useState(false)
    const [now, setNow] = useState(new Date())

    useEffect(() => {
      const timer = setInterval(() => setNow(new Date()), 1000)
      return () => clearInterval(timer)
    }, [])

    useEffect(() => {
      const section = window.location.hash.slice(1)
      if (navItems.some(([id]) => id === section)) setActive(section)
    }, [setActive])

    useEffect(() => {
      window.history.replaceState(null, '', `#${active}`)
    }, [active])

    const currentTheme = themes.find(t => t.id === themeId) || themes[0]

    useEffect(() => {
      const onKey = (event) => {
        if (event.key === 'Escape') setVibe(false)
      }
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
    }, [])

    const toggleFavorite = (id) => setFavorites(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id])
    const enterVibe = () => { setVibe(true); setNavOpen(false) }

    const exportData = () => {
      const blob = new Blob([JSON.stringify({ books, notes, entries, themeId, favorites }, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = 'vibe-desk-export.json'; a.click()
      URL.revokeObjectURL(url)
    }

    return (
      <div className="app-shell" style={{ '--accent': currentTheme.accent }}>
        <aside className={`sidebar ${navOpen ? 'open' : ''}`}>
          <button className="brand" onClick={() => setActive('home')} aria-label="Vibe Desk home">
            <span className="brand-mark"><Moon size={17} fill="currentColor" /></span>
            <span>VIBE DESK</span>
          </button>
          <nav className="nav-list">
            {navItems.map(([id, Icon, label]) => (
              <button key={id} className={active === id ? 'active' : ''} onClick={() => { setActive(id); setNavOpen(false) }}>
                <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              </button>
            ))}
          </nav>
          <button className="enter-vibe" onClick={enterVibe}><Sparkles size={17} /><span>Enter Vibe Mode</span></button>
          <button className="profile"><span className="avatar">TW</span><span><b>Tyrell</b><small>Personal space</small></span><ChevronDown size={15} /></button>
        </aside>

        {navOpen && <button className="nav-backdrop" aria-label="Close navigation" onClick={() => setNavOpen(false)} />}
        <header className="mobile-header">
          <button onClick={() => setNavOpen(true)} aria-label="Open navigation"><Menu /></button>
          <span>VIBE DESK</span><button onClick={enterVibe} aria-label="Enter Vibe Mode"><Sparkles /></button>
        </header>

        <main className="workspace">
          <AnimatePresence mode="wait">
            <motion.section key={active} className="page" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.22 }}>
              {active === 'home' && <HomePage theme={currentTheme} themes={themes} favorites={favorites} books={books} notes={notes} now={now} enterVibe={enterVibe} setActive={setActive} />}
              {active === 'themes' && <ThemesPage themes={themes} favorites={favorites} toggleFavorite={toggleFavorite} themeId={themeId} setThemeId={setThemeId} setPreview={setPreview} />}
              {active === 'books' && <BooksPage books={books} setBooks={setBooks} />}
              {active === 'notes' && <NotesPage notes={notes} setNotes={setNotes} />}
              {active === 'journal' && <JournalPage entries={entries} setEntries={setEntries} />}
              {active === 'music' && <MusicPage />}
              {active === 'customize' && <CustomizePage themeId={themeId} setThemeId={setThemeId} themes={themes} />}
              {active === 'settings' && <SettingsPage exportData={exportData} />}
            </motion.section>
          </AnimatePresence>
        </main>

        <AnimatePresence>{preview && <ThemePreview theme={preview} onClose={() => setPreview(null)} onApply={() => { setThemeId(preview.id); setPreview(null); setActive('themes') }} />}</AnimatePresence>
        <AnimatePresence>{vibe && <VibeMode theme={currentTheme} themeId={themeId} setThemeId={setThemeId} themes={themes} books={books} notes={notes} now={now} onClose={() => setVibe(false)} />}</AnimatePresence>
      </div>
    )
  }

  function PageHeading({ eyebrow, title, action }) {
    return <div className="page-heading"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1></div>{action}</div>
  }

  function HomePage({ theme, themes, favorites, books, notes, now, enterVibe, setActive }) {
    const reading = books.find(b => b.status === 'Currently Reading') || books[0]
    const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'
    return (
      <>
        <PageHeading eyebrow={now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })} title={`${greeting}, Tyrell.`} action={<button className="icon-button" aria-label="Notifications"><Bell size={18} /></button>} />
        <div className="home-grid">
          <motion.div className="hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(18,19,22,.72), rgba(18,19,22,.08)), url(${theme.image})` }} whileHover={{ scale: 1.002 }}>
            <div className="hero-content"><p>{theme.eyebrow}</p><h2>{theme.name}</h2><div className="hero-actions"><button className="primary" onClick={enterVibe}><Sparkles size={16} /> Enter Vibe Mode</button><button className="round" onClick={() => setActive('themes')} aria-label="Explore themes"><ArrowRight size={17} /></button></div></div>
          </motion.div>
          <div className="clock-card"><Clock3 size={17} /><div><strong>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong><span>{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</span></div></div>
          <section className="home-section"><div className="section-title"><h3>Favorite places</h3><button onClick={() => setActive('themes')}>View all</button></div><div className="favorite-row">{favorites.slice(0, 3).map(id => { const t = themes.find(x => x.id === id); return t && <button className="favorite-place" key={id} style={{ backgroundImage: `url(${t.image})` }} onClick={() => setActive('themes')}><span>{t.name}</span></button> })}</div></section>
          <section className="reading-card"><div className="section-title"><h3>Currently reading</h3><button onClick={() => setActive('books')}>Library</button></div>{reading && <div className="reading-row"><img src={reading.cover} alt="" /><div><span>{reading.author}</span><h3>{reading.title}</h3><div className="progress"><i style={{ width: `${reading.page / reading.total * 100}%` }} /></div><small>{Math.round(reading.page / reading.total * 100)}% · page {reading.page}</small></div></div>}</section>
          <section className="notes-preview"><div className="section-title"><h3>Recent notes</h3><button onClick={() => setActive('notes')}>Open canvas</button></div><div className="mini-note-row">{notes.slice(0, 2).map(note => <div key={note.id} style={{ background: note.color }}><Pin size={13} /><p>{note.text}</p></div>)}</div></section>
        </div>
      </>
    )
  }

  function ThemesPage({ themes, favorites, toggleFavorite, themeId, setThemeId, setPreview }) {
    return <>
      <PageHeading eyebrow="ATMOSPHERE" title="Explore Themes" />
      <div className="theme-grid">{themes.map(theme => <motion.article className={`theme-card ${themeId === theme.id ? 'selected' : ''}`} key={theme.id} whileHover={{ y: -4 }}><div className="theme-image" style={{ backgroundImage: `url(${theme.image})` }}><button className={`heart ${favorites.includes(theme.id) ? 'liked' : ''}`} onClick={() => toggleFavorite(theme.id)} aria-label="Favorite theme"><Heart size={16} fill={favorites.includes(theme.id) ? 'currentColor' : 'none'} /></button>{themeId === theme.id && <span className="applied"><Check size={12} /> Applied</span>}</div><div className="theme-info"><p>{theme.eyebrow}</p><h3>{theme.name}</h3><span>{theme.description}</span><small><Music2 size={12} /> {theme.audio}</small><div><button className="secondary" onClick={() => setPreview(theme)}>Preview</button><button className="primary" onClick={() => setThemeId(theme.id)}>Apply theme</button></div></div></motion.article>)}</div>
    </>
  }

  function ThemePreview({ theme, onClose, onApply }) {
    return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}><motion.div className="theme-preview" initial={{ scale: .96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .96, opacity: 0 }} onMouseDown={e => e.stopPropagation()} style={{ backgroundImage: `linear-gradient(0deg, rgba(10,12,14,.85), transparent 70%), url(${theme.image})` }}><button className="preview-close" onClick={onClose}><X /></button><div><p>{theme.eyebrow}</p><h2>{theme.name}</h2><span>{theme.description}</span><button className="primary" onClick={onApply}>Apply theme</button></div></motion.div></motion.div>
  }

  function BooksPage({ books, setBooks }) {
    const [editing, setEditing] = useState(null)
    const [search, setSearch] = useState('')
    const filtered = books.filter(b => `${b.title} ${b.author}`.toLowerCase().includes(search.toLowerCase()))
    const save = (e) => {
      e.preventDefault()
      const fd = new FormData(e.currentTarget)
      const item = { id: editing?.id || Date.now(), title: fd.get('title'), author: fd.get('author'), page: Number(fd.get('page') || 0), total: Number(fd.get('total') || 1), status: fd.get('status'), cover: editing?.cover || 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=80', notes: fd.get('notes') }
      setBooks(old => editing ? old.map(b => b.id === editing.id ? item : b) : [...old, item])
      setEditing(null)
    }
    return <>
      <PageHeading eyebrow="PERSONAL LIBRARY" title="My Books" action={<button className="primary" onClick={() => setEditing({})}><Plus size={16} /> Add book</button>} />
      <div className="toolbar"><label className="search"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search title or author" /></label></div>
      <div className="books-grid">{filtered.map(book => <motion.article key={book.id} className="book-card" whileHover={{ y: -3 }}><div className="book-cover"><img src={book.cover} alt="" /><span>{book.status}</span></div><div className="book-details"><p>{book.author}</p><h3>{book.title}</h3><div className="progress"><i style={{ width: `${book.page / book.total * 100}%` }} /></div><small>{book.page} of {book.total} pages</small><div className="book-actions"><button onClick={() => setEditing(book)}>Edit</button><button aria-label="Delete book" onClick={() => setBooks(old => old.filter(b => b.id !== book.id))}><Trash2 size={15} /></button></div></div></motion.article>)}</div>
      <AnimatePresence>{editing && <Modal title={editing.id ? 'Edit book' : 'Add a book'} onClose={() => setEditing(null)}><form className="form-grid" onSubmit={save}><label>Title<input name="title" defaultValue={editing.title || ''} required /></label><label>Author<input name="author" defaultValue={editing.author || ''} required /></label><label>Status<select name="status" defaultValue={editing.status || 'Want to Read'}><option>Want to Read</option><option>Currently Reading</option><option>Finished</option></select></label><label>Current page<input name="page" type="number" min="0" defaultValue={editing.page || 0} /></label><label>Total pages<input name="total" type="number" min="1" defaultValue={editing.total || 1} /></label><label className="wide">Cover image<input type="file" accept="image/*" onChange={e => { const file = e.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setEditing(old => ({ ...old, cover: reader.result })); reader.readAsDataURL(file) }} /></label><label className="wide">Personal notes<textarea name="notes" defaultValue={editing.notes || ''} /></label><button className="primary wide" type="submit">Save book</button></form></Modal>}</AnimatePresence>
    </>
  }

  function NotesPage({ notes, setNotes }) {
    const [search, setSearch] = useState('')
    const create = () => setNotes(old => [...old, { id: Date.now(), text: 'New thought...', color: '#d8c69b', x: 100 + old.length * 35, y: 90 + old.length * 20, w: 220, h: 180, pinned: false }])
    const update = (id, patch) => setNotes(old => old.map(n => n.id === id ? { ...n, ...patch } : n))
    return <>
      <PageHeading eyebrow="PRIVATE CANVAS" title="Sticky Notes" action={<button className="primary" onClick={create}><Plus size={16} /> New note</button>} />
      <div className="toolbar"><label className="search"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search notes" /></label></div>
      <div className="note-canvas">{notes.filter(n => n.text.toLowerCase().includes(search.toLowerCase())).map(note => <motion.div drag dragMomentum={false} key={note.id} className="sticky" style={{ left: note.x, top: note.y, width: note.w, height: note.h, background: note.color }} onDragEnd={(_, info) => update(note.id, { x: note.x + info.offset.x, y: note.y + info.offset.y })} onPointerUp={e => update(note.id, { w: e.currentTarget.offsetWidth, h: e.currentTarget.offsetHeight })}><div className="sticky-tools"><button className={note.pinned ? 'pinned' : ''} onClick={() => update(note.id, { pinned: !note.pinned })} aria-label="Pin note"><Pin size={14} /></button><button onClick={() => setNotes(old => old.filter(n => n.id !== note.id))} aria-label="Delete note"><Trash2 size={14} /></button></div><textarea value={note.text} onChange={e => update(note.id, { text: e.target.value })} /><div className="color-dots">{['#d8c69b', '#b7c7b0', '#b7bdd0', '#d8b3ac'].map(c => <button key={c} style={{ background: c }} onClick={() => update(note.id, { color: c })} aria-label={`Set ${c}`} />)}</div></motion.div>)}</div>
    </>
  }

  function JournalPage({ entries, setEntries }) {
    const [selected, setSelected] = useState(entries[0]?.id)
    const [search, setSearch] = useState('')
    const selectedEntry = entries.find(e => e.id === selected) || entries[0]
    const create = () => {
      const item = { id: Date.now(), date: new Date().toISOString().slice(0, 16), mood: 'Quiet', title: 'Untitled entry', body: '' }
      setEntries(old => [item, ...old]); setSelected(item.id)
    }
    const update = (patch) => setEntries(old => old.map(e => e.id === selectedEntry.id ? { ...e, ...patch } : e))
    const visible = entries.filter(e => `${e.title} ${e.body}`.toLowerCase().includes(search.toLowerCase()))
    return <>
      <PageHeading eyebrow="A PLACE FOR THOUGHTS" title="My Journal" action={<button className="primary" onClick={create}><Plus size={16} /> New entry</button>} />
      <div className="journal-layout"><aside className="entry-list"><label className="search"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search entries" /></label>{visible.map(entry => <button key={entry.id} className={entry.id === selected ? 'active' : ''} onClick={() => setSelected(entry.id)}><small>{new Date(entry.date).toLocaleDateString([], { month: 'short', day: 'numeric' })} · {entry.mood}</small><b>{entry.title}</b><span>{entry.body.slice(0, 70)}</span></button>)}</aside><article className="journal-editor">{selectedEntry ? <><input className="journal-title" value={selectedEntry.title} onChange={e => update({ title: e.target.value })} /><div className="journal-meta"><input type="datetime-local" value={selectedEntry.date} onChange={e => update({ date: e.target.value })} /><select value={selectedEntry.mood} onChange={e => update({ mood: e.target.value })}><option>Calm</option><option>Quiet</option><option>Joyful</option><option>Reflective</option><option>Heavy</option></select><button onClick={() => { setEntries(old => old.filter(e => e.id !== selectedEntry.id)); setSelected(entries.find(e => e.id !== selectedEntry.id)?.id) }}><Trash2 size={15} /></button></div><textarea value={selectedEntry.body} onChange={e => update({ body: e.target.value })} placeholder="Write what is on your mind..." /></> : <div className="empty">Create an entry to begin.</div>}</article></div>
    </>
  }

  function MusicPage() {
    const [playing, setPlaying] = useState(false)
    const [track, setTrack] = useState(0)
    const [volume, setVolume] = useState(55)
    const [progress, setProgress] = useState(0)
    const [currentTime, setCurrentTime] = useState(0)
    const [duration, setDuration] = useState(0)
    const [uploads, setUploads] = useState([])
    const [ambient, setAmbient] = useState({ Rain: 42, Fireplace: 18, Wind: 0, Birds: 12 })
    const audioRef = useRef(null)
    const shouldAutoPlay = useRef(false)
    const tracks = [...musicTracks, ...uploads]
    const activeTrack = tracks[track] || tracks[0]

    useEffect(() => () => uploads.forEach(item => URL.revokeObjectURL(item.url)), [uploads])
    useEffect(() => { if (audioRef.current) audioRef.current.volume = volume / 100 }, [volume])
    useEffect(() => {
      const audio = audioRef.current
      if (!audio) return
      setProgress(0)
      setCurrentTime(0)
      setDuration(0)
      audio.load()
      if (shouldAutoPlay.current) {
        audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
        shouldAutoPlay.current = false
      } else {
        setPlaying(false)
      }
    }, [track])

    const togglePlayback = async () => {
      const audio = audioRef.current
      if (!audio) return
      if (playing) {
        audio.pause()
        setPlaying(false)
      } else {
        try {
          await audio.play()
          setPlaying(true)
        } catch {
          setPlaying(false)
        }
      }
    }

    const addFiles = (event) => {
      const files = Array.from(event.target.files || []).filter(file => file.type.startsWith('audio/'))
      if (!files.length) return
      setUploads(old => [...old, ...files.map(file => ({ name: file.name.replace(/\.[^.]+$/, ''), artist: 'Your uploaded audio', url: URL.createObjectURL(file) }))])
    }

    const changeTrack = (next) => {
      shouldAutoPlay.current = playing
      setTrack((next + tracks.length) % tracks.length)
    }

    const selectTrack = (next) => {
      shouldAutoPlay.current = true
      setTrack(next)
    }

    const formatTime = (seconds) => {
      if (!Number.isFinite(seconds)) return '0:00'
      const minutes = Math.floor(seconds / 60)
      const remainder = Math.floor(seconds % 60)
      return `${minutes}:${remainder.toString().padStart(2, '0')}`
    }

    return <>
      <PageHeading eyebrow="SOUND ROOM" title="Music" action={<label className="secondary upload"><Upload size={15} /> Upload audio<input type="file" accept="audio/*" multiple onChange={addFiles} /></label>} />
      <div className="music-layout"><section className="player">
        <audio ref={audioRef} src={activeTrack.url} preload="metadata" onLoadedMetadata={e => setDuration(e.currentTarget.duration)} onEnded={() => changeTrack(track + 1)} onTimeUpdate={e => { setCurrentTime(e.currentTarget.currentTime); setProgress(e.currentTarget.duration ? e.currentTarget.currentTime / e.currentTarget.duration * 100 : 0) }} />
        <div className="album-art"><div className="album-ring" /><Moon size={54} /></div>
        <div className="track-meta"><p>NOW PLAYING</p><h2>{activeTrack.name}</h2><span>{activeTrack.artist}</span></div>
        <div className="seek"><span>{formatTime(currentTime)}</span><input type="range" value={progress} onChange={e => { const next = Number(e.target.value); setProgress(next); if (audioRef.current?.duration) { const nextTime = audioRef.current.duration * next / 100; audioRef.current.currentTime = nextTime; setCurrentTime(nextTime) } }} /><span>{formatTime(duration)}</span></div>
        <div className="player-controls"><button onClick={() => changeTrack(track - 1)} aria-label="Previous track"><ArrowLeft /></button><button className="play" onClick={togglePlayback} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause fill="currentColor" /> : <span className="play-shape" />}</button><button onClick={() => changeTrack(track + 1)} aria-label="Next track"><ArrowRight /></button></div>
        <div className="volume"><SlidersHorizontal size={15} /><input type="range" value={volume} onChange={e => setVolume(Number(e.target.value))} aria-label="Music volume" /></div>
      </section><section className="mixer"><div className="section-title"><h3>Library</h3><span>{tracks.length} tracks</span></div><div className="track-list">{tracks.map((item, index) => <button key={`${item.name}-${index}`} className={index === track ? 'active' : ''} onClick={() => selectTrack(index)}><span className="track-number">{index === track && playing ? <Pause size={13} /> : index + 1}</span><span><b>{item.name}</b><small>{item.artist}</small></span></button>)}</div><div className="section-title ambient-title"><h3>Ambient sounds</h3><span>Independent levels</span></div>{Object.entries(ambient).map(([name, value]) => <div className="sound-row" key={name}><button className={value ? 'on' : ''} onClick={() => setAmbient(old => ({ ...old, [name]: old[name] ? 0 : 40 }))}><span /></button><b>{name}</b><input type="range" value={value} onChange={e => setAmbient(old => ({ ...old, [name]: Number(e.target.value) }))} /><small>{value}%</small></div>)}</section></div>
    </>
  }

  function CustomizePage({ themeId, setThemeId, themes }) {
    const [settings, setSettings] = usePersisted('vibe-customization', { format: '24', date: 'Full date', blur: 8, brightness: 72, motion: 'Subtle', greeting: true })
    const patch = (key, value) => setSettings(old => ({ ...old, [key]: value }))
    return <>
      <PageHeading eyebrow="MAKE IT YOURS" title="Customize" action={<button className="secondary" onClick={() => setSettings({ format: '24', date: 'Full date', blur: 8, brightness: 72, motion: 'Subtle', greeting: true })}><RotateCcw size={15} /> Reset defaults</button>} />
      <div className="custom-grid"><section><h3>Clock & greeting</h3><label>Time format<select value={settings.format} onChange={e => patch('format', e.target.value)}><option value="12">12-hour</option><option value="24">24-hour</option></select></label><label>Date format<select value={settings.date} onChange={e => patch('date', e.target.value)}><option>Full date</option><option>Month & day</option><option>Weekday</option></select></label><label className="toggle-row"><span>Personal greeting</span><input type="checkbox" checked={settings.greeting} onChange={e => patch('greeting', e.target.checked)} /></label></section><section><h3>Scene</h3><label>Animation intensity<select value={settings.motion} onChange={e => patch('motion', e.target.value)}><option>Still</option><option>Subtle</option><option>Immersive</option></select></label><label>Background blur <span>{settings.blur}px</span><input type="range" min="0" max="20" value={settings.blur} onChange={e => patch('blur', Number(e.target.value))} /></label><label>Brightness <span>{settings.brightness}%</span><input type="range" min="30" max="100" value={settings.brightness} onChange={e => patch('brightness', Number(e.target.value))} /></label></section><section className="theme-chooser"><h3>Active theme</h3>{themes.map(t => <button key={t.id} className={themeId === t.id ? 'active' : ''} onClick={() => setThemeId(t.id)} style={{ backgroundImage: `url(${t.image})` }}><span>{t.name}</span></button>)}</section></div>
    </>
  }

  function SettingsPage({ exportData }) {
    const [confirm, setConfirm] = useState(false)
    const reset = () => { localStorage.clear(); location.reload() }
    const importData = (e) => {
      const file = e.target.files[0]; if (!file) return
      const reader = new FileReader()
      reader.onload = () => { try { const data = JSON.parse(reader.result); Object.entries(data).forEach(([key, value]) => localStorage.setItem(`vibe-${key === 'themeId' ? 'theme' : key}`, JSON.stringify(value))); location.reload() } catch { alert('This file could not be read.') } }
      reader.readAsText(file)
    }
    return <>
      <PageHeading eyebrow="PREFERENCES" title="Settings" />
      <div className="settings-layout"><section><h3>General</h3><label>Name<input defaultValue="Tyrell" /></label><label>Start page<select defaultValue="Home"><option>Home</option><option>Explore Themes</option><option>My Journal</option></select></label></section><section><h3>Data management</h3><p>Keep an offline copy of your books, notes, journal, and theme preferences.</p><div className="settings-actions"><button className="secondary" onClick={exportData}><Download size={15} /> Export JSON</button><label className="secondary upload"><Upload size={15} /> Import JSON<input type="file" accept=".json,application/json" onChange={importData} /></label><button className="danger" onClick={() => setConfirm(true)}>Reset application</button></div></section></div>
      <AnimatePresence>{confirm && <Modal title="Reset VIBE DESK?" onClose={() => setConfirm(false)}><p className="confirm-text">This clears all locally saved books, notes, journal entries, and preferences.</p><div className="confirm-actions"><button className="secondary" onClick={() => setConfirm(false)}>Cancel</button><button className="danger" onClick={reset}>Reset everything</button></div></Modal>}</AnimatePresence>
    </>
  }

  function Modal({ title, onClose, children }) {
    return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><motion.div className="modal" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}><div className="modal-head"><h2>{title}</h2><button onClick={onClose}><X size={18} /></button></div>{children}</motion.div></motion.div>
  }

  function VibeMode({ theme, themeId, setThemeId, themes, books, notes, now, onClose }) {
    const [controls, setControls] = useState(true)
    const [playing, setPlaying] = useState(false)
    const [track, setTrack] = useState(0)
    const [volume, setVolume] = useState(45)
    const [muted, setMuted] = useState(false)
    const audioRef = useRef(null)
    const shouldAutoPlay = useRef(false)
    const timer = useRef()
    const activeTrack = musicTracks[track]
    const toggleFullscreen = () => {
      if (document.fullscreenElement) document.exitFullscreen()
      else document.documentElement.requestFullscreen?.()
    }
    const togglePlayback = async () => {
      const audio = audioRef.current
      if (!audio) return
      if (playing) {
        audio.pause()
        setPlaying(false)
      } else {
        try {
          await audio.play()
          setPlaying(true)
        } catch {
          setPlaying(false)
        }
      }
    }
    const changeTrack = (next, autoplay = playing) => {
      shouldAutoPlay.current = autoplay
      setTrack((next + musicTracks.length) % musicTracks.length)
    }
    useEffect(() => {
      if (audioRef.current) audioRef.current.volume = muted ? 0 : volume / 100
    }, [volume, muted])
    useEffect(() => {
      const audio = audioRef.current
      if (!audio) return
      audio.load()
      if (shouldAutoPlay.current) {
        audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
        shouldAutoPlay.current = false
      } else {
        setPlaying(false)
      }
    }, [track])
    useEffect(() => {
      const move = () => { setControls(true); clearTimeout(timer.current); timer.current = setTimeout(() => setControls(false), 2200) }
      const onKey = (event) => {
        if (event.key.toLowerCase() === 'm') setMuted(value => !value)
        if (event.key.toLowerCase() === 'f') toggleFullscreen()
      }
      window.addEventListener('mousemove', move)
      window.addEventListener('keydown', onKey)
      return () => { window.removeEventListener('mousemove', move); window.removeEventListener('keydown', onKey); clearTimeout(timer.current) }
    }, [])
    const reading = books.find(b => b.status === 'Currently Reading')
    const selectedNote = notes.find(n => n.pinned) || notes[0]
    return <motion.div className="vibe-mode" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ backgroundImage: `linear-gradient(rgba(8,10,12,.18), rgba(8,10,12,.42)), url(${theme.image})` }}>
      <audio ref={audioRef} src={activeTrack.url} preload="metadata" onEnded={() => changeTrack(track + 1, true)} />
      <SceneEffects scene={theme.scene} />
      <div className="vibe-clock"><strong>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</strong><p>{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</p></div>
      {reading && <motion.div className="vibe-book" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}><img src={reading.cover} alt="" /><div><small>CURRENTLY READING</small><h3>{reading.title}</h3><div className="progress"><i style={{ width: `${reading.page / reading.total * 100}%` }} /></div></div></motion.div>}
      {selectedNote && <motion.div className="vibe-note" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} style={{ background: selectedNote.color }}><Pin size={14} /><p>{selectedNote.text}</p></motion.div>}
      <motion.div className="vibe-music" initial={{ x: '-50%', y: 18, opacity: 0 }} animate={{ x: '-50%', y: 0, opacity: 1 }}>
        <motion.div className="vibe-record" animate={{ rotate: playing ? 360 : 0 }} transition={{ duration: 7, repeat: playing ? Infinity : 0, ease: 'linear' }}><Music2 size={17} /></motion.div>
        <div className="vibe-track"><b>{activeTrack.name}</b><small>{activeTrack.artist}</small></div>
        <div className={`vibe-wave ${playing ? 'playing' : ''}`} aria-hidden="true">{[0, 1, 2, 3, 4].map(bar => <motion.i key={bar} animate={playing ? { scaleY: [0.35, 1, 0.45, 0.8, 0.35] } : { scaleY: 0.2 }} transition={playing ? { duration: 0.9, repeat: Infinity, delay: bar * 0.12, ease: 'easeInOut' } : { duration: 0.2 }} />)}</div>
        <div className="vibe-music-actions">
          <button onClick={() => changeTrack(track - 1)} aria-label="Previous track"><SkipBack size={15} /></button>
          <button className="vibe-play" onClick={togglePlayback} aria-label={playing ? 'Pause music' : 'Play music'}>{playing ? <Pause size={15} fill="currentColor" /> : <span className="play-shape" />}</button>
          <button onClick={() => changeTrack(track + 1)} aria-label="Next track"><SkipForward size={15} /></button>
        </div>
        <input className="vibe-volume" type="range" min="0" max="100" value={volume} aria-label="Music volume" onChange={e => { setVolume(Number(e.target.value)); setMuted(false) }} />
        <button className="vibe-mute" onClick={() => setMuted(value => !value)} aria-label={muted ? 'Unmute music' : 'Mute music'}>{muted ? <VolumeX size={15} /> : <Volume2 size={15} />}</button>
      </motion.div>
      <motion.div className={`vibe-controls ${controls ? 'visible' : ''}`} animate={{ opacity: controls ? 1 : 0 }}><button onClick={onClose}><ArrowLeft size={16} /> Exit Vibe</button><div><button onClick={toggleFullscreen} aria-label="Fullscreen"><Expand size={16} /></button></div><select value={themeId} onChange={e => setThemeId(e.target.value)} aria-label="Scene">{themes.map(t => <option value={t.id} key={t.id}>{t.name}</option>)}</select></motion.div>
    </motion.div>
  }

  function SceneEffects({ scene }) {
    const particles = useMemo(() => Array.from({ length: scene === 'stars' ? 22 : 16 }, (_, i) => ({ id: i, left: (i * 37) % 100, delay: (i % 7) * .6, duration: 7 + (i % 5) })), [scene])
    return <div className={`scene-effects ${scene}`}>{particles.map(p => <i key={p.id} style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s` }} />)}</div>
  }

  export default App
