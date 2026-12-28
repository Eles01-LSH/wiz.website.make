"use client";

import { useEffect, useState } from "react";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * start가 true가 되면 0에서 target까지 올라가는 값.
 * 서버와 클라이언트의 첫 화면이 같도록 항상 0에서 시작하고, 동작 줄이기 설정에서는 바로 target이 된다.
 */
export function useCountUp(target: number, start: boolean, duration = 1000) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;

    const length = prefersReducedMotion() ? 0 : duration;
    const startTime = performance.now();
    let raf = requestAnimationFrame(function tick(now: number) {
      const progress = length === 0 ? 1 : Math.min(Math.max(now - startTime, 0) / length, 1);
      setValue(target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [start, target, duration]);

  return value;
}
