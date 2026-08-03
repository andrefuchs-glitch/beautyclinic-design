const { useState, useEffect, useRef } = React;

const PHRASES = [
  'Cada pele tem sua própria história.',
  'Cuidamos dela com técnica.',
  'E com sensibilidade.',
];
const IS_LAST_LOGO = true;

const IntroSequence = ({ onDone }) => {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState('in');
  const [exiting, setExiting] = useState(false);
  const timeoutRef = useRef(null);
  const skippedRef = useRef(false);

  const finish = () => {
    if (skippedRef.current) return;
    skippedRef.current = true;
    clearTimeout(timeoutRef.current);
    try { sessionStorage.setItem('elora-intro-seen', '1'); } catch (e) {}
    setExiting(true);
    setTimeout(onDone, 500);
  };

  useEffect(() => {
    const onKey = () => finish();
    const onClick = () => finish();
    window.addEventListener('keydown', onKey);
    window.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('click', onClick);
      clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (exiting) return;
    if (phase === 'in') {
      timeoutRef.current = setTimeout(() => setPhase('out'), 1200);
    } else {
      timeoutRef.current = setTimeout(() => {
        if (index < PHRASES.length) {
          setIndex(i => i + 1);
          setPhase('in');
        } else {
          finish();
        }
      }, 400);
    }
    return () => clearTimeout(timeoutRef.current);
  }, [phase, index, exiting]);

  return React.createElement('div', {
    style: {
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'oklch(0.97 0.012 75)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px', boxSizing: 'border-box',
      opacity: exiting ? 0 : 1,
      transition: 'opacity 0.5s ease',
      pointerEvents: exiting ? 'none' : 'auto',
      cursor: 'pointer',
    },
  },
    React.createElement(index === PHRASES.length ? 'img' : 'p', index === PHRASES.length ? {
      key: index,
      src: './assets/elora-logo-dark.png',
      alt: 'Élora Aesthetic Clinic',
      style: {
        height: 'clamp(48px, 8vw, 88px)', width: 'auto',
        opacity: phase === 'in' ? 1 : 0,
        transform: phase === 'in' ? 'scale(1)' : 'scale(1.06)',
        transition: 'opacity 0.4s ease, transform 0.4s ease',
      },
    } : {
      key: index,
      style: {
        fontFamily: "'Playfair Display', serif",
        fontWeight: 600,
        fontSize: 'clamp(28px, 5vw, 56px)',
        color: 'oklch(0.22 0.02 50)',
        textAlign: 'center',
        margin: 0,
        letterSpacing: '-0.01em',
        maxWidth: '900px',
        opacity: phase === 'in' ? 1 : 0,
        transform: phase === 'in' ? 'scale(1)' : 'scale(1.06)',
        transition: 'opacity 0.4s ease, transform 0.4s ease',
      },
    }, index === PHRASES.length ? null : PHRASES[index]),
    React.createElement('span', {
      style: {
        position: 'absolute', bottom: '32px', left: 0, right: 0, textAlign: 'center',
        fontFamily: "'Manrope', sans-serif", fontSize: '11px', fontWeight: 600,
        letterSpacing: '0.1em', textTransform: 'uppercase', color: 'oklch(0.55 0.02 50)',
      },
    }, 'clique para pular')
  );
};

module.exports = { IntroSequence };
