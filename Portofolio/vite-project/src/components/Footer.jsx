import { componentUtilities } from "../styles/componentUtilities.js";
import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { FaChevronUp } from 'react-icons/fa';
import { motion as Motion, useScroll, useTransform } from 'framer-motion';
import { usePageTransition } from '../lib/pageTransitionContext.js';
import { scrambleText } from '../lib/workConstellation.js';
const easeOutExpo = [0.16, 1, 0.3, 1];
const fadeUp = {
  hidden: {
    opacity: 0,
    y: 20
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: easeOutExpo
    }
  }
};
const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1
    }
  }
};
const fadeIn = {
  hidden: {
    opacity: 0
  },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: easeOutExpo
    }
  }
};
function FooterTextLink({ text, ...props }) {
  const [displayText, setDisplayText] = useState(text);
  const timeoutsRef = useRef([]);
  useEffect(() => () => timeoutsRef.current.forEach(clearTimeout), []);
  const startScramble = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = scrambleText(text, text, setDisplayText);
  };
  return <a {...props} aria-label={text} className="relative inline-block" onMouseEnter={startScramble} onFocus={startScramble}>
    <span className="invisible" aria-hidden="true">{text}</span>
    <span className="absolute inset-x-0 top-0 text-left" aria-hidden="true">{displayText}</span>
  </a>;
}
function Footer() {
  const currentYear = new Date().getFullYear();
  const scrollToTop = e => {
    e.preventDefault();
    if (window.lenis) {
      window.lenis.scrollTo(0, {
        offset: 0,
        duration: 1.5,
        easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t))
      });
    } else {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };
  const { goTo } = usePageTransition();
  const goToPage = (e, path) => {
    e.preventDefault();
    goTo(path);
  };
  return <div className={componentUtilities.Footer}>{<footer className="footer">
      <div className="footer-cta">
        <FooterCTA />
      </div>

      <div className="footer-main">
        <Motion.div className="footer-grid" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{
          once: true,
          amount: 0.3
        }}>
          <Motion.div className="footer-col" variants={fadeUp}>
            <h3 className="footer-work-title">WORK WITH ME</h3>
          </Motion.div>

          <Motion.div className="footer-col" variants={fadeUp}>
            <h4>HELLO</h4>
            <p><FooterTextLink href="mailto:jeremy.yosep@gmail.com" text="jeremy.yosep@gmail.com" /></p>
            <p className="address">
              Jakarta, Indonesia
            </p>
          </Motion.div>

          <Motion.div className="footer-col" variants={fadeUp}>
            <h4>SOCIAL</h4>
            <ul>
              <li><FooterTextLink href="https://instagram.com/jeremyjpohar" target="_blank" rel="noopener noreferrer" text="INSTAGRAM" /></li>
              <li><FooterTextLink href="https://www.linkedin.com/in/jeremyjosephpohar/" target="_blank" rel="noopener noreferrer" text="LINKEDIN" /></li>
              <li><FooterTextLink href="https://github.com/CaffeinatedR4t" target="_blank" rel="noopener noreferrer" text="GITHUB" /></li>
            </ul>
          </Motion.div>

          <Motion.div className="footer-col" variants={fadeUp}>
            <h4>OTHER</h4>
            <ul>
              <li><FooterTextLink href="/" onClick={e => goToPage(e, '/')} text="HOME" /></li>
              <li><FooterTextLink href="/work" onClick={e => goToPage(e, '/work')} text="WORKS" /></li>
              <li><FooterTextLink href="/about" onClick={e => goToPage(e, '/about')} text="ABOUT" /></li>
              <li><FooterTextLink href="/contact" onClick={e => goToPage(e, '/contact')} text="CONTACT" /></li>
            </ul>
          </Motion.div>
        </Motion.div>
      </div>

      <Motion.div className="footer-bottom" variants={fadeIn} initial="hidden" whileInView="visible" viewport={{
        once: true,
        amount: 0.3
      }}>
        <div className="footer-bottom-left">
          <div className="footer-brand"><img src="/[logo].svg" alt="Jeremy Joseph Pohar Portfolio Logo" className="footer-logo-img" /></div>
          <p>All content ©<br />Jeremy Joseph Pohar {currentYear}</p>
        </div>
        <button className="back-to-top" onClick={scrollToTop}>
          <FaChevronUp />
        </button>
      </Motion.div>
    </footer>}</div>;
}
export default Footer;
const FooterCTA = () => {
  const ctaRef = useRef(null);
  useLayoutEffect(() => {
    const heading = ctaRef.current;
    const container = heading.parentElement;
    const resize = () => container.style.setProperty('--footer-cta-height', `${heading.offsetHeight}px`);
    const observer = new ResizeObserver(resize);
    observer.observe(heading);
    resize();
    return () => observer.disconnect();
  }, []);
  const {
    scrollYProgress
  } = useScroll({
    target: ctaRef,
    offset: ['start 90%', 'end 50%']
  });
  const words = ['READY', 'TO', 'BUILD', 'RESILIENT', 'SOLUTIONS?'];
  return <><h2 ref={ctaRef}>
      {words.map((word, i) => {
      const step = 1 / words.length;
      const start = i * step;
      const end = (i + 1) * step;
      return <span key={i}>
            <CTAWord word={word} progress={scrollYProgress} start={start} end={end} />
            {i === 2 ? <br /> : ' '}
          </span>;
    })}
    </h2>
    <img
      src="/[logo].svg"
      alt="Jeremy Joseph Pohar logo"
      width="375"
      height="375"
      className="footer-cta-logo block shrink-0 object-contain [height:var(--footer-cta-height,2.4em)] [width:var(--footer-cta-height,2.4em)] [filter:brightness(0)_invert(1)]"
    />
    </>;
};
function CTAWord({
  word,
  progress,
  start,
  end
}) {
  const opacity = useTransform(progress, [start, end], [0.12, 1]);
  const color = useTransform(progress, [start, end], ['#444444', '#ffffff']);
  return <Motion.span style={{
    opacity,
    color,
    display: 'inline-block',
    willChange: 'opacity, color'
  }}>
      {word}
    </Motion.span>;
}
