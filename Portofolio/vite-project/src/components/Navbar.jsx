import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './Navbar.css'

const scrollToTop = () => {
  if (window.lenis) {
    window.lenis.scrollTo(0, {
      duration: 1.5,
      easing: (t) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
    })
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

// Same path: scroll back to the top. Other path: open that page.
function useGoTo() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return (to) => {
    if (to === pathname) scrollToTop()
    else navigate(to)
  }
}

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const goTo = useGoTo()

  useEffect(() => {
    if (mobileMenuOpen) window.lenis?.stop()
    else window.lenis?.start()
  }, [mobileMenuOpen])

  const handleNav = (to) => {
    setMobileMenuOpen(false)
    goTo(to)
  }

  return (
    <>
      {/* BOTTOM DOCK — always visible */}
      <nav className="navbar-bottom" style={{ mixBlendMode: 'difference' }}>
        <div className="desktop-nav" style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <BinaryHoverLink to="/" text="HOME" onNavigate={handleNav} />
            <BinaryHoverLink to="/work" text="WORK" onNavigate={handleNav} />
          </div>

          <div style={{ margin: '0 0.5rem', display: 'flex', alignItems: 'center' }}>
            <Logo onNavigate={handleNav} />
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <BinaryHoverLink to="/about" text="ABOUT" onNavigate={handleNav} />
            <BinaryHoverLink to="/contact" text="CONTACT" onNavigate={handleNav} />
          </div>
        </div>

        <div className="mobile-only-logo" style={{ display: 'none' }}>
          <Logo onNavigate={handleNav} />
        </div>

        <button
          className={`mobile-menu-toggle ${mobileMenuOpen ? 'active' : ''}`}
          onClick={() => setMobileMenuOpen(open => !open)}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
        >
          <div className={`hamburger ${mobileMenuOpen ? 'open' : ''}`}>
            <span></span>
            <span></span>
          </div>
        </button>
      </nav>

      <div className={`mobile-menu-overlay ${mobileMenuOpen ? 'active' : ''}`}>
        <div className="mobile-menu-content">
          <MobileNavLink to="/" text="HOME" onNavigate={handleNav} />
          <MobileNavLink to="/work" text="WORK" onNavigate={handleNav} />
          <MobileNavLink to="/about" text="ABOUT" onNavigate={handleNav} />
          <MobileNavLink to="/contact" text="CONTACT" onNavigate={handleNav} />
        </div>
      </div>
    </>
  )
}

function Logo({ onNavigate }) {
  const handleClick = (e) => {
    e.preventDefault()
    onNavigate('/')
  }

  return (
    <a href="/" className="nav-logo" onClick={handleClick}>
      <img src="/[logo].svg" alt="Jeremy Joseph Pohar Portfolio Logo" className="logo-image" />
    </a>
  )
}

function BinaryHoverLink({ to, text, onNavigate }) {
  const [displayText, setDisplayText] = useState(text)
  const [isHovering, setIsHovering] = useState(false)
  const characters = '01'

  useEffect(() => {
    if (!isHovering) {
      setDisplayText(text)
      return
    }

    let iteration = 0
    const maxIteration = text.length - 1
    
    // Sync with CSS transition-duration (0.35s = 350ms)
    const duration = 350 
    const intervalTime = 25
    const totalTicks = duration / intervalTime
    const increment = maxIteration / totalTicks
    
    const interval = setInterval(() => {
      setDisplayText(
        text.split('').map((char, index) => {
          if (char === ' ') return ' '
          if (index <= iteration) {
            return text[index]
          }
          return characters[Math.floor(Math.random() * characters.length)]
        }).join('')
      )
      
      if (iteration >= maxIteration) {
        clearInterval(interval)
        setDisplayText(text) // Ensure final state is perfect
      }
      
      iteration += increment
    }, intervalTime)

    return () => {
      clearInterval(interval)
      setDisplayText(text)
    }
  }, [isHovering, text])

  const handleClick = (e) => {
    e.preventDefault()
    onNavigate(to)
  }

  return (
    <a
      href={to}
      className="nav-link"
      onClick={handleClick}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Invisible original text locks the width to prevent X-axis shifting */}
      <span style={{ visibility: 'hidden' }}>{text}</span>
      {/* Absolutely positioned scrambled text */}
      <span style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center' }}>
        {displayText}
      </span>
    </a>
  )
}

function MobileNavLink({ to, text, onNavigate }) {
  const handleClick = (e) => {
    e.preventDefault()
    onNavigate(to)
  }

  return (
    <a href={to} className="lamalama-mobile-link" onClick={handleClick}>
      <div className="lamalama-link-inner">
        <span className="lamalama-link-text">{text}</span>
      </div>
    </a>
  )
}

export default Navbar
