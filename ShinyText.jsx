const { useState, useCallback, useEffect, useRef } = React;
let __motionMod = null;
const loadMotion = () => __motionMod || (__motionMod = import('https://esm.sh/motion@11/react'));

const ShinyText = ({
  text,
  disabled = false,
  speed = 2,
  className = '',
  style = {},
  color = '#b5b5b5',
  shineColor = '#ffffff',
  spread = 120,
  yoyo = false,
  pauseOnHover = false,
  direction = 'left',
  delay = 0
}) => {
  const [motionMod, setMotionMod] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [bgPos, setBgPos] = useState('150% center');
  const elapsedRef = useRef(0);
  const lastTimeRef = useRef(null);
  const directionRef = useRef(direction === 'left' ? 1 : -1);
  const rafRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    loadMotion().then(mod => { if (!cancelled) setMotionMod(mod); }).catch(e => console.error('ShinyText: failed to load motion', e));
    return () => { cancelled = true; };
  }, []);

  const animationDuration = speed * 1000;
  const delayDuration = delay * 1000;

  useEffect(() => {
    directionRef.current = direction === 'left' ? 1 : -1;
    elapsedRef.current = 0;
  }, [direction]);

  useEffect(() => {
    const tick = (time) => {
      if (disabled || isPaused) {
        lastTimeRef.current = null;
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      if (lastTimeRef.current === null) {
        lastTimeRef.current = time;
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      const deltaTime = time - lastTimeRef.current;
      lastTimeRef.current = time;
      elapsedRef.current += deltaTime;

      let p;
      if (yoyo) {
        const cycleDuration = animationDuration + delayDuration;
        const fullCycle = cycleDuration * 2;
        const cycleTime = elapsedRef.current % fullCycle;
        if (cycleTime < animationDuration) {
          const t = (cycleTime / animationDuration) * 100;
          p = directionRef.current === 1 ? t : 100 - t;
        } else if (cycleTime < cycleDuration) {
          p = directionRef.current === 1 ? 100 : 0;
        } else if (cycleTime < cycleDuration + animationDuration) {
          const reverseTime = cycleTime - cycleDuration;
          const t = 100 - (reverseTime / animationDuration) * 100;
          p = directionRef.current === 1 ? t : 100 - t;
        } else {
          p = directionRef.current === 1 ? 0 : 100;
        }
      } else {
        const cycleDuration = animationDuration + delayDuration;
        const cycleTime = elapsedRef.current % cycleDuration;
        if (cycleTime < animationDuration) {
          const t = (cycleTime / animationDuration) * 100;
          p = directionRef.current === 1 ? t : 100 - t;
        } else {
          p = directionRef.current === 1 ? 100 : 0;
        }
      }
      setBgPos(`${150 - p * 2}% center`);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [disabled, isPaused, yoyo, animationDuration, delayDuration]);

  const handleMouseEnter = useCallback(() => { if (pauseOnHover) setIsPaused(true); }, [pauseOnHover]);
  const handleMouseLeave = useCallback(() => { if (pauseOnHover) setIsPaused(false); }, [pauseOnHover]);

  const gradientStyle = {
    backgroundImage: `linear-gradient(${spread}deg, ${color} 0%, ${color} 35%, ${shineColor} 50%, ${color} 65%, ${color} 100%)`,
    backgroundSize: '200% auto',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundPosition: bgPos,
    display: 'inline-block',
    ...style,
  };

  return React.createElement('span', {
    className: `shiny-text ${className}`,
    style: gradientStyle,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
  }, text);
};

module.exports = { ShinyText };
