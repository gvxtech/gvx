import * as THREE from 'three';

/** Detect software WebGL implementations without relying on User-Agent. */
export function detectSoftwareWebGL(): boolean {
  let probeCanvas: HTMLCanvasElement | null = null;
  try {
    probeCanvas = document.createElement('canvas');
    const gl = (probeCanvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      probeCanvas.getContext('webgl', { failIfMajorPerformanceCaveat: false })) as WebGLRenderingContext | null;
    if (!gl) return true;

    let rendererName = '';
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      rendererName = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
    } else {
      rendererName = String(gl.getParameter(gl.RENDERER) || '');
    }

    const isSoftware = /SwiftShader|llvmpipe|softpipe|software|Microsoft Basic Render|WARP/i.test(rendererName);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return isSoftware;
  } catch {
    return true;
  } finally {
    if (probeCanvas) {
      probeCanvas.width = 1;
      probeCanvas.height = 1;
    }
  }
}

/**
 * Continue only after the previous GPU command batch has completed.
 * A timeout fallback is used for WebGL1, lost contexts, and drivers that do not
 * expose sync objects. The caller owns/cancels the registered timer on dispose.
 */
export function afterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  registerTimer: (id: number) => void
): void {
  let gl: WebGLRenderingContext | WebGL2RenderingContext;
  try {
    gl = renderer.getContext() as WebGLRenderingContext | WebGL2RenderingContext;
    if (renderer.getContext().isContextLost()) {
      registerTimer(window.setTimeout(cb, 250));
      return;
    }
  } catch {
    registerTimer(window.setTimeout(cb, 120));
    return;
  }

  const gl2 = gl as WebGL2RenderingContext;
  if (typeof gl2.fenceSync !== 'function' || typeof gl2.getSyncParameter !== 'function') {
    registerTimer(window.setTimeout(cb, 100));
    return;
  }

  let sync: WebGLSync | null = null;
  try {
    sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      registerTimer(window.setTimeout(cb, 100));
      return;
    }
    gl2.flush();
  } catch {
    registerTimer(window.setTimeout(cb, 120));
    return;
  }

  const startedAt = performance.now();
  const poll = () => {
    try {
      if (renderer.getContext().isContextLost()) {
        if (sync) gl2.deleteSync(sync);
        registerTimer(window.setTimeout(cb, 250));
        return;
      }
      const state = gl2.getSyncParameter(sync!, gl2.SYNC_STATUS);
      if (state === gl2.SIGNALED || state === gl2.CONDITION_SATISFIED) {
        gl2.deleteSync(sync!);
        registerTimer(window.setTimeout(cb, 0));
        return;
      }
      // Avoid polling indefinitely on a stalled/driver-broken GPU.
      if (performance.now() - startedAt > 500) {
        gl2.deleteSync(sync!);
        registerTimer(window.setTimeout(cb, 120));
        return;
      }
      registerTimer(window.setTimeout(poll, 12));
    } catch {
      if (sync) {
        try { gl2.deleteSync(sync); } catch { /* context may already be lost */ }
      }
      registerTimer(window.setTimeout(cb, 120));
    }
  };

  registerTimer(window.setTimeout(poll, 8));
}
