import { useState, useEffect } from 'react';
export function useTypewriter(texts, speed = 65, pause = 2400) {
  const [display, setDisplay] = useState('');
  const [idx, setIdx] = useState(0);
  const [char, setChar] = useState(0);
  const [del, setDel] = useState(false);
  useEffect(() => {
    const cur = texts[idx];
    const t = setTimeout(() => {
      if (!del) {
        setDisplay(cur.slice(0, char + 1));
        if (char + 1 === cur.length) setTimeout(() => setDel(true), pause);
        else setChar(c => c + 1);
      } else {
        setDisplay(cur.slice(0, char - 1));
        if (char === 0) { setDel(false); setIdx(i => (i + 1) % texts.length); }
        else setChar(c => c - 1);
      }
    }, del ? speed / 2 : speed);
    return () => clearTimeout(t);
  }, [char, del, idx, texts, speed, pause]);
  return display;
}
