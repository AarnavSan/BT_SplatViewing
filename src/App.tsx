import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { XR, createXRStore } from '@react-three/xr'
import { OrbitControls, Environment, Grid } from '@react-three/drei'
import { useControls } from 'leva'
import { useXRSupport } from './hooks/useXRSupport'
import { ARScene } from './components/ARScene'
import { GaussianSplatViewer } from './components/GaussianSplat'
import { Portal } from './components/Portal'

// Create XR store for managing AR/VR sessions
const xrStore = createXRStore()

function App() {
  const { arSupported, vrSupported, isChecking } = useXRSupport()
  const [isARMode, setIsARMode] = useState(false)

  // Leva controls for tweaking the splat
  const { splatUrl, scale, showGrid} = useControls({
    splatUrl: {
      value: 'https://huggingface.co/cakewalk/splat-data/resolve/main/nike.splat',
      label: 'Splat URL',
    },
    scale: { value: 0.5, min: 0.1, max: 2, step: 0.1 },
    showGrid: { value: true, label: 'Show Grid' },
    usePortal: { value: true, label: 'Use Portal Effect' },
    portalWidth: { value: 2, min: 0.5, max: 5, step: 0.1, label: 'Portal Width' },
    portalHeight: { value: 2.5, min: 0.5, max: 5, step: 0.1, label: 'Portal Height' },
  })

  const handleEnterAR = async () => {
    try {
      await xrStore.enterAR()
      setIsARMode(true)
    } catch (error) {
      console.error('Failed to enter AR:', error)
      alert('Failed to start AR session. Make sure you\'re using HTTPS and a supported browser.')
    }
  }

  return (
    <>
      {/* Info Panel */}
      <div className="info-panel">
        <h3>🎮 Gaussian Splat Viewer</h3>
        <p>
          {isChecking ? 'Checking XR support...' : (
            <>
              AR: {arSupported ? '✅ Supported' : '❌ Not supported'}<br />
              VR: {vrSupported ? '✅ Supported' : '❌ Not supported'}
            </>
          )}
        </p>
      </div>

      {/* Unsupported Banner for iOS */}
      {!isChecking && !arSupported && (
        <div className="unsupported-banner">
          WebXR AR not supported. On iOS, try Mozilla XR Viewer app.
        </div>
      )}

      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 1.5, 3], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <XR store={xrStore}>
          <Suspense fallback={null}>
            {/* Lighting */}
            <ambientLight intensity={0.5} />
            <directionalLight position={[5, 5, 5]} intensity={1} />
            
            {/* Environment for nice reflections */}
            <Environment preset="city" />

            {/* The Gaussian Splat */}
            <GaussianSplatViewer 
              src={splatUrl} 
              scale={scale}
              position={[0, 0.5, 0]}
            />

            {/* Grid (hidden in AR mode) */}
            {showGrid && !isARMode && (
              <Grid
                position={[0, 0, 0]}
                args={[10, 10]}
                cellSize={0.5}
                cellColor="#6f6f6f"
                sectionColor="#9f9f9f"
                fadeDistance={20}
                infiniteGrid
              />
            )}

            {/* AR-specific scene elements */}
            {isARMode && <ARScene />}
          </Suspense>

          {/* Orbit Controls (disabled in AR) */}
          {!isARMode && (
            <OrbitControls
              makeDefault
              enablePan
              enableZoom
              enableRotate
              minDistance={1}
              maxDistance={10}
            />
          )}
        </XR>
      </Canvas>

      {/* AR Button */}
      <button
        className="ar-button"
        onClick={handleEnterAR}
        disabled={!arSupported || isChecking}
      >
        {isChecking ? 'Checking...' : arSupported ? '🚀 Enter AR' : 'AR Not Available'}
      </button>
    </>
  )
}

export default App