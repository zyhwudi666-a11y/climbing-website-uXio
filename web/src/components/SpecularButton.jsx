import { useEffect, useRef } from "react";
import "./SpecularButton.css";

export default function SpecularButton({
  children,
  size = "md",
  radius = 14,
  tint = "#ffffff",
  tintOpacity = 0.35,
  blur = 0,
  textColor = "#f5f5f5",
  lineColor = "#ffffff",
  baseColor = "#525252",
  intensity = 1,
  shineSize = 10,
  shineFade = 40,
  thickness = 1,
  speed = 0.35,
  followMouse = false,
  proximity = 250,
  autoAnimate = false,
  type = "button",
  onClick,
}) {
  const buttonRef = useRef(null);

  useEffect(() => {
    const button = buttonRef.current;
    if (!button || !followMouse) return undefined;

    const handlePointerMove = (event) => {
      const bounds = button.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const distance = Math.hypot(x - bounds.width / 2, y - bounds.height / 2);
      const opacity = distance <= proximity ? 1 : 0;
      button.style.setProperty("--specular-x", `${x}px`);
      button.style.setProperty("--specular-y", `${y}px`);
      button.style.setProperty("--specular-opacity", opacity);
    };

    const clearPointer = () => button.style.setProperty("--specular-opacity", "0");
    button.addEventListener("pointermove", handlePointerMove);
    button.addEventListener("pointerleave", clearPointer);
    return () => {
      button.removeEventListener("pointermove", handlePointerMove);
      button.removeEventListener("pointerleave", clearPointer);
    };
  }, [followMouse, proximity]);

  return (
    <button
      ref={buttonRef}
      className={`specular-button specular-button--${size}${autoAnimate ? " is-auto-animated" : ""}`}
      type={type}
      onClick={onClick}
      style={{
        "--specular-radius": `${radius}px`,
        "--specular-tint": tint,
        "--specular-tint-opacity": tintOpacity,
        "--specular-blur": `${blur}px`,
        "--specular-text": textColor,
        "--specular-line": lineColor,
        "--specular-base": baseColor,
        "--specular-intensity": intensity,
        "--specular-size": `${shineSize}%`,
        "--specular-fade": `${shineFade}%`,
        "--specular-thickness": `${thickness}px`,
        "--specular-speed": `${speed}s`,
      }}
    >
      <span className="specular-button__shine" aria-hidden="true" />
      <span className="specular-button__label">{children}</span>
    </button>
  );
}
