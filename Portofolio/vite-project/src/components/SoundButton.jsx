import { FaVolumeUp, FaVolumeMute } from 'react-icons/fa'
import { soundButton } from '../styles/layout.js'

export default function SoundButton({ isMuted, onToggle, mobile = false }) {
  return <button
    type="button"
    className={`mute-btn ${mobile
      ? 'relative flex size-[44px] shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-[16px] text-white'
      : `${soundButton} max-[968px]:hidden`}`}
    onClick={onToggle}
    aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
    aria-pressed={!isMuted}
    title={isMuted ? 'Unmute' : 'Mute'}
  >
    {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
  </button>
}
