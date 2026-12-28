// Original flat comic illustrations drawn for this project (see documentation/IMAGE_SOURCES.md).
import type { LucideIcon } from 'lucide-react'
import {
  Blocks, Building2, Cpu, Factory, FileText, FlaskConical, Fuel, GraduationCap, HardHat, HeartPulse,
  Landmark, Megaphone, Package, RadioTower, Search, ShoppingBag, Ship, Sprout, Truck, UserSearch, Users, Zap,
} from 'lucide-react'
import type { HeroSlide, Tone } from '../types'

const ink = 'var(--border-ink)'
const lav = 'var(--accent-lavender)'
const coral = 'var(--accent-coral)'
const mint = 'var(--accent-mint)'
const white = 'var(--text-inverse)'

export const icons: Record<string, LucideIcon> = {
  'executive-search': UserSearch,
  'talent-acquisition': Search,
  'bulk-hiring': Users,
  'resume-writing': FileText,
  manufacturing: Factory,
  epc: HardHat,
  'oil-gas-petrochemical': Fuel,
  'power-utility': Zap,
  'real-estate-construction': Building2,
  cement: Blocks,
  'shipping-logistics': Ship,
  'freight-forwarding': Truck,
  'information-technology': Cpu,
  laboratories: FlaskConical,
  education: GraduationCap,
  'retail-fmcg': ShoppingBag,
  'printing-packaging': Package,
  telecom: RadioTower,
  'fertilizer-pesticides': Sprout,
  'pr-media-advertising': Megaphone,
  'pharma-healthcare': HeartPulse,
  'banking-finance': Landmark,
}

const tones: Record<Tone, string> = { lavender: 'bg-lavender', coral: 'bg-coral', mint: 'bg-mint', paper: 'bg-paper' }

/** Picture panel for a service or industry: rings, dots and a sticker-style icon. */
export function IconPanel({ slug, tone, className = '' }: { slug: string; tone: Tone; className?: string }) {
  const Icon = icons[slug] ?? Building2
  return (
    <div aria-hidden="true" className={`relative grid aspect-[4/3] place-items-center overflow-hidden ${tones[tone]} ${className}`}>
      <span className="absolute size-44 rounded-full border-2 border-ink/25" />
      <span className="absolute size-32 rounded-full bg-inverse/50" />
      <span className="card relative grid size-20 -rotate-3 place-items-center bg-inverse">
        <Icon className="size-10" strokeWidth={1.8} />
      </span>
      <span className="absolute top-3 left-3 size-4 rounded-full border-2 border-ink bg-inverse" />
      <span className="absolute right-4 bottom-4 size-6 rotate-12 rounded-md border-2 border-ink bg-inverse" />
    </div>
  )
}

function Person({ x, y, shirt, scale = 1 }: { x: number; y: number; shirt: string; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={ink} strokeWidth="4" strokeLinejoin="round">
      <path d="M-42 92c0-32 16-50 42-50s42 18 42 50Z" fill={shirt} />
      <circle r="28" cy="8" fill={white} />
      <path d="M-28 4c4-30 48-34 56-2-18 2-36-4-44-12-2 8-6 12-12 14Z" fill={ink} />
      <path d="M-9 8v3M9 8v3M-9 21q9 7 18 0" fill="none" strokeLinecap="round" />
    </g>
  )
}

const card = (x: number, y: number, w: number, h: number, fill: string) => (
  <>
    <rect x={x + 8} y={y + 8} width={w} height={h} rx="16" fill={ink} />
    <rect x={x} y={y} width={w} height={h} rx="16" fill={fill} stroke={ink} strokeWidth="4" />
  </>
)

const spark = (x: number, y: number, fill: string) => (
  <path
    d="M0-22 6-6 22 0 6 6 0 22-6 6-22 0-6-6Z"
    transform={`translate(${x} ${y})`}
    fill={fill}
    stroke={ink}
    strokeWidth="4"
    strokeLinejoin="round"
  />
)

const scenes: Record<HeroSlide['art'], React.ReactNode> = {
  talent: (
    <>
      {card(60, 70, 230, 250, white)}
      <Person x={175} y={135} shirt={coral} />
      <path d="M100 255h150M100 285h100" stroke={ink} strokeWidth="10" strokeLinecap="round" />
      <circle cx="300" cy="250" r="62" fill={mint} stroke={ink} strokeWidth="8" />
      <path d="m345 295 38 40" stroke={ink} strokeWidth="18" strokeLinecap="round" />
      <path d="m275 250 18 18 34-36" fill="none" stroke={ink} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      {spark(340, 80, coral)}
    </>
  ),
  team: (
    <>
      {card(30, 110, 340, 210, white)}
      <Person x={105} y={180} shirt={mint} scale={0.95} />
      <Person x={295} y={180} shirt={lav} scale={0.95} />
      <Person x={200} y={150} shirt={coral} scale={1.2} />
      <path d="M30 262h340v42a16 16 0 0 1-16 16H46a16 16 0 0 1-16-16Z" fill={coral} stroke={ink} strokeWidth="4" />
      {spark(65, 70, mint)}
      {spark(335, 60, coral)}
    </>
  ),
  career: (
    <>
      {card(40, 260, 100, 70, coral)}
      {card(150, 200, 100, 130, white)}
      {card(260, 130, 100, 200, mint)}
      <Person x={90} y={164} shirt={lav} />
      <path d="M310 126V40" stroke={ink} strokeWidth="8" strokeLinecap="round" />
      <path d="M310 44h62l-16 22 16 22h-62Z" fill={coral} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="m140 90 80-40m-36-4 36 4-12 34" fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
}

export function HeroArt({ art }: { art: HeroSlide['art'] }) {
  return (
    <svg viewBox="0 0 400 350" className="mx-auto w-full max-w-md" aria-hidden="true">
      <circle cx="200" cy="190" r="155" fill={white} opacity="0.35" />
      {scenes[art]}
    </svg>
  )
}

/** City skyline used behind the core values band. */
export function Skyline() {
  const towers = [
    [0, 150, lav], [90, 90, coral], [180, 190, mint], [270, 60, lav], [360, 130, white], [450, 40, coral],
    [540, 170, lav], [630, 100, mint], [720, 200, white], [810, 70, lav], [900, 140, coral], [990, 90, mint], [1080, 160, lav], [1170, 110, coral],
  ] as const
  return (
    <svg viewBox="0 0 1260 320" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full" aria-hidden="true">
      {towers.map(([x, y, fill]) => (
        <g key={x}>
          <rect x={x} y={y} width="84" height="340" rx="10" fill={fill} stroke={ink} strokeWidth="4" />
          <path d={`M${x + 18} ${y + 30}h16m16 0h16m-48 36h16m16 0h16m-48 36h16m16 0h16`} stroke={ink} strokeWidth="12" />
        </g>
      ))}
    </svg>
  )
}
