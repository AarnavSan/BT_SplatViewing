import { useState, useEffect } from 'react'

interface XRSupport {
  arSupported: boolean
  vrSupported: boolean
  isChecking: boolean
}

/**
 * Hook to check WebXR AR/VR support
 */
export function useXRSupport(): XRSupport {
  const [arSupported, setArSupported] = useState(false)
  const [vrSupported, setVrSupported] = useState(false)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    async function checkXRSupport() {
      if (!navigator.xr) {
        console.log('WebXR not available in this browser')
        setIsChecking(false)
        return
      }

      try {
        const arSupport = await navigator.xr.isSessionSupported('immersive-ar')
        setArSupported(arSupport)
        console.log('AR support:', arSupport)

        const vrSupport = await navigator.xr.isSessionSupported('immersive-vr')
        setVrSupported(vrSupport)
        console.log('VR support:', vrSupport)
      } catch (error) {
        console.error('Error checking XR support:', error)
      } finally {
        setIsChecking(false)
      }
    }

    checkXRSupport()
  }, [])

  return { arSupported, vrSupported, isChecking }
}

export function isIOS(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || 
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

export function isAndroid(): boolean {
  return /Android/.test(navigator.userAgent)
}