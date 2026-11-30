import { useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import { FaGithub, FaLinkedinIn, FaInstagram } from 'react-icons/fa'
import CrtSurface from '../components/CrtSurface.jsx'
import { buildContactMessage } from '../lib/contactMessage.js'

const fieldStyle = 'block min-h-11 w-full rounded-none border-0 border-b border-white/35 bg-transparent px-0 py-2 font-primary text-[length:var(--text-input)] text-white outline-none transition-colors placeholder:text-white/40 focus:border-white disabled:opacity-50'
const buttonStyle = 'relative isolate inline-flex min-h-[var(--control-height)] cursor-pointer items-center justify-center overflow-hidden rounded-none border border-white bg-transparent px-[var(--btn-pad-x)] py-[var(--btn-pad-y)] font-primary text-[length:var(--btn-font)] font-semibold leading-none tracking-[var(--track-2)] text-white no-underline transition-colors duration-300 before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-white before:transition-transform before:duration-300 before:content-[\'\'] hover:text-black hover:before:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait disabled:opacity-50 motion-reduce:transition-none motion-reduce:before:transition-none'
const socialButtonStyle = buttonStyle.replace('before:origin-left before:scale-x-0', 'before:origin-bottom before:scale-y-0').replace('hover:before:scale-x-100', 'hover:before:scale-y-100')
const socials = [
  { label: 'LINKEDIN', icon: <FaLinkedinIn className="size-[1.15em]" aria-hidden="true" />, href: 'https://www.linkedin.com/in/jeremyjosephpohar/' },
  { label: 'GITHUB', icon: <FaGithub className="size-[1.15em]" aria-hidden="true" />, href: 'https://github.com/CaffeinatedR4t' },
  { label: 'INSTAGRAM', icon: <FaInstagram className="size-[1.15em]" aria-hidden="true" />, href: 'https://instagram.com/jeremyjpohar' },
]

export default function ContactPage() {
  const submittingRef = useRef(false)
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })

  const submit = async event => {
    event.preventDefault()
    if (submittingRef.current) return
    const form = event.currentTarget
    let payload
    try {
      payload = buildContactMessage(Object.fromEntries(new FormData(form)))
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
      return
    }
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    if ([serviceId, templateId, publicKey].some(value => !value || value.startsWith('YOUR_'))) {
      setStatus({ type: 'error', message: 'Please email me directly at jeremy.yosep@gmail.com.' })
      return
    }
    submittingRef.current = true
    setSending(true)
    setStatus({ type: '', message: '' })
    try {
      await emailjs.send(serviceId, templateId, payload, publicKey)
      form.reset()
      setStatus({ type: 'success', message: 'Message sent. Thank you for reaching out.' })
    } catch {
      setStatus({ type: 'error', message: 'Could not send your message. Please try again or email jeremy.yosep@gmail.com.' })
    } finally {
      submittingRef.current = false
      setSending(false)
    }
  }

  return <main className="relative min-h-[100svh] bg-black px-[var(--page-gutter)] pt-[var(--page-top)] pb-[calc(var(--bottom-nav-height)+var(--dock-offset)+var(--space-12))] font-primary text-white">
    <header className="fixed inset-x-0 top-0 z-20 grid grid-cols-3 items-center px-[var(--header-gutter)] py-[var(--header-pad-y)] font-primary text-[length:var(--text-xs)] leading-[1.7] tracking-[0.12em] text-white mix-blend-difference max-[640px]:grid-cols-[1fr_auto] max-[640px]:gap-y-2">
      <h1 className="m-0 font-accent text-[length:var(--text-page-title)] font-bold leading-none tracking-normal max-[640px]:row-span-2 max-[380px]:text-[length:var(--text-page-title)]">CONTACT</h1>
      <a href="mailto:jeremy.yosep@gmail.com" className="whitespace-nowrap text-center no-underline hover:underline focus-visible:outline-2 focus-visible:outline-white max-[640px]:text-right max-[640px]:text-[length:var(--text-2xs)] max-[640px]:tracking-normal">jeremy.yosep@gmail.com</a>
      <a href="tel:+6289513349197" className="whitespace-nowrap text-right no-underline hover:underline focus-visible:outline-2 focus-visible:outline-white max-[640px]:text-[length:var(--text-2xs)] max-[640px]:tracking-normal">+62 895 1334 9197</a>
    </header>

    <CrtSurface flow pinHorizontalEdges unfilteredSelectors="input, textarea, button, nav a">
    <div className="mx-auto flex min-h-[calc(100svh-var(--page-top)-var(--bottom-nav-height)-var(--dock-offset)-var(--space-12))] w-full max-w-[var(--content-form)] flex-col justify-center">
      <form onSubmit={submit} onChange={() => { if (status.message) setStatus({ type: '', message: '' }) }} aria-label="Contact form" className="w-full">
        <fieldset disabled={sending} className="m-0 grid min-w-0 grid-cols-1 gap-y-6 border-0 p-0">
          <div>
            <label htmlFor="contact-name" className="mb-2 block text-[length:var(--text-field-label)] font-medium">Name<span className="text-accent-red">*</span></label>
            <input id="contact-name" name="name" type="text" autoComplete="name" placeholder="John" required maxLength={120} className={fieldStyle} />
          </div>
          <div>
            <label htmlFor="contact-email" className="mb-2 block text-[length:var(--text-field-label)] font-medium">Email<span className="text-accent-red">*</span></label>
            <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="contact@gmail.com" required maxLength={254} className={fieldStyle} />
          </div>
          <div className="min-w-0">
            <label htmlFor="contact-phone" className="mb-2 block text-[length:var(--text-field-label)] font-medium">Phone</label>
            <input id="contact-phone" name="phone" type="tel" autoComplete="tel" placeholder="+1 (123) 456-7890" maxLength={40} className={fieldStyle} />
          </div>
          <div className="min-w-0">
            <label htmlFor="contact-message" className="mb-2 block text-[length:var(--text-field-label)] font-medium">Message<span className="text-accent-red">*</span></label>
            <textarea id="contact-message" name="message" rows={3} placeholder="Project inquiry..." required maxLength={5000} className={`${fieldStyle} min-h-24 resize-y`} />
          </div>
        </fieldset>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <button type="submit" disabled={sending} className={buttonStyle}>{sending ? 'SENDING...' : 'SEND'}</button>
          <nav aria-label="Social profiles" className="ml-auto flex items-center gap-3">
            {socials.map(({ label, href, icon }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={`${socialButtonStyle} aspect-square w-[var(--control-height)] px-0!`}>
              {icon}
            </a>)}
          </nav>
        </div>
        <p role={status.type === 'error' ? 'alert' : 'status'} aria-live="polite" className="mt-4 mb-0 text-xs leading-relaxed">{status.message}</p>
      </form>
    </div>
    </CrtSurface>
  </main>
}
