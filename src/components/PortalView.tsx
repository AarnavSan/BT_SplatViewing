import { useRef, useState } from 'react'
import { MeshPortalMaterial, Splat, Environment } from '@react-three/drei'
import { useFrame, useThree, ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'

interface PortalViewProps {
  src: string
  scale?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  autoRotate?: boolean
  alphaTest?: number
  portalWidth?: number
  portalHeight?: number
  portalDepth?: number
  onEnter?: () => void
}

export function PortalView({
  src,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  autoRotate = false,
  alphaTest = 0,
  portalWidth = 4,
  portalHeight = 3,
  portalDepth = 2,
  onEnter,
}: PortalViewProps) {
  const groupRef = useRef<THREE.Group>(null)
  const portalRef = useRef<THREE.Mesh>(null)
  const { camera } = useThree()

  const [isZooming, setIsZooming] = useState(false)
  const zoomProgressRef = useRef(0)
  const startPositionRef = useRef<THREE.Vector3 | null>(null)

  const targetPosition = new THREE.Vector3(...position)
  const zoomDuration = 0.5

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.5
    }

    if (isZooming && portalRef.current && camera) {
      // Zoom animation logic here
      zoomProgressRef.current += delta / zoomDuration
      
      if (zoomProgressRef.current >= 1) {
        zoomProgressRef.current = 1
        setIsZooming(false)
        onEnter?.()
      }

      // Animate camera position towards portal
      if (startPositionRef.current) {
        const endPos = targetPosition.clone().add(new THREE.Vector3(0, 0, 1))
        camera.position.lerpVectors(startPositionRef.current, endPos, zoomProgressRef.current)
      }
      
      // Look at portal center
      camera.lookAt(targetPosition)
    }
  })

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    console.log('Portal clicked!')
    startPositionRef.current = camera.position.clone()
    zoomProgressRef.current = 0
    setIsZooming(true)
  }

  return (
    <group position={position} rotation={rotation}>
      {/* Portal Frame */}
      <mesh >
        <boxGeometry args={[portalWidth + 0.2, portalHeight + 0.2, 0.1]} />
        <meshStandardMaterial
          color="#4a90e2"
          metalness={0.8}
          roughness={0.2}
          emissive="#2a5a92"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Portal with MeshPortalMaterial */}
      <mesh ref={portalRef} position={[0, 0, 0.06]} onClick={handleClick}>
        <planeGeometry args={[portalWidth, portalHeight]}  />
        <MeshPortalMaterial>
          {/* Everything inside here is only visible through the portal */}
          <ambientLight intensity={0.5} />
          <Environment preset="city" />
          
          <group 
            ref={groupRef}
            position={[0, 0, -portalDepth / 2]}
            scale={scale}
          >
            <Splat
              src={src}
              alphaTest={alphaTest}
            />
          </group>
        </MeshPortalMaterial>
      </mesh>

    </group>
  )
}