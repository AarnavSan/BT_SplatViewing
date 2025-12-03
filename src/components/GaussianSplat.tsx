import { useRef } from 'react'
import { Splat } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface GaussianSplatViewerProps {
  src: string
  scale?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  autoRotate?: boolean
  alphaTest?: number
}

/**
 * Gaussian Splat Viewer Component
 * 
 * Wraps the Drei Splat component with additional controls.
 * Only supports .splat files (not .ply directly).
 */
export function GaussianSplatViewer({
  src,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  autoRotate = false,
  alphaTest = 0,
}: GaussianSplatViewerProps) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.5
    }
  })

  return (
    <group 
      ref={groupRef} 
      position={position}
      rotation={rotation}
      scale={scale}
    >
      <Splat
        src={src}
        alphaTest={alphaTest}
      />
    </group>
  )
}