import { useEffect, useRef } from "react";

/** Aurora blobs + grid + a soft glow that follows the cursor. */
export default function Background() {
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (glow.current) {
        glow.current.style.transform = `translate(${e.clientX - 300}px, ${e.clientY - 300}px)`;
      }
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="grid-bg absolute inset-0" />
      <div className="aurora -top-40 -left-32 h-[34rem] w-[34rem] bg-violet" />
      <div className="aurora top-1/3 -right-40 h-[30rem] w-[30rem] bg-cyan" style={{ animationDelay: "-6s" }} />
      <div className="aurora -bottom-48 left-1/4 h-[28rem] w-[28rem] bg-pink" style={{ animationDelay: "-12s" }} />
      <div
        ref={glow}
        className="absolute top-0 left-0 hidden h-[600px] w-[600px] rounded-full opacity-50 transition-transform duration-300 ease-out md:block"
        style={{ background: "radial-gradient(circle, rgb(139 92 246 / 0.3), transparent 60%)" }}
      />
    </div>
  );
}
