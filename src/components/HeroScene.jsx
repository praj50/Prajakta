import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import {
  useGlowText,
  useCodePanelTexture,
  useStorePanelTexture,
  useKeyboardTexture,
} from './textures'

const SKIN = '#d29b78'
const HAIR = '#1b0f2e'
const HOODIE = '#14102a'
const lerp = THREE.MathUtils.lerp

/** Straight glowing rod between two points. */
function Rod({ a, b, r = 0.012, color = '#22d3ee' }) {
  const { pos, quat, len } = useMemo(() => {
    const A = new THREE.Vector3(...a)
    const B = new THREE.Vector3(...b)
    const dir = B.clone().sub(A)
    const len = dir.length()
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
    return { pos: A.add(B).multiplyScalar(0.5), quat, len }
  }, [a, b])
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r, r, len, 8]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} />
    </mesh>
  )
}

const hairMat = { color: HAIR, roughness: 0.35, metalness: 0.4, emissive: '#2b1056', emissiveIntensity: 0.5 }

function Arm({ side, armRef, foreRef }) {
  const s = side
  return (
    <group ref={armRef} position={[0.4 * s, 0.38, 0]} rotation={[-0.7, 0, -0.14 * s]}>
      <mesh position={[0, -0.18, 0]}>
        <capsuleGeometry args={[0.078, 0.22, 6, 14]} />
        <meshStandardMaterial color={HOODIE} roughness={0.7} emissive="#3b1d8f" emissiveIntensity={0.25} />
      </mesh>
      <group ref={foreRef} position={[0, -0.36, 0]} rotation={[-0.8, 0, 0]}>
        <mesh position={[0, -0.17, 0]}>
          <capsuleGeometry args={[0.066, 0.2, 6, 14]} />
          <meshStandardMaterial color={HOODIE} roughness={0.7} emissive="#3b1d8f" emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[0, -0.36, 0]}>
          <sphereGeometry args={[0.062, 16, 16]} />
          <meshStandardMaterial color={SKIN} roughness={0.6} />
        </mesh>
      </group>
    </group>
  )
}

