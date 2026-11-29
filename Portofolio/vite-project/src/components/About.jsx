import { useSectionEntrance } from '../lib/useSectionEntrance.js'
import MaskedLines from './MaskedLines.jsx'
import DitherTitle from './DitherTitle.jsx'
import { componentUtilities } from "../styles/componentUtilities.js";
import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { SiTypescript, SiJavascript, SiPython, SiPhp, SiC, SiHtml5, SiCss3, SiTailwindcss, SiReact, SiNextdotjs, SiNodedotjs, SiLaravel, SiThreedotjs, SiMysql, SiPostgresql, SiMongodb, SiSupabase, SiPrisma, SiMongoose, SiUnity, SiAndroidstudio, SiExpo, SiJupyter, SiR, SiGithub, SiFigma, SiDocker, SiPostman, SiVercel, SiLinux } from 'react-icons/si';
import { DiJava } from 'react-icons/di';
import { TbApi } from 'react-icons/tb';
import { VscVscode } from 'react-icons/vsc';
import { FaFilePdf, FaTimes, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import CalendarModal from './CalendarModal';

// Custom SVG Logos
const CSharpLogo = () => <svg viewBox="0 0 128 128" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M85.3 76.1c-4.2 7.4-12.2 12.4-21.3 12.4-13.5 0-24.5-11-24.5-24.5s11-24.5 24.5-24.5c9.1 0 17.1 5 21.3 12.5l13-7.5c-6.8-11.9-19.6-20-34.3-20-21.8 0-39.5 17.7-39.5 39.5s17.7 39.5 39.5 39.5c14.6 0 27.4-8 34.2-19.8l-12.9-7.6z" />
    <path d="M97 66.2l.9-4.3h-4.2v-4.7h5.1l1.2-6.2h4.9l-1.2 6.1h3.8l1.2-6.1h4.8l-1.2 6.1h2.4v4.7h-3.3l-.9 4.3h4.2v4.7h-5.1l-1.2 6.2h-4.9l1.2-6.2h-3.8l-1.2 6.2h-4.8l1.2-6.2h-2.4v-4.7h3.3zm4.8 0h3.8l.9-4.3h-3.8l-.9 4.3z" />
  </svg>;
const RStudioLogo = () => <svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
    <circle cx="64" cy="64" r="60" fill="#75aadb" />
    <text x="64" y="85" fontSize="64" fontWeight="700" fontFamily="var(--font-primary)" textAnchor="middle" fill="white" style={{
    letterSpacing: '-2px'
  }}>
      R
    </text>
  </svg>;
function About() {
  // Tech stack arrays
  const programmingLanguages = [{
    name: 'TypeScript',
    icon: <SiTypescript />,
    className: 'ts'
  }, {
    name: 'JavaScript',
    icon: <SiJavascript />,
    className: 'js'
  }, {
    name: 'Java',
    icon: <DiJava />,
    className: 'java'
  }, {
    name: 'Python',
    icon: <SiPython />,
    className: 'python'
  }, {
    name: 'PHP',
    icon: <SiPhp />,
    className: 'php'
  }, {
    name: 'C',
    icon: <SiC />,
    className: 'c'
  }, {
    name: 'C#',
    icon: <CSharpLogo />,
    className: 'csharp'
  }];
  const webFrameworks = [{
    name: 'HTML5',
    icon: <SiHtml5 />,
    className: 'html'
  }, {
    name: 'CSS3',
    icon: <SiCss3 />,
    className: 'css'
  }, {
    name: 'Tailwind CSS',
    icon: <SiTailwindcss />,
    className: 'tailwind'
  }, {
    name: 'React',
    icon: <SiReact />,
    className: 'react'
  }, {
    name: 'Next.js',
    icon: <SiNextdotjs />,
    className: 'nextjs'
  }, {
    name: 'Node.js',
    icon: <SiNodedotjs />,
    className: 'nodejs'
  }, {
    name: 'Laravel',
    icon: <SiLaravel />,
    className: 'laravel'
  }, {
    name: 'Three.js',
    icon: <SiThreedotjs />,
    className: 'threejs'
  }, {
    name: 'REST API',
    icon: <TbApi />,
    className: 'rest'
  }];
  const databasesOrms = [{
    name: 'MySQL',
    icon: <SiMysql />,
    className: 'mysql'
  }, {
    name: 'PostgreSQL',
    icon: <SiPostgresql />,
    className: 'postgresql'
  }, {
    name: 'MongoDB',
    icon: <SiMongodb />,
    className: 'mongodb'
  }, {
    name: 'Supabase',
    icon: <SiSupabase />,
    className: 'supabase'
  }, {
    name: 'Prisma',
    icon: <SiPrisma />,
    className: 'prisma'
  }, {
    name: 'Mongoose',
    icon: <SiMongoose />,
    className: 'mongoose'
  }];
  const mobileGameDev = [{
    name: 'Unity',
    icon: <SiUnity />,
    className: 'unity'
  }, {
    name: 'Android Studio',
    icon: <SiAndroidstudio />,
    className: 'android'
  }, {
    name: 'Expo',
    icon: <SiExpo />,
    className: 'expo'
  }];
  const dataScience = [{
    name: 'Jupyter',
    icon: <SiJupyter />,
    className: 'jupyter'
  }, {
    name: 'R',
    icon: <SiR />,
    className: 'r'
  }, {
    name: 'RStudio',
    icon: <RStudioLogo />,
    className: 'rstudio'
  }];
  const toolsPlatforms = [{
    name: 'VS Code',
    icon: <VscVscode />,
    className: 'vscode'
  }, {
    name: 'GitHub',
    icon: <SiGithub />,
    className: 'github'
  }, {
    name: 'Figma',
    icon: <SiFigma />,
    className: 'figma'
  }, {
    name: 'Docker',
    icon: <SiDocker />,
    className: 'docker'
  }, {
    name: 'Postman',
    icon: <SiPostman />,
    className: 'postman'
  }, {
    name: 'Vercel',
    icon: <SiVercel />,
    className: 'vercel'
  }, {
    name: 'Linux (WSL)',
    icon: <SiLinux />,
    className: 'linux'
  }];
  const sectionEasing = [0.16, 1, 0.3, 1];

  const techCategoryVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.07
      }
    }
  };
  const techCategoryItemVariants = {
    hidden: {
      opacity: 0,
      y: 20
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: sectionEasing
      }
    }
  };
  const sectionRef = useRef(null);
  useSectionEntrance(sectionRef, 'about');
  const [techStackOpen, setTechStackOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  return <div className={componentUtilities.About}>{<>
    <section ref={sectionRef} id="about" data-section-entry="about" className="section relative z-20 min-h-screen bg-black [--section-heading-height:144px] max-[1100px]:[--section-heading-height:96px]">
      <div className="section-header pointer-events-none sticky top-0 z-30 m-0! flex w-full bg-black h-[var(--section-heading-height)] items-center justify-center">
          <DitherTitle className="section-title m-0! inline-flex bg-black px-6 py-3 leading-[1.2]">ABOUT</DitherTitle>
        </div>

      <div className="site-container">
        <div className="about-entry-stage relative">
        <div data-entry-content="" className="about-content flex min-h-[calc(100svh-var(--section-heading-height))] flex-col justify-center pb-[calc(var(--bottom-nav-height)+var(--dock-offset)+16px)] sticky top-[var(--section-heading-height)] motion-reduce:relative motion-reduce:top-auto">
          <MaskedLines as="h3" className="about-role">{'Full-Stack Developer.\nCybersecurity Enthusiast.\nFounder. Software Engineer.'}</MaskedLines>

          <MaskedLines className="about-description">I'm Jeremy Joseph Pohar with 4+ years of experience, I build secure, scalable, and user-focused digital experiences across web, mobile, and AI. I enjoy solving complex problems, learning continuously, and creating technology that makes a meaningful impact.</MaskedLines>

            {/* ── Action Buttons Row ── */}
            <Motion.div className="about-actions-row" initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true,
              amount: 0.3
            }} transition={{
              duration: 0.7,
              ease: sectionEasing,
              delay: 0.8
            }}>
              <a className="download-cv-button" href="/CV_ATS_JeremyJosephPohar.pdf" target="_blank" rel="noopener noreferrer">
                View CV
              </a>

              <Motion.button layout className="tech-stack-toggle-btn" onClick={() => setTechStackOpen(prev => !prev)} transition={{
                layout: {
                  type: 'spring',
                  stiffness: 300,
                  damping: 30
                }
              }}>
                <Motion.span layout="position">
                  TECH STACK
                </Motion.span>
                <Motion.span className="toggle-chevron" animate={{
                  rotate: techStackOpen ? 180 : 0
                }} transition={{
                  duration: 0.3,
                  ease: 'easeInOut'
                }}>
                  ▼
                </Motion.span>
              </Motion.button>

              <Motion.button layout className="copy-email-btn" onClick={() => setIsCalendarOpen(true)} transition={{
                layout: {
                  type: 'spring',
                  stiffness: 300,
                  damping: 30
                }
              }}>
                <Motion.span layout="position">
                  BOOK A CALL
                </Motion.span>
              </Motion.button>
            </Motion.div>

            {/* ── Collapsible Tech Stack ── */}
            <AnimatePresence initial={false}>
              {techStackOpen && <Motion.div className="tech-stack" key="tech-stack" initial={{
                opacity: 0,
                height: 0
              }} animate={{
                opacity: 1,
                height: 'auto'
              }} exit={{
                opacity: 0,
                height: 0
              }} transition={{
                duration: 0.6,
                ease: [0.16, 1, 0.3, 1]
              }} style={{
                overflow: 'hidden'
              }}>
                  {/* ✅ PROGRAMMING LANGUAGES */}
                  <Motion.div className="tech-category" variants={techCategoryVariants} initial="hidden" animate="visible">
                    <h3>Programming Languages</h3>
                    <StaticTechGrid items={programmingLanguages} itemVariants={techCategoryItemVariants} />
                  </Motion.div>

                  {/* ✅ WEB & FRAMEWORKS */}
                  <Motion.div className="tech-category" variants={techCategoryVariants} initial="hidden" animate="visible">
                    <h3>Web & Frameworks</h3>
                    <StaticTechGrid items={webFrameworks} itemVariants={techCategoryItemVariants} />
                  </Motion.div>

                  {/* ✅ DATABASES & ORMS */}
                  <Motion.div className="tech-category" variants={techCategoryVariants} initial="hidden" animate="visible">
                    <h3>Databases & ORMs</h3>
                    <StaticTechGrid items={databasesOrms} itemVariants={techCategoryItemVariants} />
                  </Motion.div>

                  {/* ✅ MOBILE & GAME DEV */}
                  <Motion.div className="tech-category" variants={techCategoryVariants} initial="hidden" animate="visible">
                    <h3>Mobile & Game Dev</h3>
                    <StaticTechGrid items={mobileGameDev} itemVariants={techCategoryItemVariants} />
                  </Motion.div>

                  {/* ✅ DATA SCIENCE & ANALYTICS */}
                  <Motion.div className="tech-category" variants={techCategoryVariants} initial="hidden" animate="visible">
                    <h3>Data Science & Analytics</h3>
                    <StaticTechGrid items={dataScience} itemVariants={techCategoryItemVariants} />
                  </Motion.div>

                  {/* ✅ TOOLS & PLATFORMS */}
                  <Motion.div className="tech-category" variants={techCategoryVariants} initial="hidden" animate="visible">
                    <h3>Tools & Platforms</h3>
                    <StaticTechGrid items={toolsPlatforms} itemVariants={techCategoryItemVariants} />
                  </Motion.div>
                </Motion.div>}
            </AnimatePresence>

        </div>
          <div className="h-[110svh] motion-reduce:hidden" aria-hidden="true" />
        </div>
      </div>
      <CalendarModal isOpen={isCalendarOpen} onClose={() => setIsCalendarOpen(false)} />
    </section>
    </>}</div>;
}

