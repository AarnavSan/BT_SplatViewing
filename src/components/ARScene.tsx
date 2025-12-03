import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useXRSessionVisibilityState } from '@react-three/xr'
import * as THREE from 'three'

/**
 * AR Scene Component
 * Contains AR-specific elements like hit test reticle
 */
export function ARScene() {
  const reticleRef = useRef<THREE.Mesh>(null)
  const [hitTestResult, setHitTestResult] = useState<THREE.Matrix4 | null>(null)

  const visibility = useXRSessionVisibilityState()

  useFrame(() => {
    if (reticleRef.current && hitTestResult) {
      reticleRef.current.matrix.copy(hitTestResult)
      reticleRef.current.matrixAutoUpdate = false
    }
  })

  if (visibility === 'hidden') {
    return null
  }

  return (
    <group>
      {/* Placement Reticle */}
      <mesh
        ref={reticleRef}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={!!hitTestResult}
      >
        <ringGeometry args={[0.1, 0.12, 32]} />
        <meshBasicMaterial color="#00ff00" opacity={0.7} transparent />
      </mesh>

      <ambientLight intensity={0.8} />
    </group>
  )
}

export function HitTestManager({ 
  onHitTest 
}: { 
  onHitTest: (matrix: THREE.Matrix4) => void 
}) {
  return null
}

export function ARPlacement({ 
  children,
  onPlace 
}: { 
  children: React.ReactNode
  onPlace?: (position: THREE.Vector3) => void 
}) {
  const [placedPosition, setPlacedPosition] = useState<THREE.Vector3 | null>(null)

  if (!placedPosition) {
    return null
  }

  return (
    <group position={placedPosition}>
      {children}
    </group>
  )
}