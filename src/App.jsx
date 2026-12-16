  import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
  import { motion, AnimatePresence } from 'framer-motion'
  import {
    ArrowLeft, ArrowRight, BookOpen, Check,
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

  const defaultCustomization = { format: '24', date: 'Full date', blur: 8, brightness: 72, motion: 'Subtle', greeting: true }
  const formatClock = (date, format) => date.toLocaleTimeString([], {
    hour: format === '24' ? '2-digit' : 'numeric',
    minute: '2-digit',
    hour12: format === '12',
  })
  const formatCalendarDate = (date, format) => {
    if (format === 'Weekday') return date.toLocaleDateString([], { weekday: 'long' })
    if (format === 'Month & day') return date.toLocaleDateString([], { month: 'long', day: 'numeric' })
    return date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
  }

  const startsWithBytes = (bytes, signature, offset = 0) => signature.every((byte, index) => bytes[offset + index] === byte)
  const hasValidImageData = async file => {
    const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer())
    const type = file.type.toLowerCase()
    const signatureMatches = type === 'image/jpeg' ? startsWithBytes(bytes, [0xff, 0xd8, 0xff])
      : type === 'image/png' ? startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
        : type === 'image/gif' ? startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38])
          : type === 'image/webp' ? startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWithBytes(bytes, [0x57, 0x45, 0x42, 0x50], 8)
            : type === 'image/avif' ? startsWithBytes(bytes, [0x66, 0x74, 0x79, 0x70], 4) && (new TextDecoder().decode(bytes.slice(8, 12)) === 'avif' || new TextDecoder().decode(bytes.slice(8, 12)) === 'avis')
              : false
    if (!signatureMatches) return false
    try {
      const bitmap = await createImageBitmap(file)
      bitmap.close()
      return true
    } catch {
      return false
    }
  }
  const hasValidAudioData = async file => {
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
    const type = file.type.toLowerCase()
    const mp3 = startsWithBytes(bytes, [0x49, 0x44, 0x33]) || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
    const wav = startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWithBytes(bytes, [0x57, 0x41, 0x56, 0x45], 8)
    const ogg = startsWithBytes(bytes, [0x4f, 0x67, 0x67, 0x53])
    const mp4 = startsWithBytes(bytes, [0x66, 0x74, 0x79, 0x70], 4)
    const flac = startsWithBytes(bytes, [0x66, 0x4c, 0x61, 0x43])
    const webm = startsWithBytes(bytes, [0x1a, 0x45, 0xdf, 0xa3])
    const aac = bytes[0] === 0xff && (bytes[1] & 0xf6) === 0xf0
    const signatures = {
      'audio/mpeg': mp3, 'audio/mp3': mp3,
      'audio/wav': wav, 'audio/x-wav': wav,
      'audio/ogg': ogg, 'audio/opus': ogg || webm,
      'audio/mp4': mp4, 'audio/x-m4a': mp4,
      'audio/aac': aac, 'audio/flac': flac, 'audio/webm': webm,
    }
    return file.size > 0 && signatures[type] === true
  }

  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  const isSafeCover = value => typeof value === 'string'
    && value.length <= 8_000_000
    && (/^https:\/\//i.test(value) || /^data:image\/(?:jpeg|png|webp|gif|avif);base64,/i.test(value))
  const isValidExport = data => {
    const allowedKeys = ['books', 'notes', 'entries', 'themeId', 'favorites']
    if (!isRecord(data) || !Object.keys(data).length || Object.keys(data).some(key => !allowedKeys.includes(key))) return false
    if ('themeId' in data && !themes.some(theme => theme.id === data.themeId)) return false
    if ('favorites' in data && (!Array.isArray(data.favorites) || data.favorites.length > themes.length || data.favorites.some(id => !themes.some(theme => theme.id === id)))) return false
    if ('books' in data && (!Array.isArray(data.books) || data.books.length > 500 || data.books.some(book =>
      !isRecord(book)
      || !(typeof book.id === 'string' || (typeof book.id === 'number' && Number.isFinite(book.id)))
      || typeof book.title !== 'string' || book.title.length > 300
      || typeof book.author !== 'string' || book.author.length > 300
      || !Number.isInteger(book.page) || book.page < 0
      || !Number.isInteger(book.total) || book.total < 1 || book.page > book.total
      || !['Want to Read', 'Currently Reading', 'Finished'].includes(book.status)
      || !isSafeCover(book.cover)
      || (book.notes !== undefined && (typeof book.notes !== 'string' || book.notes.length > 10_000))
    ))) return false
    if ('notes' in data && (!Array.isArray(data.notes) || data.notes.length > 1000 || data.notes.some(note =>
      !isRecord(note)
      || !(typeof note.id === 'string' || (typeof note.id === 'number' && Number.isFinite(note.id)))
      || typeof note.text !== 'string' || note.text.length > 10_000
      || typeof note.color !== 'string' || !/^#[\da-f]{6}$/i.test(note.color)
      || !Number.isFinite(note.x) || !Number.isFinite(note.y)
      || !Number.isFinite(note.w) || note.w < 100 || note.w > 2000
      || !Number.isFinite(note.h) || note.h < 100 || note.h > 2000
      || typeof note.pinned !== 'boolean'
    ))) return false
    if ('entries' in data && (!Array.isArray(data.entries) || data.entries.length > 5000 || data.entries.some(entry =>
      !isRecord(entry)
      || !(typeof entry.id === 'string' || (typeof entry.id === 'number' && Number.isFinite(entry.id)))
      || typeof entry.date !== 'string' || !Number.isFinite(Date.parse(entry.date))
      || typeof entry.mood !== 'string' || entry.mood.length > 80
      || typeof entry.title !== 'string' || entry.title.length > 500
      || typeof entry.body !== 'string' || entry.body.length > 100_000
    ))) return false
    return true
  }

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
    const [customization, setCustomization] = usePersisted('vibe-customization', defaultCustomization)
    const [vibe, setVibe] = useState(false)
    const [preview, setPreview] = useState(null)
    const [navOpen, setNavOpen] = useState(false)
    const [now, setNow] = useState(new Date())
    const [audioUploads, setAudioUploads] = useState([])
    const [track, setTrack] = useState(0)
    const [playing, setPlaying] = useState(false)
    const [volume, setVolume] = useState(55)
    const [muted, setMuted] = useState(false)
    const [progress, setProgress] = useState(0)
    const [currentTime, setCurrentTime] = useState(0)
    const [duration, setDuration] = useState(0)
    const [playbackError, setPlaybackError] = useState('')
    const audioRef = useRef(null)
    const audioUrlsRef = useRef(new Set())
    const shouldAutoPlay = useRef(false)
    const tracks = [...musicTracks, ...audioUploads]
    const activeTrack = tracks[track] || tracks[0]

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

    useEffect(() => {
      const audio = audioRef.current
      if (!audio) return
      audio.load()
      setProgress(0)
      setCurrentTime(0)
      setDuration(0)
      setPlaybackError('')
      if (shouldAutoPlay.current) {
        audio.play().then(() => setPlaying(true)).catch(error => {
          console.error('Could not play the selected track', error)
          setPlaybackError('This track could not be played. Try another one.')
          setPlaying(false)
        })
        shouldAutoPlay.current = false
      } else {
        audio.pause()
        setPlaying(false)
      }
    }, [activeTrack.url])

    useEffect(() => {
      if (audioRef.current) audioRef.current.volume = muted ? 0 : volume / 100
    }, [volume, muted])

    useEffect(() => () => {
      audioRef.current?.pause()
      audioUrlsRef.current.forEach(url => URL.revokeObjectURL(url))
    }, [])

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

    const togglePlayback = async () => {
      const audio = audioRef.current
      if (!audio) return
      if (playing) {
        audio.pause()
        setPlaying(false)
      } else {
        try {
          await audio.play()
          setPlaybackError('')
          setPlaying(true)
        } catch (error) {
          console.error('Could not start audio playback', error)
          setPlaybackError('Audio playback failed. Try another track.')
          setPlaying(false)
        }
      }
    }

    const changeTrack = (next, autoplay = playing) => {
      shouldAutoPlay.current = autoplay
      setTrack((next + tracks.length) % tracks.length)
    }

    const selectTrack = (next) => {
      shouldAutoPlay.current = true
      setTrack(next)
    }

    const addAudioFiles = (files) => {
      const items = files.map(file => {
        const url = URL.createObjectURL(file)
        audioUrlsRef.current.add(url)
        return { name: file.name.replace(/\.[^.]+$/, ''), artist: 'Your uploaded audio', url }
      })
      setAudioUploads(old => [...old, ...items])
    }

    const seek = (value) => {
      const next = Number(value)
      setProgress(next)
      if (audioRef.current?.duration) {
        const nextTime = audioRef.current.duration * next / 100
        audioRef.current.currentTime = nextTime
        setCurrentTime(nextTime)
      }
    }

    const musicPlayer = {
      activeTrack, tracks, track, playing, volume, muted, progress, currentTime,
      duration, playbackError, togglePlayback, changeTrack, selectTrack, setVolume,
      setMuted, seek,
    }

    const exportData = () => {
      const blob = new Blob([JSON.stringify({ books, notes, entries, themeId, favorites }, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = 'vibe-desk-export.json'; a.click()
      URL.revokeObjectURL(url)
    }

    return (
      <div className="app-shell" style={{ '--accent': currentTheme.accent }}>
        <audio
          ref={audioRef}
          src={activeTrack.url}
          preload="metadata"
          onLoadedMetadata={event => setDuration(event.currentTarget.duration)}
          onTimeUpdate={event => {
            const audio = event.currentTarget
            setCurrentTime(audio.currentTime)
            setProgress(audio.duration ? audio.currentTime / audio.duration * 100 : 0)
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => changeTrack(track + 1, true)}
          onError={() => {
            setPlaying(false)
            setPlaybackError('This track could not be loaded. Try another one.')
          }}
          aria-hidden="true"
          tabIndex={-1}
          style={{ display: 'none' }}
        />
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
        </aside>

        {navOpen && <button className="nav-backdrop" aria-label="Close navigation" onClick={() => setNavOpen(false)} />}
        <header className="mobile-header">
          <button onClick={() => setNavOpen(true)} aria-label="Open navigation"><Menu /></button>
          <span>VIBE DESK</span><button onClick={enterVibe} aria-label="Enter Vibe Mode"><Sparkles /></button>
        </header>

        <main className="workspace">
          <AnimatePresence mode="wait">
            <motion.section key={active} className="page" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.22 }}>
              {active === 'home' && <HomePage theme={currentTheme} themes={themes} favorites={favorites} books={books} notes={notes} now={now} customization={customization} setActive={setActive} />}
              {active === 'themes' && <ThemesPage themes={themes} favorites={favorites} toggleFavorite={toggleFavorite} themeId={themeId} setThemeId={setThemeId} setPreview={setPreview} />}
              {active === 'books' && <BooksPage books={books} setBooks={setBooks} />}
              {active === 'notes' && <NotesPage notes={notes} setNotes={setNotes} />}
              {active === 'journal' && <JournalPage entries={entries} setEntries={setEntries} />}
              {active === 'music' && <MusicPage player={musicPlayer} addAudioFiles={addAudioFiles} />}
              {active === 'customize' && <CustomizePage themeId={themeId} setThemeId={setThemeId} themes={themes} settings={customization} setSettings={setCustomization} />}
              {active === 'settings' && <SettingsPage exportData={exportData} />}
            </motion.section>
          </AnimatePresence>
        </main>

        <AnimatePresence>{preview && <ThemePreview theme={preview} onClose={() => setPreview(null)} onApply={() => { setThemeId(preview.id); setPreview(null); setActive('themes') }} />}</AnimatePresence>
        <AnimatePresence>{vibe && <VibeMode theme={currentTheme} themeId={themeId} setThemeId={setThemeId} themes={themes} books={books} notes={notes} now={now} customization={customization} player={musicPlayer} onClose={() => setVibe(false)} />}</AnimatePresence>
      </div>
    )
  }

  function PageHeading({ eyebrow, title, action }) {
    return <div className="page-heading"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1></div>{action}</div>
  }

  function HomePage({ theme, themes, favorites, books, notes, now, customization, setActive }) {
    const reading = books.find(b => b.status === 'Currently Reading') || books[0]
    const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'
    return (
      <>
        <PageHeading eyebrow={formatCalendarDate(now, customization.date)} title={customization.greeting ? `${greeting}, Tyrell.` : 'Your quiet space.'} />
        <div className={`home-grid ${notes.length ? '' : 'without-notes'}`}>
          <motion.div className="hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(18,19,22,.72), rgba(18,19,22,.08)), url(${theme.image})` }} whileHover={{ scale: 1.002 }}>
            <div className="hero-content"><p>{theme.eyebrow}</p><h2>{theme.name}</h2><div className="hero-actions"><button className="primary" onClick={() => setActive('themes')}>Explore themes <ArrowRight size={15} /></button></div></div>
          </motion.div>
          <div className="clock-card"><Clock3 size={17} /><div><strong>{formatClock(now, customization.format)}</strong><span>{formatCalendarDate(now, customization.date)}</span></div></div>
          <section className="home-section"><div className="section-title"><h3>Favorite places</h3><button onClick={() => setActive('themes')}>View all</button></div><div className="favorite-row">{favorites.slice(0, 3).map(id => { const t = themes.find(x => x.id === id); return t && <button className="favorite-place" key={id} style={{ backgroundImage: `url(${t.image})` }} onClick={() => setActive('themes')}><span>{t.name}</span></button> })}</div></section>
          <section className="reading-card"><div className="section-title"><h3>Currently reading</h3><button onClick={() => setActive('books')}>Library</button></div>{reading && <div className="reading-row"><img src={reading.cover} alt="" /><div><span>{reading.author}</span><h3>{reading.title}</h3><div className="progress"><i style={{ width: `${reading.page / reading.total * 100}%` }} /></div><small>{Math.round(reading.page / reading.total * 100)}% · page {reading.page}</small></div></div>}</section>
          {notes.length > 0 && <section className="notes-preview"><div className="section-title"><h3>Recent notes</h3><button onClick={() => setActive('notes')}>Open canvas</button></div><div className="mini-note-row">{notes.slice(0, 2).map(note => <div key={note.id} style={{ background: note.color }}><Pin size={13} /><p>{note.text}</p></div>)}</div></section>}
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
    const [coverError, setCoverError] = useState('')
    const filtered = books.filter(b => `${b.title} ${b.author}`.toLowerCase().includes(search.toLowerCase()))
    const uploadCover = async (event) => {
      const input = event.currentTarget
      const file = input.files?.[0]
      input.value = ''
      if (!file) return
      const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])
      if (!allowedTypes.has(file.type.toLowerCase()) || file.size === 0 || file.size > 8 * 1024 * 1024) {
        setCoverError('Choose a supported image under 8 MB.')
        return
      }
      if (!await hasValidImageData(file)) {
        setCoverError('This image file could not be verified.')
        return
      }
      const reader = new FileReader()
      reader.onerror = () => setCoverError('The image could not be read.')
      reader.onload = () => {
        if (typeof reader.result !== 'string') {
          setCoverError('The image could not be read.')
          return
        }
        setCoverError('')
        setEditing(old => ({ ...old, cover: reader.result }))
      }
      reader.readAsDataURL(file)
    }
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
      <AnimatePresence>{editing && <Modal title={editing.id ? 'Edit book' : 'Add a book'} onClose={() => { setEditing(null); setCoverError('') }}><form className="form-grid" onSubmit={save}><label>Title<input name="title" defaultValue={editing.title || ''} required /></label><label>Author<input name="author" defaultValue={editing.author || ''} required /></label><label>Status<select name="status" defaultValue={editing.status || 'Want to Read'}><option>Want to Read</option><option>Currently Reading</option><option>Finished</option></select></label><label>Current page<input name="page" type="number" min="0" defaultValue={editing.page || 0} /></label><label>Total pages<input name="total" type="number" min="1" defaultValue={editing.total || 1} /></label><label className="wide">Cover image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={uploadCover} /></label>{coverError && <p className="form-error wide" role="alert">{coverError}</p>}<label className="wide">Personal notes<textarea name="notes" defaultValue={editing.notes || ''} /></label><button className="primary wide" type="submit">Save book</button></form></Modal>}</AnimatePresence>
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

  function MusicPage({ player, addAudioFiles }) {
    const [uploadError, setUploadError] = useState('')
    const { activeTrack, tracks, track, playing, volume, muted, progress, currentTime, duration, playbackError } = player
    const formatTime = seconds => {
      if (!Number.isFinite(seconds)) return '0:00'
      return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`
    }

    const addFiles = async (event) => {
      const input = event.currentTarget
      const files = Array.from(input.files || [])
      input.value = ''
      const allowedTypes = new Set(['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/mp4', 'audio/aac', 'audio/flac', 'audio/webm', 'audio/opus', 'audio/x-m4a'])
      const valid = []
      for (const file of files) {
        if (allowedTypes.has(file.type.toLowerCase()) && file.size <= 50 * 1024 * 1024 && await hasValidAudioData(file)) valid.push(file)
      }
      const overLimit = tracks.length - musicTracks.length + valid.length > 20
      if (valid.length !== files.length || overLimit) {
        setUploadError(overLimit
          ? 'You can add up to 20 audio files per session.'
          : 'Choose supported audio files under 50 MB each.')
      } else {
        setUploadError('')
      }
      if (valid.length && !overLimit) addAudioFiles(valid)
      event.target.value = ''
    }

    return <>
      <PageHeading eyebrow="SOUND ROOM" title="Music" action={<label className="secondary upload"><Upload size={15} /> Upload audio<input type="file" accept="audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/ogg,audio/mp4,audio/aac,audio/flac,audio/webm,audio/opus,audio/x-m4a" multiple onChange={addFiles} /></label>} />
      {uploadError && <p className="form-error" role="alert">{uploadError}</p>}
      {playbackError && <p className="form-error" role="status">{playbackError}</p>}
      <div className="music-layout"><section className="player">
        <div className="album-art"><div className="album-ring" /><Moon size={54} /></div>
        <div className="track-meta"><p>NOW PLAYING</p><h2>{activeTrack.name}</h2><span>{activeTrack.artist}</span></div>
        <div className="seek"><span>{formatTime(currentTime)}</span><input type="range" min="0" max="100" value={progress} aria-label="Track position" onChange={event => player.seek(event.target.value)} /><span>{formatTime(duration)}</span></div>
        <div className="player-controls"><button onClick={() => player.changeTrack(track - 1)} aria-label="Previous track"><ArrowLeft /></button><button className="play" onClick={player.togglePlayback} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause fill="currentColor" /> : <span className="play-shape" />}</button><button onClick={() => player.changeTrack(track + 1)} aria-label="Next track"><ArrowRight /></button></div>
        <div className="volume"><SlidersHorizontal size={15} /><input type="range" min="0" max="100" value={volume} onChange={event => { player.setVolume(Number(event.target.value)); player.setMuted(false) }} aria-label="Music volume" /><button onClick={() => player.setMuted(value => !value)} aria-label={muted ? 'Unmute music' : 'Mute music'}>{muted ? <VolumeX size={15} /> : <Volume2 size={15} />}</button></div>
      </section><section className="mixer"><div className="section-title"><h3>Library</h3><span>{tracks.length} tracks</span></div><div className="track-list">{tracks.map((item, index) => <button key={`${item.name}-${index}`} className={index === track ? 'active' : ''} onClick={() => player.selectTrack(index)}><span className="track-number">{index === track && playing ? <Pause size={13} /> : index + 1}</span><span><b>{item.name}</b><small>{item.artist}</small></span></button>)}</div></section></div>
    </>
  }

  function CustomizePage({ themeId, setThemeId, themes, settings, setSettings }) {
    const patch = (key, value) => setSettings(old => ({ ...old, [key]: value }))
    return <>
      <PageHeading eyebrow="MAKE IT YOURS" title="Customize" action={<button className="secondary" onClick={() => setSettings({ format: '24', date: 'Full date', blur: 8, brightness: 72, motion: 'Subtle', greeting: true })}><RotateCcw size={15} /> Reset defaults</button>} />
      <div className="custom-grid"><section><h3>Clock & greeting</h3><label>Time format<select value={settings.format} onChange={e => patch('format', e.target.value)}><option value="12">12-hour</option><option value="24">24-hour</option></select></label><label>Date format<select value={settings.date} onChange={e => patch('date', e.target.value)}><option>Full date</option><option>Month & day</option><option>Weekday</option></select></label><label className="toggle-row"><span>Personal greeting</span><input type="checkbox" checked={settings.greeting} onChange={e => patch('greeting', e.target.checked)} /></label></section><section><h3>Scene</h3><label>Animation intensity<select value={settings.motion} onChange={e => patch('motion', e.target.value)}><option>Still</option><option>Subtle</option><option>Immersive</option></select></label><label>Background blur <span>{settings.blur}px</span><input type="range" min="0" max="20" value={settings.blur} onChange={e => patch('blur', Number(e.target.value))} /></label><label>Brightness <span>{settings.brightness}%</span><input type="range" min="30" max="100" value={settings.brightness} onChange={e => patch('brightness', Number(e.target.value))} /></label></section><section className="theme-chooser"><h3>Active theme</h3>{themes.map(t => <button key={t.id} className={themeId === t.id ? 'active' : ''} onClick={() => setThemeId(t.id)} style={{ backgroundImage: `url(${t.image})` }}><span>{t.name}</span></button>)}</section></div>
    </>
  }

  function SettingsPage({ exportData }) {
    const [confirm, setConfirm] = useState(false)
    const [importError, setImportError] = useState('')
    const reset = () => {
      Object.keys(localStorage).filter(key => key.startsWith('vibe-')).forEach(key => localStorage.removeItem(key))
      location.reload()
    }
    const importData = (e) => {
      const input = e.currentTarget
      const file = input.files?.[0]
      input.value = ''
      if (!file) return
      if (file.size === 0 || file.size > 5 * 1024 * 1024) {
        setImportError('Choose a non-empty JSON export under 5 MB.')
        return
      }
      setImportError('')
      const reader = new FileReader()
      reader.onerror = () => setImportError('The selected file could not be read.')
      reader.onload = () => {
        let data
        try {
          data = JSON.parse(String(reader.result))
        } catch {
          setImportError('This file is not valid JSON.')
          return
        }
        if (!isValidExport(data)) {
          setImportError('This file does not match a valid VIBE DESK export.')
          return
        }
        try {
          Object.entries(data).forEach(([key, value]) => localStorage.setItem(`vibe-${key === 'themeId' ? 'theme' : key}`, JSON.stringify(value)))
          location.reload()
        } catch (error) {
          console.error('Could not save imported workspace data', error)
          setImportError('The data could not be saved. Check available browser storage and try again.')
        }
      }
      reader.readAsText(file)
    }
    return <>
      <PageHeading eyebrow="PREFERENCES" title="Settings" />
      <div className="settings-layout"><section><h3>General</h3><label>Name<input defaultValue="Tyrell" /></label><label>Start page<select defaultValue="Home"><option>Home</option><option>Explore Themes</option><option>My Journal</option></select></label></section><section><h3>Data management</h3><p>Keep an offline copy of your books, notes, journal, and theme preferences.</p><div className="settings-actions"><button className="secondary" onClick={exportData}><Download size={15} /> Export JSON</button><label className="secondary upload"><Upload size={15} /> Import JSON<input type="file" accept=".json,application/json" onChange={importData} /></label><button className="danger" onClick={() => setConfirm(true)}>Reset application</button>{importError && <p className="form-error wide" role="alert">{importError}</p>}</div></section></div>
      <AnimatePresence>{confirm && <Modal title="Reset VIBE DESK?" onClose={() => setConfirm(false)}><p className="confirm-text">This clears all locally saved books, notes, journal entries, and preferences.</p><div className="confirm-actions"><button className="secondary" onClick={() => setConfirm(false)}>Cancel</button><button className="danger" onClick={reset}>Reset everything</button></div></Modal>}</AnimatePresence>
    </>
  }

  function Modal({ title, onClose, children }) {
    return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><motion.div className="modal" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}><div className="modal-head"><h2>{title}</h2><button onClick={onClose}><X size={18} /></button></div>{children}</motion.div></motion.div>
  }

  function VibeMode({ theme, themeId, setThemeId, themes, books, notes, now, customization, player, onClose }) {
    const [controls, setControls] = useState(true)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [fullscreenNotice, setFullscreenNotice] = useState('')
    const vibeRef = useRef(null)
    const timer = useRef()
    const { activeTrack, playing, muted, progress, volume, playbackError, setMuted, setVolume, togglePlayback, changeTrack } = player
    const toggleFullscreen = useCallback(async () => {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
        return
      }
      if (isFullscreen) {
        setIsFullscreen(false)
        return
      }
      if (!vibeRef.current?.requestFullscreen) {
        setIsFullscreen(true)
        return
      }
      try {
        await vibeRef.current.requestFullscreen()
      } catch (error) {
        console.error('Could not enter browser fullscreen', error)
        setFullscreenNotice('Browser fullscreen is unavailable; immersive view is enabled.')
        setIsFullscreen(true)
      }
    }, [isFullscreen])
    useEffect(() => {
      const onFullscreenChange = () => setIsFullscreen(document.fullscreenElement === vibeRef.current)
      document.addEventListener('fullscreenchange', onFullscreenChange)
      return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
    }, [])
    useEffect(() => {
      if (!fullscreenNotice) return
      const timeout = setTimeout(() => setFullscreenNotice(''), 4000)
      return () => clearTimeout(timeout)
    }, [fullscreenNotice])
    useEffect(() => {
      const move = () => { setControls(true); clearTimeout(timer.current); timer.current = setTimeout(() => setControls(false), 3200) }
      const onKey = (event) => {
        if (event.key.toLowerCase() === 'm') setMuted(value => !value)
        if (event.key.toLowerCase() === 'f') toggleFullscreen()
      }
      window.addEventListener('pointermove', move)
      window.addEventListener('touchstart', move, { passive: true })
      window.addEventListener('keydown', onKey)
      return () => { window.removeEventListener('pointermove', move); window.removeEventListener('touchstart', move); window.removeEventListener('keydown', onKey); clearTimeout(timer.current) }
    }, [toggleFullscreen, setMuted])
    const reading = books.find(b => b.status === 'Currently Reading')
    const selectedNote = notes.find(n => n.pinned) || notes[0]
    return <motion.div ref={vibeRef} className={`vibe-mode ${isFullscreen ? 'immersive' : ''}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="vibe-background" style={{ backgroundImage: `linear-gradient(rgba(8,10,12,.18), rgba(8,10,12,.42)), url(${theme.image})`, filter: `blur(${customization.blur}px) brightness(${customization.brightness / 72})` }} />
      <SceneEffects scene={theme.scene} motion={customization.motion} />
      <div className="vibe-clock"><strong>{formatClock(now, customization.format)}</strong><p>{formatCalendarDate(now, customization.date)}</p></div>
      {reading && <motion.div className="vibe-book" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}><img src={reading.cover} alt="" /><div><small>CURRENTLY READING</small><h3>{reading.title}</h3><div className="progress"><i style={{ width: `${reading.page / reading.total * 100}%` }} /></div></div></motion.div>}
      {selectedNote && <motion.div className="vibe-note" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} style={{ background: selectedNote.color }}><Pin size={14} /><p>{selectedNote.text}</p></motion.div>}
      {(fullscreenNotice || playbackError) && <div className="vibe-notice" role="status">{fullscreenNotice || playbackError}</div>}
      <motion.div className="vibe-music" initial={{ x: '-50%', y: 18, opacity: 0 }} animate={{ x: '-50%', y: 0, opacity: 1 }}>
        <motion.div className="vibe-record" animate={{ rotate: playing && customization.motion !== 'Still' ? 360 : 0 }} transition={{ duration: 7, repeat: playing && customization.motion !== 'Still' ? Infinity : 0, ease: 'linear' }}><Music2 size={17} /></motion.div>
        <div className="vibe-track"><b>{activeTrack.name}</b><small>{activeTrack.artist}</small><span className="vibe-progress"><i style={{ width: `${progress}%` }} /></span></div>
        <div className={`vibe-wave ${playing && customization.motion !== 'Still' ? 'playing' : ''}`} aria-hidden="true">{[0, 1, 2, 3, 4].map(bar => <motion.i key={bar} animate={playing && customization.motion !== 'Still' ? { scaleY: [0.35, 1, 0.45, 0.8, 0.35] } : { scaleY: 0.2 }} transition={playing && customization.motion !== 'Still' ? { duration: 0.9, repeat: Infinity, delay: bar * 0.12, ease: 'easeInOut' } : { duration: 0.2 }} />)}</div>
        <div className="vibe-music-actions">
          <button onClick={() => changeTrack(player.track - 1)} aria-label="Previous track"><SkipBack size={15} /></button>
          <button className="vibe-play" onClick={togglePlayback} aria-label={playing ? 'Pause music' : 'Play music'}>{playing ? <Pause size={15} fill="currentColor" /> : <span className="play-shape" />}</button>
          <button onClick={() => changeTrack(player.track + 1)} aria-label="Next track"><SkipForward size={15} /></button>
        </div>
        <input className="vibe-volume" type="range" min="0" max="100" value={volume} aria-label="Music volume" onChange={e => { setVolume(Number(e.target.value)); setMuted(false) }} />
        <button className="vibe-mute" onClick={() => setMuted(value => !value)} aria-label={muted ? 'Unmute music' : 'Mute music'}>{muted ? <VolumeX size={15} /> : <Volume2 size={15} />}</button>
      </motion.div>
      <motion.div className={`vibe-controls ${controls ? 'visible' : ''}`} animate={{ opacity: controls ? 1 : 0, y: controls ? 0 : 8 }} style={{ pointerEvents: controls ? 'auto' : 'none' }}><button onClick={onClose}><ArrowLeft size={16} /> <span>Exit Vibe</span></button><button className="vibe-fullscreen" onClick={toggleFullscreen} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}><Expand size={16} /><span>{isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}</span></button><select value={themeId} onChange={e => setThemeId(e.target.value)} aria-label="Scene">{themes.map(t => <option value={t.id} key={t.id}>{t.name}</option>)}</select></motion.div>
    </motion.div>
  }

  function SceneEffects({ scene, motion: motionIntensity = 'Subtle' }) {
    const particles = useMemo(() => Array.from({ length: motionIntensity === 'Immersive' ? 36 : scene === 'stars' ? 22 : 16 }, (_, i) => ({ id: i, left: (i * 37) % 100, delay: (i % 7) * .6, duration: 7 + (i % 5) })), [scene, motionIntensity])
    if (motionIntensity === 'Still') return null
    return <div className={`scene-effects ${scene}`}>{particles.map(p => <i key={p.id} style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s` }} />)}</div>
  }

  export default App