function Character() {
  const root = useRef()
  const head = useRef()
  const tail = useRef()
  const armL = useRef()
  const armR = useRef()
  const foreL = useRef()
  const foreR = useRef()
  const ring = useRef()
  const emblem = useGlowText('</>', '#8b5cf6', 130)

  useFrame((s) => {
    const t = s.clock.elapsedTime
    const { x, y } = s.pointer
    root.current.rotation.y = lerp(root.current.rotation.y, -0.3 + x * 0.3, 0.06)
    root.current.position.y = -0.12 + Math.sin(t * 1.3) * 0.03
    head.current.rotation.y = lerp(head.current.rotation.y, 0.3 + x * 0.55, 0.08)
    head.current.rotation.x = lerp(head.current.rotation.x, -y * 0.3 + Math.sin(t * 0.9) * 0.02, 0.08)
    head.current.rotation.z = lerp(head.current.rotation.z, -x * 0.06, 0.08)
    tail.current.rotation.x = 0.35 + Math.sin(t * 1.6) * 0.1
    tail.current.rotation.z = Math.sin(t * 1.1) * 0.12 - x * 0.1
    foreR.current.rotation.x = -0.8 + Math.sin(t * 9) * 0.05
    foreL.current.rotation.x = -0.8 + Math.sin(t * 9 + 2) * 0.05
    armR.current.rotation.x = -0.7 + Math.sin(t * 1.3) * 0.02
    armL.current.rotation.x = -0.7 + Math.sin(t * 1.3 + 1) * 0.02
    ring.current.rotation.z = t * 0.4
  })

  return (
    <group ref={root} scale={1.05}>
      {/* torso */}
      <mesh scale={[1.05, 1, 0.75]}>
        <capsuleGeometry args={[0.3, 0.55, 8, 20]} />
        <meshStandardMaterial color={HOODIE} roughness={0.65} emissive="#3b1d8f" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0.05, 0.235]}>
        <planeGeometry args={[0.28, 0.14]} />
        <meshBasicMaterial map={emblem} transparent depthWrite={false} />
      </mesh>
      {/* hologram skirt tapering below the waist */}
      <mesh position={[0, -1.0, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.36, 0.9, 28, 4, true]} />
        <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.28} />
      </mesh>
      <mesh position={[0, -1.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.95, 48]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.12} />
      </mesh>
      <mesh position={[0, -1.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.95, 0.012, 8, 80]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>
      <mesh ref={ring} position={[0, -1.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.2, 0.01, 8, 6]} />
        <meshBasicMaterial color="#8b5cf6" />
      </mesh>

      {/* neck + collar */}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.085, 0.095, 0.22, 16]} />
        <meshStandardMaterial color={SKIN} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.85, 1]}>
        <torusGeometry args={[0.16, 0.045, 12, 28]} />
        <meshStandardMaterial color={HOODIE} emissive="#8b5cf6" emissiveIntensity={0.7} roughness={0.6} />
      </mesh>

      <Arm side={1} armRef={armR} foreRef={foreR} />
      <Arm side={-1} armRef={armL} foreRef={foreL} />

      {/* head */}
      <group ref={head} position={[0, 0.95, 0]}>
        <mesh scale={[0.92, 1.05, 0.95]}>
          <sphereGeometry args={[0.3, 32, 24]} />
          <meshStandardMaterial color={SKIN} roughness={0.55} />
        </mesh>
        {/* hair: back + top shell, fringe, side locks, ponytail */}
        <mesh position={[0, 0.03, -0.03]} scale={[1, 1.02, 1.02]}>
          <sphereGeometry args={[0.325, 40, 28, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0, 2.05]} />
          <meshStandardMaterial {...hairMat} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.035, -0.02]} scale={[1, 1.02, 1.02]}>
          <sphereGeometry args={[0.33, 40, 16, Math.PI / 2 - 1.15, 2.3, 0, 0.95]} />
          <meshStandardMaterial {...hairMat} side={THREE.DoubleSide} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.285 * s, -0.07, 0.1]} rotation={[0, 0, 0.05 * s]}>
            <capsuleGeometry args={[0.032, 0.26, 4, 10]} />
            <meshStandardMaterial {...hairMat} />
          </mesh>
        ))}
        <group ref={tail} position={[0, 0.12, -0.32]}>
          <mesh position={[0, -0.28, -0.02]}>
            <capsuleGeometry args={[0.07, 0.42, 6, 14]} />
            <meshStandardMaterial {...hairMat} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.075, 0.016, 8, 18]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.6} />
          </mesh>
        </group>
        {/* face */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[0.105 * s, 0.03, 0.262]} scale={[1, 1.15, 0.55]}>
              <sphereGeometry args={[0.034, 16, 16]} />
              <meshStandardMaterial color="#120a1e" roughness={0.2} />
            </mesh>
            <mesh position={[0.113 * s, 0.045, 0.278]}>
              <sphereGeometry args={[0.011, 8, 8]} />
              <meshBasicMaterial color="#9ff3ff" />
            </mesh>
            <mesh position={[0.105 * s, 0.1, 0.255]} rotation={[0, 0, -0.08 * s]}>
              <boxGeometry args={[0.075, 0.012, 0.012]} />
              <meshStandardMaterial color={HAIR} />
            </mesh>
            <mesh position={[0.15 * s, -0.04, 0.235]}>
              <circleGeometry args={[0.032, 16]} />
              <meshBasicMaterial color="#f08ab0" transparent opacity={0.28} />
            </mesh>
            {/* headphone cup */}
            <mesh position={[0.372 * s, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.095, 0.095, 0.075, 28]} />
              <meshStandardMaterial color="#1a1236" emissive="#8b5cf6" emissiveIntensity={1.1} roughness={0.3} metalness={0.6} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.01, 0.285]}>
          <sphereGeometry args={[0.018, 12, 12]} />
          <meshStandardMaterial color="#bb805f" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.095, 0.262]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.055, 0.007, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#8a3b3b" />
        </mesh>
        {/* headband + mic */}
        <mesh position={[0, 0, 0]}>
          <torusGeometry args={[0.39, 0.016, 8, 40, Math.PI]} />
          <meshStandardMaterial color="#1a1236" emissive="#22d3ee" emissiveIntensity={1} metalness={0.6} roughness={0.3} />
        </mesh>
        <Rod a={[-0.37, -0.02, 0.06]} b={[-0.2, -0.15, 0.25]} r={0.01} color="#22d3ee" />
        <mesh position={[-0.2, -0.15, 0.25]}>
          <sphereGeometry args={[0.027, 12, 12]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={2} />
        </mesh>
      </group>
    </group>
  )
}

function HoloPanels() {
  const code = useCodePanelTexture()
  const store = useStorePanelTexture()
  const keys = useKeyboardTexture()
  const a = useRef()
  const b = useRef()
  useFrame((s) => {
    const t = s.clock.elapsedTime
    a.current.position.y = 0.55 + Math.sin(t * 0.9) * 0.05
    b.current.position.y = 0.15 + Math.sin(t * 1.1 + 1) * 0.05
  })
  return (
    <>
      <group ref={a} position={[-1.15, 0.55, 0.35]} rotation={[0, 0.5, 0]}>
        <mesh>
          <planeGeometry args={[1.1, 0.72]} />
          <meshBasicMaterial map={code} transparent depthWrite={false} />
        </mesh>
      </group>
      <group ref={b} position={[1.12, 0.15, 0.2]} rotation={[0, -0.5, 0]}>
        <mesh>
          <planeGeometry args={[0.72, 0.78]} />
          <meshBasicMaterial map={store} transparent depthWrite={false} />
        </mesh>
      </group>
      <mesh position={[0, -0.12, 0.7]} rotation={[-Math.PI / 2 + 0.25, 0, 0]}>
        <planeGeometry args={[1.0, 0.375]} />
        <meshBasicMaterial map={keys} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </>
  )
}

