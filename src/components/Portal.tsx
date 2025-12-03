import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { GaussianSplatViewer } from './GaussianSplat'

interface PortalProps {
  position?: [number, number, number]
  rotation?: [number, number, number]
  width?: number
  height?: number
  splatUrl?: string
  splatScale?: number
}

export function Portal({
  position = [0, 1.5, -2],
  rotation = [0, 0, 0],
  width = 2,
  height = 2.5,
  splatUrl = 'https://huggingface.co/cakewalk/splat-data/resolve/main/nike.splat',
  splatScale = 0.5,
}: PortalProps) {
  const portalMeshRef = useRef<THREE.Mesh>(null)
  const splatGroupRef = useRef<THREE.Group>(null)

  // Create portal frame material (visible border)
  const frameMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#4a90e2',
      metalness: 0.8,
      roughness: 0.2,
      emissive: '#2a5a92',
      emissiveIntensity: 0.3,
    })
  }, [])

  // Create stencil material for the portal opening
  const stencilMaterial = useMemo(() => {
    const material = new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
    })
    
    material.stencilWrite = true
    material.stencilRef = 1
    material.stencilFunc = THREE.AlwaysStencilFunc
    material.stencilZPass = THREE.ReplaceStencilOp
    material.stencilFail = THREE.KeepStencilOp
    material.stencilZFail = THREE.KeepStencilOp
    
    return material
  }, [])

  // Apply stencil test to all materials in the splat group
  useEffect(() => {
    if (!splatGroupRef.current) return

    const applyStencilToMaterials = () => {
      splatGroupRef.current?.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material]
          
          materials.forEach((mat) => {
            mat.stencilWrite = false
            mat.stencilFunc = THREE.EqualStencilFunc
            mat.stencilRef = 1
            mat.stencilFuncMask = 0xff
            mat.stencilFail = THREE.KeepStencilOp
            mat.stencilZFail = THREE.KeepStencilOp
            mat.stencilZPass = THREE.KeepStencilOp
            mat.needsUpdate = true
          })
        }
      })
    }

    // Apply immediately and on a delay (for async loading)
    applyStencilToMaterials()
    const timeout = setTimeout(applyStencilToMaterials, 100)
    
    return () => clearTimeout(timeout)
  }, [splatUrl])

  // Update splat position relative to portal
  useFrame(() => {
    if (portalMeshRef.current && splatGroupRef.current) {
      const portalPos = new THREE.Vector3()
      portalMeshRef.current.getWorldPosition(portalPos)
      
      splatGroupRef.current.position.set(
        portalPos.x,
        portalPos.y,
        portalPos.z - 1.5
      )
      
      splatGroupRef.current.rotation.copy(portalMeshRef.current.rotation)
    }
  })

  return (
    <group position={position} rotation={rotation}>
      {/* Portal Frame - visible border */}
      <mesh material={frameMaterial} renderOrder={0}>
        <boxGeometry args={[width + 0.2, height + 0.2, 0.1]} />
      </mesh>

      {/* Stencil Mask - invisible opening that writes to stencil */}
      <mesh
        ref={portalMeshRef}
        position={[0, 0, 0.06]}
        material={stencilMaterial}
        renderOrder={1}
      >
        <planeGeometry args={[width, height]} />
      </mesh>

      {/* Content visible through portal */}
      <group ref={splatGroupRef} renderOrder={2}>
        <GaussianSplatViewer
          src={splatUrl}
          scale={splatScale}
          position={[0, 0, 0]}
        />
      </group>

      {/* Portal ambient effects */}
      <pointLight
        position={[0, 0, 0.5]}
        intensity={0.5}
        distance={3}
        color="#4a90e2"
      />
    </group>
  )
}
