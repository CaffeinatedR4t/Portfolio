import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FaGithub, FaFilePdf, FaTimes, FaExternalLinkAlt, FaArrowRight } from 'react-icons/fa'
import { projects as projectsData } from '../data/projects.js'
import './ProjectDirectory.css'

const easeOutExpo = [0.16, 1, 0.3, 1]

const headerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: easeOutExpo }
  }
}

const listContainerVariants = {
  hidden: {},
  visible: {
    transition: { delayChildren: 0.3, staggerChildren: 0.08 }
  }
}

const rowVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: easeOutExpo }
  }
}

const modalOverlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3, ease: easeOutExpo } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: easeOutExpo } }
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.5, ease: easeOutExpo }
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 10,
    transition: { duration: 0.25, ease: easeOutExpo }
  }
}



// ponytail: App.jsx already plays this sound globally on .project-list-row hover

function ProjectDirectory() {
  const [selectedProject, setSelectedProject] = useState(null)
  const [hoveredProject, setHoveredProject] = useState(null)
  const [smoothPos, setSmoothPos] = useState({ x: 0, y: 0 })
  const animFrameRef = useRef(null)
  const targetPos = useRef({ x: 0, y: 0 })

  // Smooth gliding cursor follow
  useEffect(() => {
    const lerp = (start, end, t) => start + (end - start) * t

    const animate = () => {
      setSmoothPos(prev => ({
        x: lerp(prev.x, targetPos.current.x, 0.12),
        y: lerp(prev.y, targetPos.current.y, 0.12)
      }))
      animFrameRef.current = requestAnimationFrame(animate)
    }

    animFrameRef.current = requestAnimationFrame(animate)
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [])

  const handleMouseMove = (e) => {
    targetPos.current = { x: e.clientX, y: e.clientY }
  }

  const handleProjectClick = (project) => {
    setSelectedProject(project)
    document.body.style.overflow = 'hidden'
    if (window.lenis) window.lenis.stop()
  }

  const handleCloseModal = () => {
    setSelectedProject(null)
    document.body.style.overflow = ''
    if (window.lenis) window.lenis.start()
  }

  return (
    <section id="projects" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: easeOutExpo, delay: 0.2 }}
        >
          <h2 className="section-title">WORKS</h2>
        </motion.div>
      </div>

      <div className="project-list-container">
        <motion.div
          className="project-list"
          variants={listContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          transition={{ delayChildren: 0.3, staggerChildren: 0.08 }}
        >
            {projectsData.map((project, index) => (
              <motion.div
                key={project.id}
                className={`project-list-row${hoveredProject?.id === project.id ? ' is-hovered' : ''}`}
                variants={rowVariants}
                onClick={() => handleProjectClick(project)}
                onMouseEnter={() => setHoveredProject(project)}
                onMouseLeave={() => setHoveredProject(null)}
                onMouseMove={handleMouseMove}
              >
                <div className="col-icon">
                  <svg 
                    width="20" 
                    height="20" 
                    viewBox="0 0 24 24" 
                    fill="currentColor" 
                    className="folder-icon"
                  >
                    <path d="M2 3h7.5l2 2.5H22v15.5H2V3z" fillOpacity="0.4" />
                    <path d="M2 8h20v13H2V8z" />
                  </svg>
                </div>
                <div className="col-name">
                  <span className="project-title-text">{project.title}</span>
                </div>
                <div className="col-type">
                  <span className="project-tags-text">{project.tags.join(', ')}</span>
                </div>
                <div className="col-date">
                  <span className="project-date-text">{project.date}</span>
                </div>
                <div className="col-arrow">
                  <FaArrowRight className="arrow-icon" />
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

      <div className="all-works-row">
        <Link to="/work" className="all-works-link">
          All Works <FaArrowRight aria-hidden="true" />
        </Link>
      </div>

      {/* Floating Glide Image Component */}
      {hoveredProject && (
        <div 
          className="floating-image-container"
          style={{ 
            left: `${smoothPos.x}px`, 
            top: `${smoothPos.y}px` 
          }}
        >
          <img 
            src={hoveredProject.image} 
            alt={hoveredProject.title} 
            className="floating-image"
          />
          <div className="floating-image-label">
            <span>{hoveredProject.role}</span>
          </div>
        </div>
      )}

      {/* Project Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            className="project-modal-overlay"
            onClick={handleCloseModal}
            variants={modalOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <motion.div
              className="project-modal"
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent="true"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <button className="modal-close-btn" onClick={handleCloseModal}>
                <FaTimes />
              </button>

              {/* Top — Image Banner */}
              <div className="modal-image-section">
                <img 
                  src={selectedProject.image} 
                  alt={selectedProject.title}
                  className="modal-image"
                />
                <div className="modal-image-overlay">
                  <span className="modal-number">#{selectedProject.number}</span>
                </div>
              </div>

              {/* Bottom — Info Grid */}
              <div className="modal-body">
                <div className="modal-body-left">
                  <div className="modal-header">
                    <h2>{selectedProject.title}</h2>
                    <div className="modal-meta-row">
                      <span className="modal-role">{selectedProject.role}</span>
                      <span className="modal-date">{selectedProject.date}</span>
                    </div>
                  </div>
                  <p className="modal-description">{selectedProject.fullDescription}</p>
                </div>

                <div className="modal-body-right">
                  <div className="modal-tags">
                    <h4>Tech Stack</h4>
                    <div className="tags-list">
                      {selectedProject.tags.map((tag, idx) => (
                        <span key={idx} className="tag">{tag}</span>
                      ))}
                    </div>
                  </div>

                  <div className="modal-links">
                    {selectedProject.github && (
                      <a 
                        href={selectedProject.github} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="modal-link-btn"
                      >
                        <FaGithub /> Frontend
                      </a>
                    )}
                    {selectedProject.githubBackend && (
                      <a 
                        href={selectedProject.githubBackend} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="modal-link-btn"
                      >
                        <FaGithub /> Backend
                      </a>
                    )}
                    {selectedProject.external && (
                      <a 
                        href={selectedProject.external} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="modal-link-btn modal-link-btn--primary"
                      >
                        <FaExternalLinkAlt /> Live Site
                      </a>
                    )}
                    {selectedProject.pdf && (
                      <a 
                        href={selectedProject.pdf} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="modal-link-btn"
                      >
                        <FaFilePdf /> View PDF
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default ProjectDirectory
