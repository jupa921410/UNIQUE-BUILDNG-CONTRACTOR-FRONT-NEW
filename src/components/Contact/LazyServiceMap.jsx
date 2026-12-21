import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const ServiceMap = lazy(() => import('./ServiceMap'));

export default function LazyServiceMap() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => typeof window !== 'undefined' && !('IntersectionObserver' in window));

  useEffect(() => {
    const node = ref.current;
    if (!node || visible) return undefined;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '240px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={ref} className="service-map-lazy">
      {visible ? <Suspense fallback={<p>Tampa Bay service area</p>}><ServiceMap /></Suspense> : <p>Serving Tampa Bay, Florida.</p>}
    </div>
  );
}