// ✅ STATIC TECH GRID (NO CAROUSEL)
function StaticTechGrid({
  items,
  itemVariants
}) {
  return <div className="tech-grid">
      {items.map(item => <Motion.div key={item.name} className="tech-icon" variants={itemVariants}>
          <div className={`icon-box ${item.className}`}>
            {item.icon}
          </div>
          <span>{item.name}</span>
        </Motion.div>)}
    </div>;
}

// Previous scroll-stacking certifications layout, kept for reuse (not rendered on the homepage)
export function CertificationsStickyList({
  certifications
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef(null);
  const slideRefs = useRef([]);
  const activeCert = certifications[activeIndex];

  useEffect(() => {
    const N = certifications.length;
    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;
      const scrolledInto = Math.max(0, -section.getBoundingClientRect().top);
      const vh = window.innerHeight;

      // Update left panel text (React state — fires once per segment boundary)
      // Switch text exactly when the incoming image is halfway up the screen (scrolledInto / vh reaches i - 0.5)
      const idx = Math.max(0, Math.min(Math.floor(scrolledInto / vh - 0.5), N - 1));
      setActiveIndex(prev => prev === idx ? prev : idx);

      // Scroll-driven image positions — transform is 1:1 with scroll, no time delay
      // Image 0 is always at y=0 (base layer). Image i enters during scroll [i*vh → (i+1)*vh].
      slideRefs.current.forEach((el, i) => {
        if (!el) return;

        // 1. Calculate this image's slide-up progress (translateY)
        // Image i enters during scroll [i*vh → (i+1)*vh]
        const currentProgress = (scrolledInto - i * vh) / vh;
        const currentClamped = Math.max(0, Math.min(1, currentProgress));
        let translateY = (1 - currentClamped) * 100; // 100vh to 0vh
        if (i === 0) translateY = 0; // The first image never slides up, it starts at 0

        // 2. Calculate the NEXT image's slide-up progress (to scale this one down)
        // Next image enters during scroll [(i+1)*vh → (i+2)*vh]
        const nextProgress = (scrolledInto - (i + 1) * vh) / vh;
        const nextClamped = Math.max(0, Math.min(1, nextProgress));

        // Scale down from 1.0 to 0.9 as the next image slides over it
        const scale = 1 - nextClamped * 0.1;

        // Apply both translate and scale (using vh instead of % so they sit totally off-screen)
        el.style.transform = `translateY(${translateY}vh) scale(${scale})`;
        // Add a subtle transition for smoothness if the user scrolls very fast
        el.style.transition = 'transform 0.1s ease-out';
      });
    };
    const lenis = window.lenis;
    if (lenis) lenis.on('scroll', handleScroll);
    window.addEventListener('scroll', handleScroll, {
      passive: true
    });
    handleScroll();
    return () => {
      if (lenis) lenis.off('scroll', handleScroll);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [certifications.length]);
  return <div className={componentUtilities.About}>{<section ref={sectionRef} className="cert-scroll-section" style={{
      height: `calc(${certifications.length + 1} * 100vh)`
    }}>

      {/* LEFT: sticky text panel */}
      <div className="cert-left-col">
        <div className="cert-left-sticky">

          <h3 className="cert-section-heading">Certifications</h3>

          <p className="cert-counter">
            {String(activeIndex + 1).padStart(2, '0')} / {String(certifications.length).padStart(2, '0')}
          </p>

          <div className="cert-info-wrap">
            <AnimatePresence mode="wait">
              <Motion.div key={activeIndex} className="cert-info-inner" initial="hidden" animate="visible" exit="exit" variants={{
                hidden: {
                  opacity: 0
                },
                visible: {
                  opacity: 1,
                  transition: {
                    staggerChildren: 0.15
                  }
                },
                exit: {
                  opacity: 0,
                  transition: {
                    staggerChildren: 0.05,
                    staggerDirection: -1
                  }
                }
              }}>
                <Motion.h4 className="cert-title" variants={{
                  hidden: {
                    opacity: 0,
                    y: 20,
                    filter: 'blur(4px)'
                  },
                  visible: {
                    opacity: 1,
                    y: 0,
                    filter: 'blur(0px)',
                    transition: {
                      duration: 0.6,
                      ease: [0.22, 1, 0.36, 1]
                    }
                  },
                  exit: {
                    opacity: 0,
                    y: -20,
                    filter: 'blur(4px)',
                    transition: {
                      duration: 0.3
                    }
                  }
                }}>
                  {activeCert.title}
                </Motion.h4>

                <Motion.p className="cert-issuer" variants={{
                  hidden: {
                    opacity: 0,
                    y: 20,
                    filter: 'blur(4px)'
                  },
                  visible: {
                    opacity: 1,
                    y: 0,
                    filter: 'blur(0px)',
                    transition: {
                      duration: 0.6,
                      ease: [0.22, 1, 0.36, 1]
                    }
                  },
                  exit: {
                    opacity: 0,
                    y: -20,
                    filter: 'blur(4px)',
                    transition: {
                      duration: 0.3
                    }
                  }
                }}>
                  {activeCert.issuer} · {activeCert.date}
                </Motion.p>

                <Motion.p className="cert-desc" variants={{
                  hidden: {
                    opacity: 0,
                    y: 20,
                    filter: 'blur(4px)'
                  },
                  visible: {
                    opacity: 1,
                    y: 0,
                    filter: 'blur(0px)',
                    transition: {
                      duration: 0.6,
                      ease: [0.22, 1, 0.36, 1]
                    }
                  },
                  exit: {
                    opacity: 0,
                    y: -20,
                    filter: 'blur(4px)',
                    transition: {
                      duration: 0.3
                    }
                  }
                }}>
                  {activeCert.description}
                </Motion.p>
              </Motion.div>
            </AnimatePresence>

            {/* The VIEW button sits permanently on screen, updating its link instantly without animating out */}
            <a href={activeCert.pdf || activeCert.image} target="_blank" rel="noopener noreferrer" className="cert-view-btn" style={{
              marginTop: 'auto',
              alignSelf: 'flex-start'
            }}>
              VIEW
            </a>
          </div>

        </div>
      </div>

      {/* RIGHT: sticky panel — all images in DOM, positioned directly by scroll progress */}
      <div className="cert-right-col">
        <div className="cert-right-sticky">
          <div className="cert-image-stack">
            {certifications.map((cert, i) => <Motion.a key={i} ref={el => {
              slideRefs.current[i] = el;
            }} className="cert-image-slide" style={{
              zIndex: i + 1
            }} href={cert.pdf || cert.image} target="_blank" rel="noopener noreferrer" initial="initial" whileHover="hover" animate="initial">
                {cert.image ? <>
                    <img src={cert.image} alt={cert.title} className="cert-block-img" style={{
                  objectPosition: ['IBM', 'EF Standard English Test', 'Huawei'].includes(cert.issuer) ? 'top' : 'center'
                }} />
                    <Motion.div className="cert-image-overlay" variants={{
                  initial: {
                    opacity: 0,
                    backdropFilter: 'blur(0px)'
                  },
                  hover: {
                    opacity: 1,
                    backdropFilter: 'blur(12px)'
                  }
                }} transition={{
                  duration: 0.3
                }}>
                      {cert.logo && <Motion.img src={cert.logo} alt={`${cert.issuer} Logo`} className="cert-logo-overlay" variants={{
                    initial: {
                      opacity: 0,
                      scale: 0.8
                    },
                    hover: {
                      opacity: 1,
                      scale: 1
                    }
                  }} transition={{
                    duration: 0.4,
                    ease: [0.16, 1, 0.3, 1]
                  }} />}
                    </Motion.div>
                  </> : <div className="cert-block-placeholder">
                    <span>{cert.title}</span>
                  </div>}
              </Motion.a>)}
          </div>
        </div>
      </div>

    </section>}</div>;
}
export default About;
