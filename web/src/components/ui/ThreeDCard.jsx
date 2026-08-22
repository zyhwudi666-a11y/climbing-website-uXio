import { createContext, useContext, useEffect, useRef, useState } from "react";
import { buildDestinationCards } from "./destinationCardData";
import "./ThreeDCard.css";

const MouseEnterContext = createContext(undefined);

export function CardContainer({ children, className = "" }) {
  const containerRef = useRef(null);
  const [isMouseEntered, setIsMouseEntered] = useState(false);

  function canTilt() {
    return !window.matchMedia("(prefers-reduced-motion: reduce), (hover: none)").matches;
  }

  function handleMouseMove(event) {
    if (!containerRef.current || !canTilt()) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const rotateY = Math.max(-8, Math.min(8, (event.clientX - left - width / 2) / 25));
    const rotateX = Math.max(-8, Math.min(8, -(event.clientY - top - height / 2) / 25));
    containerRef.current.style.transform = `rotateY(${rotateY}deg) rotateX(${rotateX}deg)`;
  }

  function handleMouseEnter() {
    if (canTilt()) setIsMouseEntered(true);
  }

  function handleMouseLeave() {
    setIsMouseEntered(false);
    if (containerRef.current) containerRef.current.style.transform = "rotateY(0deg) rotateX(0deg)";
  }

  return (
    <MouseEnterContext.Provider value={isMouseEntered}>
      <div className="destination-card-stage">
        <div
          ref={containerRef}
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={`destination-card-shell ${className}`}
        >
          {children}
        </div>
      </div>
    </MouseEnterContext.Provider>
  );
}

export function CardBody({ children, className = "" }) {
  return <article className={`destination-card-body ${className}`}>{children}</article>;
}

export function CardItem({ as: Tag = "div", children, className = "", translateZ = 0, ...rest }) {
  const ref = useRef(null);
  const isMouseEntered = useContext(MouseEnterContext);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.transform = isMouseEntered ? `translateZ(${translateZ}px)` : "translateZ(0)";
    }
  }, [isMouseEntered, translateZ]);

  return <Tag ref={ref} className={`destination-card-item ${className}`} {...rest}>{children}</Tag>;
}

export default function DestinationResultCards({ results }) {
  const cards = buildDestinationCards(results);
  if (!cards.length) return null;

  return (
    <div className="hero-destination__results destination-card-list" aria-label="路线查询结果">
      {cards.map((card, index) => (
        <CardContainer key={card.id}>
          <CardBody>
            <CardItem className="destination-card-kicker" translateZ={35}>
              ROUTE RECOMMENDATION / {String(index + 1).padStart(2, "0")}
            </CardItem>
            <CardItem as="dl" className="destination-card-fields" translateZ={58}>
              {card.fields.map(([label, value]) => (
                <div className="destination-card-field" key={label}>
                  <dt>{label}</dt>
                  <dd className={label === "推荐指数" ? "destination-card-rating" : ""}>{value}</dd>
                </div>
              ))}
            </CardItem>
          </CardBody>
        </CardContainer>
      ))}
    </div>
  );
}
