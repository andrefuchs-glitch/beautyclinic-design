const { useRef, useEffect } = React;
let __gsapMod = null;
const loadGsap = () => __gsapMod || (__gsapMod = Promise.all([
  import('https://esm.sh/gsap@3.12.5'),
  import('https://esm.sh/gsap@3.12.5/ScrollTrigger')
]).then(([core, st]) => {
  core.gsap.registerPlugin(st.ScrollTrigger);
  return { gsap: core.gsap, ScrollTrigger: st.ScrollTrigger };
}));

const AnimatedContent = ({
  children,
  container,
  distance = 100,
  direction = 'vertical',
  reverse = false,
  duration = 0.8,
  ease = 'power3.out',
  initialOpacity = 0,
  animateOpacity = true,
  scale = 1,
  threshold = 0.1,
  delay = 0,
  disappearAfter = 0,
  disappearDuration = 0.5,
  disappearEase = 'power3.in',
  onComplete,
  onDisappearanceComplete,
  className = '',
  ...props
}) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let st, tl, cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !ref.current) return;
      let scrollerTarget = container || document.getElementById('snap-main-container') || null;
      if (typeof scrollerTarget === 'string') scrollerTarget = document.querySelector(scrollerTarget);

      const axis = direction === 'horizontal' ? 'x' : 'y';
      const offset = reverse ? -distance : distance;
      const startPct = (1 - threshold) * 100;

      gsap.set(el, { [axis]: offset, scale, opacity: animateOpacity ? initialOpacity : 1, visibility: 'visible' });

      tl = gsap.timeline({
        paused: true,
        delay,
        onComplete: () => {
          if (onComplete) onComplete();
          if (disappearAfter > 0) {
            gsap.to(el, {
              [axis]: reverse ? distance : -distance,
              scale: 0.8,
              opacity: animateOpacity ? initialOpacity : 0,
              delay: disappearAfter,
              duration: disappearDuration,
              ease: disappearEase,
              onComplete: () => onDisappearanceComplete?.()
            });
          }
        }
      });

      tl.to(el, { [axis]: 0, scale: 1, opacity: 1, duration, ease });

      st = ScrollTrigger.create({
        trigger: el,
        scroller: scrollerTarget,
        start: `top ${startPct}%`,
        once: true,
        onEnter: () => tl.play()
      });

      const refresh = () => ScrollTrigger.refresh();
      if (document.readyState === 'complete') {
        requestAnimationFrame(refresh);
      } else {
        window.addEventListener('load', refresh, { once: true });
      }
    }).catch(e => {
      console.error('AnimatedContent: failed to load gsap', e);
      if (ref.current) ref.current.style.visibility = 'visible';
    });

    return () => {
      cancelled = true;
      if (st) st.kill();
      if (tl) tl.kill();
    };
  }, [container, distance, direction, reverse, duration, ease, initialOpacity, animateOpacity, scale, threshold, delay, disappearAfter, disappearDuration, disappearEase, onComplete, onDisappearanceComplete]);

  return React.createElement('div', { ref, className, style: { visibility: 'hidden' }, ...props }, children);
};

module.exports = { AnimatedContent };
