import { useEffect, useRef } from "react";

// Mount or change the target key to reveal newly opened forms and feedback.
export default function ScrollTarget({ children, targetKey, focus = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const node = ref.current;
      if (!node) return;
      if (focus) node.focus({ preventScroll: true });
      node.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block: "start",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [targetKey, focus]);
  return <div ref={ref} tabIndex={focus ? -1 : undefined} style={{ scrollMarginTop: "16px", minWidth: 0 }}>{children}</div>;
}
