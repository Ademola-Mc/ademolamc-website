import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
const positions = new Map();
export default function ScrollToTop() {
  const location = useLocation();
  const navigation = useNavigationType();
  const previous = useRef(null);
  useEffect(() => {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => {
      history.scrollRestoration = previousRestoration;
    };
  }, []);
  useEffect(() => {
    const before = previous.current;
    previous.current = location;
    const remember = () => positions.set(location.key, window.scrollY);
    window.addEventListener('scroll', remember, {
      passive: true
    });
    const queryOnly = before?.pathname === location.pathname && before?.hash === location.hash;
    let observer;
    let timeout;
    const restore = () => {
      const content = document.getElementById('main-content');
      if (!content || content.querySelector('[data-route-loading]')) return false;
      let target;
      try {
        target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : content.querySelector('h1');
      } catch {
        target = null;
      }
      if (location.hash && !target) return false;
      if (navigation === 'POP' && positions.has(location.key)) window.scrollTo(0, positions.get(location.key));else if (location.hash) target.scrollIntoView({
        behavior: 'instant',
        block: 'start'
      });else if (!queryOnly) window.scrollTo(0, 0);
      if (!queryOnly && navigation !== 'POP' && target) {
        target.setAttribute('tabindex', '-1');
        target.focus({
          preventScroll: true
        });
      }
      return true;
    };
    if (!restore()) {
      observer = new MutationObserver(() => {
        if (restore()) observer.disconnect();
      });
      observer.observe(document.body, {
        subtree: true,
        childList: true
      });
      timeout = setTimeout(() => observer.disconnect(), 10000);
    }
    return () => {
      window.removeEventListener('scroll', remember);
      observer?.disconnect();
      clearTimeout(timeout);
    };
  }, [location, navigation]);
  return null;
}