function Symbol3D({ text, color, position, size = 0.42, phase = 0 }) {
  const map = useGlowText(text, color, text.length > 3 ? 100 : 150)
  const ref = useRef()
  useFrame((s) => {
    const t = s.clock.elapsedTime + phase
    ref.current.position.y = position[1] + Math.sin(t * 0.8) * 0.12
    ref.current.rotation.y = Math.sin(t * 0.5) * 0.4
  })
  return (
    <mesh ref={ref} position={position}>
      <planeGeometry args={[size * 2, size]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} />
    </mesh>
  )
}

function Shapes() {
  const g = useRef()
  useFrame((s, dt) => {
    g.current.rotation.y += dt * 0.12
    g.current.children.forEach((m, i) => {
      m.rotation.x += dt * 0.2 * (i + 1) * 0.4
      m.rotation.z += dt * 0.15
    })
  })
  return (
    <group ref={g}>
      <mesh position={[-1.9, 1.3, -0.6]}>
        <icosahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color="#8b5cf6" wireframe emissive="#8b5cf6" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[1.8, 1.2, -0.4]}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.9} roughness={0.2} metalness={0.7} />
      </mesh>
      <mesh position={[1.5, -0.9, 0.3]}>
        <torusGeometry args={[0.16, 0.04, 12, 24]} />
        <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={1} />
      </mesh>
      <mesh position={[-1.7, -0.7, 0.1]}>
        <tetrahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#c4b5fd" wireframe emissive="#c4b5fd" emissiveIntensity={1} />
      </mesh>
    </group>
  )
}

function Particles({ count = 240 }) {
  const ref = useRef()
  const geo = useMemo(() => {
    const p = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 8
      p[i * 3 + 1] = (Math.random() - 0.5) * 5
      p[i * 3 + 2] = (Math.random() - 0.5) * 5 - 0.5
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    return g
  }, [count])
  useFrame((s, dt) => {
    ref.current.rotation.y += dt * 0.03
    ref.current.position.y = Math.sin(s.clock.elapsedTime * 0.2) * 0.1
  })
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.022} color="#a5b4fc" transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

function Rig() {
  const { camera, size } = useThree()
  useFrame((s) => {
    const aspect = size.width / size.height
    const targetZ = aspect < 0.8 ? 7.4 : aspect < 1.2 ? 6 : 5.1
    camera.position.z = lerp(camera.position.z, targetZ, 0.08)
    camera.position.x = lerp(camera.position.x, s.pointer.x * 0.3, 0.04)
    camera.position.y = lerp(camera.position.y, 0.15 + s.pointer.y * 0.15, 0.04)
    camera.lookAt(0, 0, 0)
  })
  return null
}

export default function HeroScene({ active }) {
  const wrap = useRef()
  // Respect reduced-motion users: render a still frame only.
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  useEffect(() => {
    wrap.current?.setAttribute('data-ready', 'true')
  }, [])
  return (
    <div ref={wrap} className="canvas-fill" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={active && !reduced ? 'always' : 'demand'}
        camera={{ position: [0, 0.15, 5.1], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[2, 3, 4]} intensity={1.6} color="#ffffff" />
        <pointLight position={[-3, 1.5, 2]} intensity={14} color="#8b5cf6" />
        <pointLight position={[3, 1, -2]} intensity={16} color="#22d3ee" />
        <pointLight position={[0, -2, 2]} intensity={6} color="#3b82f6" />
        <Rig />
        <group position={[0.05, 0.05, 0]}>
          <Character />
          <HoloPanels />
          <Shapes />
          <Symbol3D text="</>" color="#22d3ee" position={[-0.95, 1.45, 0.2]} />
          <Symbol3D text="WP" color="#8b5cf6" position={[0.95, 1.5, 0.1]} phase={1.5} />
          <Symbol3D text="{ }" color="#3b82f6" position={[1.5, 0.55, -0.2]} size={0.36} phase={3} />
          <Symbol3D text="CSS3" color="#22d3ee" position={[-1.55, -0.25, 0.2]} size={0.4} phase={4} />
          <Symbol3D text="HTML5" color="#c4b5fd" position={[1.35, -1.25, 0.2]} size={0.42} phase={2} />
        </group>
        <Particles />
      </Canvas>
    </div>
  )
}
