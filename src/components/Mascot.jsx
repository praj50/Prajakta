import { useId } from 'react'
import { motion } from 'framer-motion'

const SKIN = '#d29b78'
const HAIR = '#1b0f2e'
const HOOD = '#14102a'

const ARMS = {
  wave: { l: 'M72 188 Q50 228 62 266', r: 'M168 188 Q206 182 208 128', hl: [62, 268], hr: [208, 122] },
  point: { l: 'M72 188 Q50 228 62 266', r: 'M168 188 Q210 198 232 172', hl: [62, 268], hr: [234, 170] },
  laptop: { l: 'M72 188 Q46 232 84 254', r: 'M168 188 Q194 232 156 254', hl: [84, 254], hr: [156, 254] },
  flag: { l: 'M72 188 Q50 228 62 266', r: 'M168 188 Q204 214 192 178', hl: [62, 268], hr: [192, 174] },
  wrench: { l: 'M72 188 Q50 228 62 266', r: 'M168 188 Q206 198 200 162', hl: [62, 268], hr: [200, 158] },
  thumb: { l: 'M72 188 Q50 228 62 266', r: 'M168 188 Q208 202 198 152', hl: [62, 268], hr: [198, 148] },
  phone: { l: 'M72 188 Q50 228 62 266', r: 'M168 188 Q204 194 196 152', hl: [62, 268], hr: [196, 148] },
}

function Extra({ pose }) {
  switch (pose) {
    case 'laptop':
      return (
        <g>
          <rect x="76" y="212" width="88" height="56" rx="7" fill="#0b0b18" stroke="#22d3ee" strokeWidth="2" />
          <text x="120" y="248" textAnchor="middle" fontSize="20" fontWeight="800" fill="#22d3ee" fontFamily="Unbounded, sans-serif" style={{ filter: 'drop-shadow(0 0 6px #22d3ee)' }}>
            {'</>'}
          </text>
          <rect x="68" y="270" width="104" height="6" rx="3" fill="#2a2250" />
        </g>
      )
    case 'flag':
      return (
        <g>
          <line x1="192" y1="182" x2="192" y2="66" stroke="#c4b5fd" strokeWidth="3.5" strokeLinecap="round" />
          <path className="flag" d="M192 68 L232 82 L192 98 Z" fill="#22d3ee" style={{ filter: 'drop-shadow(0 0 8px #22d3ee)' }} />
        </g>
      )
    case 'wrench':
      return (
        <g transform="translate(200 156) rotate(-28)">
          <rect x="-4.5" y="-30" width="9" height="62" rx="4.5" fill="#22d3ee" style={{ filter: 'drop-shadow(0 0 6px #22d3ee)' }} />
          <circle cy="-36" r="12" fill="none" stroke="#22d3ee" strokeWidth="7" style={{ filter: 'drop-shadow(0 0 6px #22d3ee)' }} />
          <rect x="-5.5" y="-54" width="11" height="14" fill="#07060d" />
        </g>
      )
    case 'phone':
      return (
        <g transform="translate(198 142) rotate(12)">
          <rect x="-15" y="-38" width="30" height="52" rx="7" fill="#0b0b18" stroke="#22d3ee" strokeWidth="2" />
          <rect x="-9" y="-28" width="18" height="8" rx="4" fill="#8b5cf6" />
          <rect x="-9" y="-16" width="12" height="8" rx="4" fill="#22d3ee" opacity=".8" />
          <circle className="ping" cx="12" cy="-36" r="4.5" fill="#f472b6" />
        </g>
      )
    default:
      return null
  }
}

