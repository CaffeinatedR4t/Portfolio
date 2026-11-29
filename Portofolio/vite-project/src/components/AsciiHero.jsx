import { componentUtilities } from "../styles/componentUtilities.js";
import { useEffect, useRef } from 'react';
import { mountAsciiHero } from '../lib/asciiHeroRenderer.js';
export default function AsciiHero() {
  const canvasRef = useRef(null);
  useEffect(() => mountAsciiHero(canvasRef.current), []);
  return <div className={componentUtilities.AsciiHero}>{<div className="ascii-hero" aria-hidden="true">
      <canvas ref={canvasRef} className="ascii-hero-canvas" />
    </div>}</div>;
}
