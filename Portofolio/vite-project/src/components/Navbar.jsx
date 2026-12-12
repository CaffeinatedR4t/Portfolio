import { componentUtilities } from "../styles/componentUtilities.js";
import { useState, useEffect, useRef } from 'react';
import { mountAsciiBracketSpinner, registerLogoClick } from '../lib/asciiBracketSpinner.js';
import { usePageTransition } from '../lib/pageTransitionContext.js';
import { scrambleText } from '../lib/workConstellation.js';
import BurgerMenuIcon from './BurgerMenuIcon.jsx';
import SoundButton from './SoundButton.jsx';

function Navbar({ isMuted, onToggleSound }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { goTo, active } = usePageTransition();
  useEffect(() => {
    if (active) return;
    if (mobileMenuOpen) window.lenis?.stop();else window.lenis?.start();
  }, [mobileMenuOpen, active]);
  const handleNav = to => {
    setMobileMenuOpen(false);
    goTo(to);
  };
  return <div className={componentUtilities.Navbar}>{<>
      {/* BOTTOM DOCK — always visible */}
      <nav className="navbar-bottom" style={{
        mixBlendMode: 'difference'
      }}>
        <div className="desktop-nav" style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '1.5rem'
        }}>
          <div style={{
            display: 'flex',
            gap: '1.5rem',
            alignItems: 'center'
          }}>
            <ScrambleHoverLink to="/" text="HOME" onNavigate={handleNav} />
            <ScrambleHoverLink to="/work" text="WORK" onNavigate={handleNav} />
          </div>

          <div style={{
            margin: '0 0.5rem',
            display: 'flex',
            alignItems: 'center'
          }}>
            <Logo />
          </div>

          <div style={{
            display: 'flex',
            gap: '1.5rem',
            alignItems: 'center'
          }}>
            <ScrambleHoverLink to="/about" text="ABOUT" onNavigate={handleNav} />
            <ScrambleHoverLink to="/contact" text="CONTACT" onNavigate={handleNav} />
          </div>
        </div>

        <div className="mobile-only-logo" style={{
          display: 'none'
        }}>
          <Logo />
        </div>

        <div className="ml-auto hidden items-center gap-[8px] max-[968px]:flex">
          <SoundButton mobile isMuted={isMuted} onToggle={onToggleSound} />
        <button className={`mobile-menu-toggle ${mobileMenuOpen ? 'active' : ''}`} onClick={() => setMobileMenuOpen(open => !open)} aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen}>
          <BurgerMenuIcon open={mobileMenuOpen} />
        </button>
        </div>
      </nav>
      <SoundButton isMuted={isMuted} onToggle={onToggleSound} />

      <div className={`mobile-menu-overlay ${mobileMenuOpen ? 'active' : ''}`}>
        <div className="mobile-menu-content">
          <MobileNavLink to="/" text="HOME" onNavigate={handleNav} />
          <MobileNavLink to="/work" text="WORK" onNavigate={handleNav} />
          <MobileNavLink to="/about" text="ABOUT" onNavigate={handleNav} />
          <MobileNavLink to="/contact" text="CONTACT" onNavigate={handleNav} />
        </div>
      </div>
    </>}</div>;
}
function Logo() {
  const preRef = useRef(null);
  useEffect(() => mountAsciiBracketSpinner(preRef.current, { easterEgg: true }), []);
  return <button type="button" className="nav-logo cursor-pointer border-0 bg-transparent p-0 text-inherit" onClick={() => registerLogoClick()} aria-label="Animate portfolio logo">
      <span className="logo-ascii-wrap">
        <pre ref={preRef} className="logo-ascii" aria-hidden="true" />
      </span>
    </button>;
}
function ScrambleHoverLink({
  to,
  text,
  onNavigate
}) {
  const [displayText, setDisplayText] = useState(text);
  const timeoutsRef = useRef([]);
  const clearScramble = () => timeoutsRef.current.forEach(clearTimeout);
  useEffect(() => clearScramble, []);
  const handleMouseEnter = () => {
    clearScramble();
    timeoutsRef.current = scrambleText(text, text, setDisplayText);
  };
  const handleClick = e => {
    e.preventDefault();
    onNavigate(to);
  };
  return <a href={to} className="nav-link" onClick={handleClick} onMouseEnter={handleMouseEnter}>
      {/* Invisible original text locks the width to prevent X-axis shifting */}
      <span style={{
      visibility: 'hidden'
    }}>{text}</span>
      {/* Absolutely positioned scrambled text */}
      <span style={{
      position: 'absolute',
      left: 0,
      right: 0,
      textAlign: 'center'
    }}>
        {displayText}
      </span>
    </a>;
}
function MobileNavLink({
  to,
  text,
  onNavigate
}) {
  const handleClick = e => {
    e.preventDefault();
    onNavigate(to);
  };
  return <a href={to} className="lamalama-mobile-link" onClick={handleClick}>
      <div className="lamalama-link-inner">
        <span className="lamalama-link-text">{text}</span>
      </div>
    </a>;
}
export default Navbar;
