/// <reference types="vite/client" />

// Extend Navigator interface for WebXR
interface Navigator {
    xr?: XRSystem
  }
  
  interface XRSystem {
    isSessionSupported(mode: XRSessionMode): Promise<boolean>
    requestSession(mode: XRSessionMode, options?: XRSessionInit): Promise<XRSession>
  }
  
  type XRSessionMode = 'inline' | 'immersive-vr' | 'immersive-ar'
  
  interface XRSessionInit {
    requiredFeatures?: string[]
    optionalFeatures?: string[]
  }
  
  interface XRSession extends EventTarget {
    end(): Promise<void>
    requestReferenceSpace(type: XRReferenceSpaceType): Promise<XRReferenceSpace>
  }
  
  type XRReferenceSpaceType = 
    | 'viewer' 
    | 'local' 
    | 'local-floor' 
    | 'bounded-floor' 
    | 'unbounded'
  
  interface XRReferenceSpace extends EventTarget {
    getOffsetReferenceSpace(originOffset: XRRigidTransform): XRReferenceSpace
  }
  
  interface XRRigidTransform {
    position: DOMPointReadOnly
    orientation: DOMPointReadOnly
    matrix: Float32Array
  }