import { useEffect, useRef } from "react";
import gsap from "gsap";
import "./WarpText.css";

function characters(text) {
  return Array.from(text).map((character, index) => (
    <span className="warp-text__char" key={`${character}-${index}`} aria-hidden="true">
      {character === " " ? "\u00a0" : character}
    </span>
  ));
}

export default function WarpText({
  text,
  color = "#f8f5ff",
  warpStrength = 0.08,
  warpScale = 1.7,
  speed = 0.55,
  pointerInfluence = 0.42,
  pointerStrength = 0.38,
  refraction = 0.018,
  ripple = true,
  fontSize = "clamp(3rem, 10vw, 9rem)",
  fontWeight = 800,
  style = {},
  className = "",
}) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const chars = [...root.querySelectorAll(".warp-text__char")];
    const strength = Math.max(0.04, warpStrength) * 100;
    const onMove = (event) => {
      const rect = root.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      chars.forEach((char, index) => {
        const distance = index / Math.max(chars.length - 1, 1) - 0.5;
        gsap.to(char, {
          x: x * strength * pointerInfluence + distance * y * strength * pointerStrength,
          y: y * strength * pointerInfluence,
          skewX: x * strength * 0.16,
          duration: speed,
          ease: "power3.out",
          overwrite: true,
        });
      });
      if (ripple) root.style.setProperty("--warp-ripple", `${Math.abs(x + y) * refraction}`);
    };
    const onLeave = () => gsap.to(chars, { x: 0, y: 0, skewX: 0, duration: speed, ease: "power3.out", overwrite: true });
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(chars);
    };
  }, [pointerInfluence, pointerStrength, refraction, ripple, speed, warpStrength]);

  return (
    <span
      ref={rootRef}
      className={`warp-text ${className}`}
      aria-label={text}
      style={{ ...style, "--warp-color": color, "--warp-scale": warpScale, "--warp-weight": fontWeight, fontSize }}
    >
      <span className="warp-text__chars" aria-hidden="true">{characters(text)}</span>
    </span>
  );
}
