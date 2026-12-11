import sharp from 'sharp'
import { Buffer } from 'node:buffer'
import { mkdir } from 'node:fs/promises'

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#000"/>
  <path d="M72 76H112M72 76V132M72 132H112M1128 76H1088M1128 76V132M1128 132H1088" fill="none" stroke="#f22613" stroke-width="8"/>
  <text x="72" y="278" font-family="monospace" font-weight="bold" font-size="68" fill="#fff">JEREMY JOSEPH</text>
  <text x="72" y="358" font-family="monospace" font-weight="bold" font-size="68" fill="#fff">POHAR</text>
  <text x="76" y="436" font-family="monospace" font-size="26" fill="#f22613">SOFTWARE ENGINEER · FULL-STACK DEVELOPER · FOUNDER</text>
  <path d="M72 508H1128" stroke="#333"/>
  <text x="76" y="558" font-family="monospace" font-size="22" fill="#aaa">jeremyjoseph.vercel.app</text>
</svg>`
await mkdir('public/images', { recursive: true })
await sharp(Buffer.from(svg)).png().toFile('public/images/portfolio-social.png')