export default function Mascot({ pose = 'wave', say, flip = false, inline = false }) {
  const uid = useId().replace(/:/g, '')
  const a = ARMS[pose]
  const rightArm = (
    <g className={pose === 'wave' ? 'arm-wave' : undefined}>
      <path d={a.r} fill="none" stroke="#3b1d8f" strokeWidth="27" strokeLinecap="round" />
      <path d={a.r} fill="none" stroke={HOOD} strokeWidth="23" strokeLinecap="round" />
      {pose !== 'laptop' && <Extra pose={pose} />}
      <circle cx={a.hr[0]} cy={a.hr[1]} r="11" fill={SKIN} />
      {pose === 'thumb' && <rect x={a.hr[0] - 4.5} y={a.hr[1] - 28} width="9" height="20" rx="4.5" fill={SKIN} />}
      {pose === 'point' && <rect x={a.hr[0]} y={a.hr[1] - 14} width="20" height="8" rx="4" fill={SKIN} transform={`rotate(-35 ${a.hr[0]} ${a.hr[1]})`} />}
      {pose === 'wave' && [-6, 0, 6].map((d) => <rect key={d} x={a.hr[0] + d - 2.5} y={a.hr[1] - 22} width="5" height="14" rx="2.5" fill={SKIN} />)}
    </g>
  )
  return (
    <motion.figure
      className={`mascot${inline ? ' inline' : ''}${flip ? ' flip' : ''}`}
      aria-hidden="true"
      initial={{ opacity: 0, y: 24, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {say && (
        <motion.figcaption
          className="mascot-bubble"
          initial={{ opacity: 0, scale: 0.7 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.55, type: 'spring', stiffness: 260, damping: 18 }}
        >
          {say}
        </motion.figcaption>
      )}
      <svg viewBox="0 0 250 300" role="presentation">
        <defs>
          <linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.78" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
          <mask id={`m${uid}`}>
            <rect width="250" height="300" fill={`url(#g${uid})`} />
          </mask>
        </defs>
        <ellipse cx="120" cy="290" rx="92" ry="11" fill="#8b5cf6" opacity=".25" />
        <ellipse cx="120" cy="290" rx="92" ry="11" fill="none" stroke="#22d3ee" strokeWidth="1.5" />
        <ellipse className="ring2" cx="120" cy="290" rx="112" ry="14" fill="none" stroke="#8b5cf6" strokeWidth="1" strokeDasharray="6 10" />
        <g mask={`url(#m${uid})`}>
          {/* ponytail + back hair */}
          <g className="tail">
            <path d="M150 64 C214 58 226 132 198 196 C190 150 172 112 150 100 Z" fill={HAIR} />
            <path d="M158 80 C196 84 208 130 196 170" fill="none" stroke="#8b5cf6" strokeWidth="2" opacity=".6" />
            <circle cx="152" cy="74" r="6" fill="#22d3ee" style={{ filter: 'drop-shadow(0 0 6px #22d3ee)' }} />
          </g>
          <ellipse cx="120" cy="100" rx="51" ry="55" fill={HAIR} />
          {/* neck + body */}
          <rect x="108" y="140" width="24" height="32" rx="10" fill="#b9805f" />
          <path d="M60 184 Q70 166 100 160 L140 160 Q170 166 180 184 L192 300 L48 300 Z" fill={HOOD} stroke="#8b5cf6" strokeWidth="2" />
          <ellipse cx="120" cy="167" rx="28" ry="10" fill="#1d1740" stroke="#8b5cf6" strokeWidth="2" />
          <path d="M108 172 L106 204 M132 172 L134 204" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
          <text x="120" y="236" textAnchor="middle" fontSize="17" fontWeight="800" fill="#22d3ee" fontFamily="Unbounded, sans-serif" style={{ filter: 'drop-shadow(0 0 5px #22d3ee)' }}>
            {'</>'}
          </text>
          {pose === 'laptop' && <Extra pose="laptop" />}
          {/* left arm */}
          <path d={a.l} fill="none" stroke="#3b1d8f" strokeWidth="27" strokeLinecap="round" />
          <path d={a.l} fill="none" stroke={HOOD} strokeWidth="23" strokeLinecap="round" />
          <circle cx={a.hl[0]} cy={a.hl[1]} r="11" fill={SKIN} />
          {rightArm}
          {/* head */}
          <ellipse cx="120" cy="106" rx="42" ry="48" fill={SKIN} />
          <path d="M80 112 Q72 146 84 164 Q90 134 90 108 Z" fill={HAIR} />
          <path d="M160 112 Q168 146 156 164 Q150 134 150 108 Z" fill={HAIR} />
          <path d="M76 106 C70 50 170 38 164 106 C152 80 132 72 110 64 C102 84 90 98 76 106 Z" fill={HAIR} />
          <path d="M92 70 Q120 54 150 74" fill="none" stroke="#8b5cf6" strokeWidth="2.5" opacity=".7" strokeLinecap="round" />
          {/* headphones */}
          <path d="M72 112 C66 28 174 28 168 112" fill="none" stroke="#22d3ee" strokeWidth="5" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 5px #22d3ee)' }} />
          <rect x="62" y="92" width="18" height="38" rx="9" fill="#1a1236" stroke="#8b5cf6" strokeWidth="2.5" />
          <rect x="160" y="92" width="18" height="38" rx="9" fill="#1a1236" stroke="#8b5cf6" strokeWidth="2.5" />
          <path d="M66 128 Q70 156 98 150" fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="100" cy="150" r="4.5" fill="#22d3ee" style={{ filter: 'drop-shadow(0 0 5px #22d3ee)' }} />
          {/* face */}
          <g className="blink">
            <ellipse cx="104" cy="112" rx="4.8" ry="6.4" fill="#120a1e" />
            <ellipse cx="136" cy="112" rx="4.8" ry="6.4" fill="#120a1e" />
            <circle cx="105.6" cy="109.6" r="1.7" fill="#fff" />
            <circle cx="137.6" cy="109.6" r="1.7" fill="#fff" />
          </g>
          <path d="M98 107 l-5 -3.5 M142 107 l5 -3.5" stroke="#120a1e" strokeWidth="2" strokeLinecap="round" />
          <path d="M95 98 Q104 92 113 97 M127 97 Q136 92 145 98" fill="none" stroke={HAIR} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M120 118 q-4 9 1 10" fill="none" stroke="#b9805f" strokeWidth="2" strokeLinecap="round" />
          <path d="M107 134 Q120 146 133 134" fill="none" stroke="#8a3b3b" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="92" cy="127" rx="7" ry="4" fill="#f08ab0" opacity=".35" />
          <ellipse cx="148" cy="127" rx="7" ry="4" fill="#f08ab0" opacity=".35" />
        </g>
      </svg>
    </motion.figure>
  )
}
