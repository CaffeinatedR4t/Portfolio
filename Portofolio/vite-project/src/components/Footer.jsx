import { componentUtilities } from "../styles/componentUtilities.js";
import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { FaChevronUp } from 'react-icons/fa';
import { motion as Motion, useScroll, useTransform } from 'framer-motion';
import { usePageTransition } from '../lib/pageTransitionContext.js';
import { scrambleText } from '../lib/workConstellation.js';

const mobileFooter = [
  'max-[769px]:[&_.footer-cta]:px-[20px]! max-[769px]:[&_.footer-cta]:py-[40px]! max-[769px]:[&_.footer-cta]:gap-4!',
  'max-[769px]:[&_.footer-cta_h2]:text-[clamp(26px,7vw,34px)]! max-[769px]:[&_.footer-cta_h2]:whitespace-normal!',
  'max-[769px]:[&_.footer-cta-logo]:hidden!',
  'max-[769px]:[&_.footer-main]:px-[20px]! max-[769px]:[&_.footer-main]:py-[40px]! max-[769px]:[&_.footer-grid]:gap-[40px]!',
  'max-[769px]:[&_.footer-grid]:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]! max-[769px]:[&_.footer-grid]:gap-x-[20px]! max-[769px]:[&_.footer-links-col]:col-span-2',
  'max-[769px]:[&_.footer-col]:min-w-0 max-[769px]:[&_.footer-contact-col_a]:text-[clamp(12px,3.6vw,16px)]! max-[769px]:[&_.footer-contact-col_.address]:text-[14px]!',
  'max-[769px]:[&_.footer-col_h4]:text-[12px]! max-[769px]:[&_.footer-col_h4]:mb-4!',
  'max-[769px]:[&_.footer-col_a]:text-[16px]! max-[769px]:[&_.footer-col_a]:min-h-[44px] max-[769px]:[&_.footer-col_a]:content-center',
  'max-[769px]:[&_.footer-col_p]:text-[16px]! max-[769px]:[&_.footer-col_.address]:text-[15px]!',
    'max-[769px]:[&_.footer-links-col_li_a]:text-[clamp(28px,7.5vw,34px)]! max-[769px]:[&_.footer-links-col_li_a]:font-medium',
  "max-[769px]:[&_.footer-links-col_li]:relative max-[769px]:[&_.footer-links-col_li]:after:pointer-events-none max-[769px]:[&_.footer-links-col_li]:after:absolute max-[769px]:[&_.footer-links-col_li]:after:bottom-0 max-[769px]:[&_.footer-links-col_li]:after:left-1/2 max-[769px]:[&_.footer-links-col_li]:after:w-screen max-[769px]:[&_.footer-links-col_li]:after:-translate-x-1/2 max-[769px]:[&_.footer-links-col_li]:after:border-b max-[769px]:[&_.footer-links-col_li]:after:border-[#1a1a1a] max-[769px]:[&_.footer-links-col_li]:after:content-[''] max-[769px]:[&_.footer-links-col_li]:mb-0! max-[769px]:[&_.footer-links-col_li_a]:w-full max-[769px]:[&_.footer-links-col_li_a]:py-[8px]",
  'max-[769px]:[&_.footer-social-col_li_a]:text-[clamp(16px,4.4vw,20px)]! max-[769px]:[&_.footer-col_li]:mb-2!',
  'max-[769px]:[&_.footer-bottom]:px-[20px]! max-[769px]:[&_.footer-bottom]:py-[24px]!',
  'max-[769px]:[&_.footer-bottom]:flex-row! max-[769px]:[&_.footer-bottom]:items-center! max-[769px]:[&_.footer-bottom]:text-left! max-[769px]:[&_.footer-bottom]:gap-4!',
  'max-[769px]:[&_.footer-bottom-left]:items-start! max-[769px]:[&_.footer-bottom-left_p]:text-[12px]! max-[769px]:[&_.footer-brand]:hidden!',
  'max-[769px]:[&_.back-to-top]:min-h-[44px] max-[769px]:[&_.back-to-top]:min-w-[44px]',
].join(' ')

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
    <span className="absolute inset-0 flex items-center text-left" aria-hidden="true">{displayText}</span>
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
  return <div className={`${componentUtilities.Footer} ${mobileFooter}`}>{<footer className="footer">
      <div className="footer-cta">
        <FooterCTA />
      </div>

      <div className="footer-main">
        <Motion.div className="footer-grid" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{
          once: true,
          amount: 0.3
        }}>


          <Motion.div className="footer-col footer-links-col min-[769px]:order-2 min-[969px]:col-start-3 min-[969px]:row-start-1" variants={fadeUp}>
            <h4>[NAVIGATION]</h4>
            <ul>
              <li><FooterTextLink href="/" onClick={e => goToPage(e, '/')} text="HOME" /></li>
              <li><FooterTextLink href="/work" onClick={e => goToPage(e, '/work')} text="WORKS" /></li>
              <li><FooterTextLink href="/about" onClick={e => goToPage(e, '/about')} text="ABOUT" /></li>
              <li><FooterTextLink href="/contact" onClick={e => goToPage(e, '/contact')} text="CONTACT" /></li>
            </ul>
          </Motion.div>

          <Motion.div className="footer-col footer-contact-col min-[769px]:order-1 min-[969px]:col-start-1 min-[969px]:row-start-1" variants={fadeUp}>
            <h4>[HELLO]</h4>
            <p><FooterTextLink href="mailto:jeremy.yosep@gmail.com" text="jeremy.yosep@gmail.com" /></p>
            <p className="address">
              Jakarta, Indonesia
            </p>
          </Motion.div>

          <Motion.div className="footer-col footer-social-col min-[769px]:order-3 min-[969px]:col-start-4 min-[969px]:row-start-1" variants={fadeUp}>
            <h4>[SOCIAL]</h4>
            <ul>
              <li><FooterTextLink href="https://instagram.com/jeremyjpohar" target="_blank" rel="noopener noreferrer" text="INSTAGRAM" /></li>
              <li><FooterTextLink href="https://www.linkedin.com/in/jeremyjosephpohar/" target="_blank" rel="noopener noreferrer" text="LINKEDIN" /></li>
              <li><FooterTextLink href="https://github.com/CaffeinatedR4t" target="_blank" rel="noopener noreferrer" text="GITHUB" /></li>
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
        <button className="back-to-top" aria-label="Back to top" onClick={scrollToTop}>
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
