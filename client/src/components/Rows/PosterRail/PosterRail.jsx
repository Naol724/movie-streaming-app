import React, { useEffect, useRef, useState } from 'react';

const PosterRail = ({ children, direction = 'right' }) => {
  const railRef = useRef(null);
  const [held, setHeld] = useState(false);
  const [shouldScroll, setShouldScroll] = useState(false);
  const count = React.Children.count(children);
  const duration = Math.max(32, count * 3.1);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return undefined;

    const measure = () => {
      const group = rail.querySelector('.poster-rail-group');
      if (!group) return;
      setShouldScroll(group.scrollWidth > rail.clientWidth + 8);
    };

    measure();
    const group = rail.querySelector('.poster-rail-group');
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    if (group) observer.observe(group);
    return () => observer.disconnect();
  }, [count]);

  if (count === 0) return null;

  return (
    <div
      ref={railRef}
      className={`poster-rail poster-rail-${direction} ${held ? 'is-held' : ''} ${shouldScroll ? '' : 'is-static'}`}
      style={{ '--marquee-duration': `${duration}s` }}
      onPointerDown={() => setHeld(true)}
      onPointerUp={() => setHeld(false)}
      onPointerCancel={() => setHeld(false)}
      onPointerLeave={() => setHeld(false)}
    >
      <div className="poster-rail-track">
        <div className="poster-rail-group">{children}</div>
        {shouldScroll && (
          <div className="poster-rail-group" aria-hidden="true" inert={true}>
            {children}
          </div>
        )}
      </div>
    </div>
  );
};

export default PosterRail;
