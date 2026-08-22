import { useEffect, useRef, useState } from "react";
import { getAccordionGrow } from "./accordionMath";
import "./AccordionGallery.css";

export default function AccordionGallery({ items, defaultIndex = 0, expandRatio = 0.52, trigger = "hover" }) {
  const [activeIndex, setActiveIndex] = useState(Math.min(defaultIndex, Math.max(items.length - 1, 0)));
  const hoverTimer = useRef();
  const activate = (index) => trigger === "click" && setActiveIndex(index);
  const scheduleActivation = (index) => {
    if (trigger !== "hover" || index === activeIndex) return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setActiveIndex(index), 90);
  };

  useEffect(() => {
    setActiveIndex(Math.min(defaultIndex, Math.max(items.length - 1, 0)));
  }, [defaultIndex, items.length]);

  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  return <div className="accordion-gallery" style={{ "--accordion-grow": getAccordionGrow(items.length, expandRatio) }}>
    {items.map((item, index) => <a
      className={`accordion-gallery__item${activeIndex === index ? " is-active" : ""}`}
      href={item.link || "#"}
      key={`${item.label}-${index}`}
      onClick={() => activate(index)}
      onFocus={() => setActiveIndex(index)}
      onPointerEnter={() => scheduleActivation(index)}
      onPointerLeave={() => clearTimeout(hoverTimer.current)}
      aria-label={`查看 ${item.label}`}
    >
      <img src={item.image} alt={item.label} loading={index > 2 ? "lazy" : "eager"} />
      <span className="accordion-gallery__shade" />
      <span className="accordion-gallery__label">{item.label}</span>
      <span className="accordion-gallery__index">0{index + 1}</span>
    </a>)}
  </div>;
}
