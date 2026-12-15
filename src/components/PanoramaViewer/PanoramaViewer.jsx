import { useEffect, useRef, useState } from 'react';
import { responsiveImages } from '../../data/responsiveImages.js';

export default function PanoramaViewer({ src, title }) {
  const container = useRef(null);
  const frame = useRef(null);
  const [status, setStatus] = useState('loading');
  // Until the visitor moves the view, say that it can be moved: otherwise a
  // 360° photo looks like an ordinary (slightly distorted) picture.
  const [moved, setMoved] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  // Where the browser has no element full screen (iPhone) or refuses it, the
  // viewer is enlarged to cover the window instead.
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    if (!expanded) return undefined;
    const close = (event) => { if (event.key === 'Escape') setExpanded(false); };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', close);
    };
  }, [expanded]);

  const toggleFullscreen = () => {
    if (expanded) { setExpanded(false); return; }
    if (document.fullscreenElement) { document.exitFullscreen?.().catch(() => {}); return; }
    const request = frame.current?.requestFullscreen?.();
    if (!request) setExpanded(true);
    else request.catch(() => setExpanded(true));
  };
  const enlarged = fullscreen || expanded;

  useEffect(() => {
    const host = container.current;
    let disposed = false;
    let cleanup = () => {};

    async function initialize() {
      try {
        const THREE = await import('three');
        if (disposed) return;
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
        const geometry = new THREE.SphereGeometry(10, 64, 40);
        geometry.scale(-1, 1, 1);
        const material = new THREE.MeshBasicMaterial();
        scene.add(new THREE.Mesh(geometry, material));
        const canvas = renderer.domElement;
        canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab';
        canvas.tabIndex = 0;
        canvas.setAttribute('aria-label', `${title}. Drag or use arrow keys to look around; plus and minus to zoom.`);
        host.appendChild(canvas);
        let yaw = Math.PI;
        let pitch = 0;
        let pointer = null;
        const render = () => {
          camera.lookAt(Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw));
          renderer.render(scene, camera);
        };
        const resize = () => {
          const { width, height } = host.getBoundingClientRect();
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          render();
        };
        const zoom = (delta) => {
          camera.fov = Math.max(30, Math.min(100, camera.fov + delta));
          camera.updateProjectionMatrix();
          render();
        };
        const down = (event) => {
          pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
          canvas.setPointerCapture(event.pointerId);
          canvas.focus();
        };
        const move = (event) => {
          if (!pointer || pointer.id !== event.pointerId) return;
          setMoved(true);
          yaw -= (event.clientX - pointer.x) * 0.005;
          pitch = Math.max(-1.5, Math.min(1.5, pitch + (event.clientY - pointer.y) * 0.005));
          pointer.x = event.clientX;
          pointer.y = event.clientY;
          render();
        };
        const up = () => { pointer = null; };
        // The wheel zooms only once the visitor is using the viewer (clicked it or
        // full screen); otherwise it keeps scrolling the page past the photo.
        const wheel = (event) => {
          if (document.activeElement !== canvas && !document.fullscreenElement && !host.closest('[data-pano-expanded]')) return;
          event.preventDefault();
          setMoved(true);
          zoom(event.deltaY * 0.03);
        };
        const key = (event) => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-'].includes(event.key)) return;
          event.preventDefault();
          setMoved(true);
          if (event.key === 'ArrowLeft') yaw += 0.1;
          if (event.key === 'ArrowRight') yaw -= 0.1;
          if (event.key === 'ArrowUp') pitch = Math.min(1.5, pitch + 0.1);
          if (event.key === 'ArrowDown') pitch = Math.max(-1.5, pitch - 0.1);
          if (event.key === '+' || event.key === '=') zoom(-5);
          if (event.key === '-') zoom(5);
          render();
        };
        const contextLost = (event) => { event.preventDefault(); setStatus('error'); };
        const listeners = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, lostpointercapture: up, wheel, keydown: key, webglcontextlost: contextLost };
        Object.entries(listeners).forEach(([name, handler]) => canvas.addEventListener(name, handler, { passive: false }));
        const observer = new ResizeObserver(resize);
        observer.observe(host);
        cleanup = () => {
          observer.disconnect();
          Object.entries(listeners).forEach(([name, handler]) => canvas.removeEventListener(name, handler));
          material.map?.dispose();
          material.dispose();
          geometry.dispose();
          renderer.dispose();
          canvas.remove();
        };
        resize();
        new THREE.TextureLoader().load(responsiveImages.get(src)?.src || src, (texture) => {
          if (disposed) { texture.dispose(); return; }
          texture.colorSpace = THREE.SRGBColorSpace;
          material.map = texture;
          material.needsUpdate = true;
          render();
          setStatus('ready');
        }, undefined, () => { if (!disposed) setStatus('error'); });
      } catch {
        if (!disposed) setStatus('error');
      }
    }
    initialize();
    return () => { disposed = true; cleanup(); };
  }, [src, title]);

  return (
    <div
      ref={frame}
      data-pano-expanded={expanded ? '' : undefined}
      style={expanded
        ? { position: 'fixed', inset: 0, zIndex: 10000, background: '#111' }
        // Fill the gallery box exactly: a taller minimum overflowed the 16:10 box
        // on phones and cut off the hint and the full-screen button.
        : { position: 'relative', width: '100%', height: '100%', minHeight: 200, background: '#111' }}
    >
      <div ref={container} style={{ position: 'absolute', inset: 0 }} />
      {status === 'ready' && !moved && (
        <div aria-hidden="true" style={{ position: 'absolute', left: '50%', bottom: 20, transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.65)', color: '#fff', padding: '8px 14px', borderRadius: 999, fontSize: '0.85rem', pointerEvents: 'none', whiteSpace: 'nowrap' }}>
          ⟲ Drag to look around
        </div>
      )}
      {status === 'ready' && (
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={enlarged ? 'Exit full screen' : 'View 360° photo in full screen'}
          style={{ position: 'absolute', top: 12, right: 12, zIndex: 11, background: 'rgba(0,0,0,0.62)', color: '#fff', border: 0, borderRadius: 6, padding: '8px 10px', cursor: 'pointer', fontSize: '0.8rem' }}
        >
          {enlarged ? '✕ Exit' : '⛶ Full screen'}
        </button>
      )}
      {status !== 'ready' && (
        <div role="status" style={{ position: 'absolute', inset: 0, display: 'grid', placeContent: 'center', background: '#111', color: '#fff', textAlign: 'center', padding: 24 }}>
          {status === 'loading' ? 'Loading 360° view…' : <><p>Unable to load the 360° view.</p><a href={src} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>Open original image</a></>}
        </div>
      )}
    </div>
  );
}
