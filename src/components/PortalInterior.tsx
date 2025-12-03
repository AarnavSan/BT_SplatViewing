import { useRef } from 'react'
import { Splat, Environment, OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface PortalInteriorProps {
  src: string
  scale?: number
  autoRotate?: boolean
  alphaTest?: number
}

export function PortalInterior({
  src,
  scale = 1,
  autoRotate = false,
  alphaTest = 0,
}: PortalInteriorProps) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.5
    }
  })

  return (
    <>
      {/* 3D Scene Content */}
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      <Environment preset="city" />

      <group ref={groupRef} scale={scale}>
        <Splat
          src={src}
          alphaTest={alphaTest}
        />
      </group>

      <OrbitControls
        makeDefault
        enablePan
        enableZoom
        enableRotate
        minDistance={0.5}
        maxDistance={10}
      />
    </>
  )
}
