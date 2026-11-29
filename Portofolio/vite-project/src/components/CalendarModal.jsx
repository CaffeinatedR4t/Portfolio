import { componentUtilities } from "../styles/componentUtilities.js";
import React, { useEffect } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { MdClose } from 'react-icons/md';
export default function CalendarModal({
  isOpen,
  onClose
}) {
  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);
  return <div className={componentUtilities.CalendarModal}>{<AnimatePresence>
      {isOpen && <Motion.div className="calendar-modal-overlay" initial={{
        opacity: 0
      }} animate={{
        opacity: 1
      }} exit={{
        opacity: 0
      }} transition={{
        duration: 0.3
      }} onClick={onClose}>
          <Motion.div className="calendar-modal-content" initial={{
          y: 30,
          opacity: 0,
          scale: 0.95
        }} animate={{
          y: 0,
          opacity: 1,
          scale: 1
        }} exit={{
          y: 20,
          opacity: 0,
          scale: 0.95
        }} transition={{
          duration: 0.4,
          ease: [0.16, 1, 0.3, 1]
        }} onClick={e => e.stopPropagation()}>
            <button className="calendar-close-btn" onClick={onClose} aria-label="Close Calendar">
              <MdClose />
            </button>
            
            <div className="calendar-iframe-wrapper">
              <iframe src="https://calendar.app.google/W53FCEXYPugPNAns6?gv=true" style={{
              border: 0
            }} width="100%" height="100%" frameBorder="0" title="Google Calendar Booking" className="actual-iframe"></iframe>
            </div>
          </Motion.div>
        </Motion.div>}
    </AnimatePresence>}</div>;
}
