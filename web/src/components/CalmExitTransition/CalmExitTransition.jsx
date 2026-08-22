import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ScrollFloat from "../ScrollFloat";
import "./CalmExitTransition.css";
import "./CalmExitTransitionLayout.css";

gsap.registerPlugin(ScrollTrigger);

export default function CalmExitTransition() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const arches = gsap.utils.toArray("[data-arch]");
        const stageCopy = sectionRef.current.querySelector("[data-stage-copy]");
        const reveal = sectionRef.current.querySelector("[data-reveal]");
        const revealCopy = sectionRef.current.querySelector("[data-reveal-copy]");

        gsap.set(reveal, { yPercent: 100 });
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .fromTo(arches[0], { yPercent: -16 }, { yPercent: 18 }, 0)
          .fromTo(arches[1], { yPercent: 10 }, { yPercent: -18 }, 0)
          .fromTo(arches[2], { yPercent: 18 }, { yPercent: -12 }, 0)
          .to(arches, { scale: 1.06, stagger: 0.04 }, 0)
          .to(stageCopy, { yPercent: -22, autoAlpha: 0 }, 0.12)
          .to(reveal, { yPercent: 0 }, 0.62)
          .fromTo(revealCopy, { y: 70, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, 0.72);
      });
      return () => media.revert();
    }, sectionRef);
    return () => context.revert();
  }, []);

  return (
    <section className="calm-exit" ref={sectionRef} aria-label="从静心进入山野路线">
      <div className="calm-exit__sticky">
        <div className="calm-exit__stage" aria-hidden="true">
          <figure className="calm-exit__arch calm-exit__arch--one" data-arch>
            <img src="/images/calm-landscape-blue.jpg" alt="" />
          </figure>
          <figure className="calm-exit__arch calm-exit__arch--two" data-arch>
            <img src="/images/calm-landscape-sunset.jpg" alt="" />
          </figure>
          <figure className="calm-exit__arch calm-exit__arch--three" data-arch>
            <img src="/images/calm-landscape-clouds.jpg" alt="" />
          </figure>
          <div className="calm-exit__stage-copy" data-stage-copy>
            <span>PAUSE / MOVE / BREATHE</span>
            <p>让静心落进脚步，<br />让远方重新靠近。</p>
          </div>
        </div>
        <section className="intro-band" id="about" data-reveal>
          <div data-reveal-copy>
            <p><ScrollFloat animationDuration={1} ease="back.inOut(2)" scrollStart="center bottom+=50%" scrollEnd="bottom bottom-=40%" stagger={0.03}>人不应该困在方寸之间，</ScrollFloat><br /><strong><ScrollFloat animationDuration={1} ease="back.inOut(2)" scrollStart="center bottom+=50%" scrollEnd="bottom bottom-=40%" stagger={0.03}>用脚步丈量大地，在一次次远行里，</ScrollFloat><br /><ScrollFloat animationDuration={1} ease="back.inOut(2)" scrollStart="center bottom+=50%" scrollEnd="bottom bottom-=40%" stagger={0.03}>活出想要的无拘无束。</ScrollFloat></strong></p>
            <span>SCROLL TO EXPLORE ↓</span>
          </div>
        </section>
      </div>
    </section>
  );
}
