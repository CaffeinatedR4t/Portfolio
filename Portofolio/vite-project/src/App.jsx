import { useEffect, useState, useRef } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { FaVolumeUp, FaVolumeMute } from 'react-icons/fa'
import Lenis from '@studio-freight/lenis'
import Navbar from './components/Navbar'
import Home from './components/Home'
import About from './components/About'
import Projects from './components/Projects'
import Certifications from './components/Certifications'
import SiteFooter from './components/SiteFooter'
import DotGrid from './components/DotGrid'
import PlaceholderPage from './pages/PlaceholderPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import HomeCrtPage from './pages/HomeCrtPage'
import WorkPage from './pages/WorkPage'
import { PageTransitionProvider } from './components/PageTransition'
import { siteLayout, soundButton } from './styles/layout.js'
import { applySeo, getSeoPage } from './lib/seo.js'

// Hidden from the homepage but kept for reuse: ScrollReveal, Services, FAQ, Contact,
// AboutModal, and CertificationsStickyList (in About.jsx).
// Disabled site-wide but kept for reuse: Preloader, WebGLCursor.
function HomePage() {
  return (
    <>
      <Home />
      <About />
      <Projects />
      <Certifications />
      <SiteFooter overlap />
    </>
  )
}

function App() {
  const [isMuted, setIsMuted] = useState(true)
  const lenisRef = useRef(null)
  const rafIdRef = useRef(null)
  const bgMusicRef = useRef(null)
  const { pathname, search } = useLocation()

  useEffect(() => {
    applySeo(pathname + search)
  }, [pathname, search])

  useEffect(() => {
    if (window.lenis) window.lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    const lenisInstance = new Lenis({
      duration: 1.8,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 0.8,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    })

    lenisRef.current = lenisInstance
    window.lenis = lenisInstance

    function raf(time) {
      lenisInstance.raf(time)
      rafIdRef.current = requestAnimationFrame(raf)
    }

    rafIdRef.current = requestAnimationFrame(raf)

    const handleAnchorClick = (e) => {
      const target = e.target.closest('a[href^="#"]')
      if (!target) return
      const href = target.getAttribute('href')
      if (!href || href === '#') return
      e.preventDefault()
      const targetElement = document.querySelector(href)
      if (targetElement) {
        lenisInstance.scrollTo(targetElement, {
          offset: -80,
          duration: 1,
          easing: (t) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
        })
      }
    }

    document.addEventListener('click', handleAnchorClick)

    return () => {
      document.removeEventListener('click', handleAnchorClick)
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current)
      if (lenisRef.current) lenisRef.current.destroy()
      if (window.lenis) delete window.lenis
    }
  }, [])

  // Sync global mute state for other components to access
  useEffect(() => {
    window.isMuted = isMuted;
  }, [isMuted]);

  // Global hover sound — same approach as bymonolog.com (Howler-style Web Audio):
  // eager AudioContext + preloaded buffer, resume() attempted immediately and on
  // every candidate gesture until the context runs. On origins Chrome trusts
  // (visited/engaged before), the immediate resume() succeeds → zero-click sound.
  useEffect(() => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    let buffer = null

    fetch('/audio/lesiakower-minimalist-button-hover-sound-effect-399749.wav')
      .then(r => r.arrayBuffer())
      .then(data => ctx.decodeAudioData(data))
      .then(decoded => { buffer = decoded })
      .catch(() => {})

    const unlockEvents = ['pointerdown', 'mousedown', 'keydown', 'touchstart', 'touchend', 'click', 'mousemove', 'wheel']

    const removeUnlockListeners = () => {
      unlockEvents.forEach(ev => document.removeEventListener(ev, tryResume, true))
    }

    const tryResume = () => {
      if (ctx.state !== 'suspended') { removeUnlockListeners(); return }
      ctx.resume().then(() => {
        if (ctx.state === 'running') removeUnlockListeners()
      }).catch(() => {})
    }

    // Attempt immediately — succeeds without any gesture when Chrome
    // already trusts this origin (exactly how bymonolog feels click-free)
    tryResume()
    unlockEvents.forEach(ev => document.addEventListener(ev, tryResume, { capture: true, passive: true }))

    const playHover = () => {
      if (window.isMuted || !buffer) return
      if (ctx.state === 'suspended') { tryResume(); return }
      const src = ctx.createBufferSource()
      src.buffer = buffer
      const gain = ctx.createGain()
      gain.gain.value = 1.5
      src.connect(gain)
      gain.connect(ctx.destination)
      src.start(0)
    }

    let currentHovered = null
    const handleMouseOver = (e) => {
      const target = e.target.closest('button, a, .icon-box, .project-list-row, .faq-item')
      if (target && target !== currentHovered) {
        currentHovered = target
        playHover()
      } else if (!target) {
        currentHovered = null
      }
    }

    document.addEventListener('mouseover', handleMouseOver)
    return () => {
      removeUnlockListeners()
      document.removeEventListener('mouseover', handleMouseOver)
      ctx.close()
    };
  }, []);

  // Background music control & tab visibility
  useEffect(() => {
    const audio = bgMusicRef.current;
    if (!audio) return;

    audio.volume = 0.2; // Set a reasonable background volume
    
    
    let titleInterval;

    const handlePlayPause = () => {
      // Pause if user mutes OR if they switch tabs
      if (isMuted || document.hidden) {
        audio.pause();
      } else {
        audio.muted = false;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {});
        }
      }

      // Title Animation on hold
      if (document.hidden) {
        let dotCount = 1;
        document.title = "Paused.";
        clearInterval(titleInterval);
        titleInterval = setInterval(() => {
          dotCount = (dotCount % 3) + 1;
          document.title = "Paused" + ".".repeat(dotCount);
        }, 500);
      } else {
        clearInterval(titleInterval);
        document.title = getSeoPage(window.location.pathname + window.location.search).title;
      }
    };

    // Trigger on state change
    handlePlayPause();

    // Listen for tab switching
    document.addEventListener('visibilitychange', handlePlayPause);
    
    return () => {
      document.removeEventListener('visibilitychange', handlePlayPause);
      clearInterval(titleInterval);
      document.title = getSeoPage(window.location.pathname + window.location.search).title;
    };
  }, [isMuted]);

  const isHomeContent = window.parent !== window && new URLSearchParams(window.location.search).get('crt-source') === '1'

  return (
    <div className={`App ${siteLayout}`}>
      <PageTransitionProvider>
        {!isHomeContent && <>
          <DotGrid />
          <audio
          ref={bgMusicRef}
          src="/audio/ytmp3free.cc_the-formula-youtubemp3free.org.mp3"
          loop
          />
          <Navbar />
        </>}

        <Routes>
          <Route path="/" element={isHomeContent ? <HomePage /> : <HomeCrtPage />} />
          <Route path="/test" element={<ProjectDetailPage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/work/:projectSlug" element={<ProjectDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<PlaceholderPage title="404" />} />
        </Routes>

        {!isHomeContent && <button
          className={`mute-btn ${soundButton}`}
          onClick={() => setIsMuted(prev => !prev)}
          aria-label="Toggle Sound"
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
        </button>}
      </PageTransitionProvider>
    </div>
  )
}

export default App
