import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./ScrollFloat.css";

gsap.registerPlugin(ScrollTrigger);

function splitText(value) {
  return Array.from(value).map((character, index) => (
    <span className="scroll-float__char" key={`${character}-${index}`} aria-hidden="true">
      {character === " " ? "\u00a0" : character}
    </span>
  ));
}

export default function ScrollFloat({
  children,
  animationDuration = 1,
  ease = "back.inOut(2)",
  scrollStart = "center bottom+=50%",
  scrollEnd = "bottom bottom-=40%",
  stagger = 0.03,
  className = "",
}) {
  const rootRef = useRef(null);
  const text = typeof children === "string" ? children : "";

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const chars = gsap.utils.toArray(".scroll-float__char");
      gsap.fromTo(
        chars,
        { opacity: 0, yPercent: 80, rotateX: -70 },
        {
          opacity: 1,
          yPercent: 0,
          rotateX: 0,
          duration: animationDuration,
          ease,
          stagger,
          scrollTrigger: {
            trigger: rootRef.current,
            start: scrollStart,
            end: scrollEnd,
            scrub: 0.8,
          },
        },
      );
    }, rootRef);
    return () => context.revert();
  }, [animationDuration, ease, scrollStart, scrollEnd, stagger]);

  return (
    <span ref={rootRef} className={`scroll-float ${className}`} aria-label={text}>
      <span aria-hidden="true">{splitText(text)}</span>
    </span>
  );
}
