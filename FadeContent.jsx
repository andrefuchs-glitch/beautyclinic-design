const { useRef, useEffect } = React;
let __gsapMod = null;
const loadGsap = () => __gsapMod || (__gsapMod = Promise.all([
  import('https://esm.sh/gsap@3.12.5'),
  import('https://esm.sh/gsap@3.12.5/ScrollTrigger')
]).then(([core, st]) => {
  core.gsap.registerPlugin(st.ScrollTrigger);
  return { gsap: core.gsap, ScrollTrigger: st.ScrollTrigger };
}));

const FadeContent = ({
  children,
  container,
  blur = false,
  duration = 1000,
  ease = 'power2.out',
  delay = 0,
  threshold = 0.1,
  initialOpacity = 0,
  disappearAfter = 0,
  disappearDuration = 0.5,
  disappearEase = 'power2.in',
  onComplete,
  onDisappearanceComplete,
  className = '',
  style,
  ...props
}) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let st, tl, cancelled = false;

    const getSeconds = val => (typeof val === 'number' && val > 10 ? val / 1000 : val);

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !ref.current) return;
      let scrollerTarget = container || document.getElementById('snap-main-container') || null;
      if (typeof scrollerTarget === 'string') scrollerTarget = document.querySelector(scrollerTarget);

      const startPct = (1 - threshold) * 100;

      gsap.set(el, { autoAlpha: initialOpacity, filter: blur ? 'blur(10px)' : 'blur(0px)', willChange: 'opacity, filter, transform' });

      tl = gsap.timeline({
        paused: true,
        delay: getSeconds(delay),
        onComplete: () => {
          if (onComplete) onComplete();
          if (disappearAfter > 0) {
            gsap.to(el, {
              autoAlpha: initialOpacity,
              filter: blur ? 'blur(10px)' : 'blur(0px)',
              delay: getSeconds(disappearAfter),
              duration: getSeconds(disappearDuration),
              ease: disappearEase,
              onComplete: () => onDisappearanceComplete?.()
            });
          }
        }
      });

      tl.to(el, { autoAlpha: 1, filter: 'blur(0px)', duration: getSeconds(duration), ease });

      st = ScrollTrigger.create({
        trigger: el,
        scroller: scrollerTarget || window,
        start: `top ${startPct}%`,
        once: true,
        onEnter: () => tl.play()
      });

      const refresh = () => ScrollTrigger.refresh();
      if (document.readyState === 'complete') requestAnimationFrame(refresh);
      else window.addEventListener('load', refresh, { once: true });
    }).catch(e => {
      console.error('FadeContent: failed to load gsap', e);
      if (ref.current) ref.current.style.opacity = '1';
    });

    return () => {
      cancelled = true;
      if (st) st.kill();
      if (tl) tl.kill();
    };
  }, []);

  return React.createElement('div', { ref, className, style: { width: '100%', height: '100%', ...style }, ...props }, children);
};

module.exports = { FadeContent };
