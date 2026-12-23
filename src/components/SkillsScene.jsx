import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { skillGroups } from '../data'
import { usePillTexture, useGlowText } from './textures'

function Node({ label, color, position, onHover }) {
  const map = usePillTexture(label, color)
  const ref = useRef()
  const hovered = useRef(false)
  useFrame(() => {
    const s = THREE.MathUtils.lerp(ref.current.scale.x, hovered.current ? 1.3 : 1, 0.15)
    ref.current.scale.set(s * 2.5, s * 0.625, 1)
  })
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <sprite
        ref={ref}
        position={[0, 0.5, 0]}
        scale={[2.5, 0.625, 1]}
        onPointerOver={(e) => {
          e.stopPropagation()
          hovered.current = true
          onHover({ label, color })
        }}
        onPointerOut={() => {
          hovered.current = false
          onHover(null)
        }}
      >
        <spriteMaterial map={map} transparent depthWrite={false} />
      </sprite>
    </group>
  )
}

function Orbit({ radius, color }) {
  const geo = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius))
    }
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [radius])
  return (
    <line geometry={geo}>
      <lineBasicMaterial color={color} transparent opacity={0.28} />
    </line>
  )
}

function Universe({ onHover, drag }) {
  const group = useRef()
  const core = useRef()
  const wp = useGlowText('WordPress', '#8b5cf6', 74)
  const nodes = useMemo(
    () =>
      skillGroups.flatMap((g, gi) =>
        g.items.map((label, i) => {
          const a = (i / g.items.length) * Math.PI * 2 + gi * 0.9
          return {
            label,
            color: g.color,
            position: [Math.cos(a) * g.radius, Math.sin(a * 2 + gi) * 0.35, Math.sin(a) * g.radius],
          }
        }),
      ),
    [],
  )
  useFrame((s, dt) => {
    const d = drag.current
    group.current.rotation.y += dt * 0.12 + d.vx
    d.vx *= 0.92
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0.32 + s.pointer.y * 0.12, 0.05)
    core.current.rotation.y += dt * 0.5
    core.current.rotation.x += dt * 0.2
  })
  return (
    <group ref={group}>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial color="#8b5cf6" wireframe emissive="#8b5cf6" emissiveIntensity={1.4} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.55, 24, 24]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.22} />
      </mesh>
      <sprite position={[0, 1.35, 0]} scale={[2.8, 1.4, 1]}>
        <spriteMaterial map={wp} transparent depthWrite={false} />
      </sprite>
      {skillGroups.map((g) => (
        <Orbit key={g.name} radius={g.radius} color={g.color} />
      ))}
      {nodes.map((n) => (
        <Node key={n.label} {...n} onHover={onHover} />
      ))}
    </group>
  )
}

export default function SkillsScene({ active, onHover }) {
  const drag = useRef({ down: false, x: 0, vx: 0 })
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  return (
    <div
      className="canvas-fill"
      data-cursor="drag"
      onPointerDown={(e) => {
        drag.current.down = true
        drag.current.x = e.clientX
        e.currentTarget.setPointerCapture?.(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!drag.current.down) return
        drag.current.vx = (e.clientX - drag.current.x) * 0.004
        drag.current.x = e.clientX
      }}
      onPointerUp={() => (drag.current.down = false)}
      onPointerCancel={() => (drag.current.down = false)}
      style={{ touchAction: 'pan-y' }}
    >
      <Canvas
        dpr={[1, 1.6]}
        frameloop={active && !reduced ? 'always' : 'demand'}
        camera={{ position: [0, 2.2, 12.5], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
        aria-hidden="true"
      >
        <ambientLight intensity={0.8} />
        <pointLight position={[0, 3, 4]} intensity={30} color="#22d3ee" />
        <Universe onHover={onHover} drag={drag} />
      </Canvas>
    </div>
  )
}
