import { useEffect, useRef, useState } from "react";
import "./CinematicCalm.css";

const videos = [
  {
    src: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260702_081127_0992a171-d3c6-4978-8213-0ec5df8b6d63.mp4",
    label: "云上日光",
  },
  {
    src: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260702_092026_dd05b805-ea0f-40b2-8c52-332b88502592.mp4",
    label: "静水回声",
  },
  {
    src: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260702_081042_df7202bf-bd80-4b2b-bbc6-1f09ba2870e9.mp4",
    label: "深林呼吸",
  },
  {
    src: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260702_080959_4cac5234-3573-464e-a5b7-76b94b8a7d61.mp4",
    label: "山谷清晨",
  },
];

export default function CinematicCalm() {
  const sectionRef = useRef(null);
  const lastProgress = useRef(-1);
  const [activeScene, setActiveScene] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return undefined;
    let frame = 0;
    const updateProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const section = sectionRef.current;
        if (!section) return;
        const travel = Math.max(section.offsetHeight - window.innerHeight, 1);
        const progress = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / travel));
        if (Math.abs(progress - lastProgress.current) < 0.002) return;
        lastProgress.current = progress;
        setScrollProgress(progress);
        setActiveScene(Math.min(videos.length - 1, Math.floor(progress * videos.length)));
      });
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  useEffect(() => {
    if (!isTransitioning) return undefined;
    const timer = window.setTimeout(() => setIsTransitioning(false), 1000);
    return () => window.clearTimeout(timer);
  }, [isTransitioning]);

  function changeScene(index) {
    if (index === activeScene || isTransitioning) return;
    setActiveScene(index);
    setIsTransitioning(true);
  }

  return (
    <section id="calm" ref={sectionRef} className="cinematic-calm" aria-label="山野静心场景" style={{ "--scroll-progress": scrollProgress }}>
      <div className="cinematic-calm__sticky">
        <div className="cinematic-calm__videos" aria-hidden="true">
        {videos.map((video, index) => (
          <video
            className={index === activeScene ? "is-active" : ""}
            key={video.src}
            src={video.src}
            poster="/images/mountain-hero-user.png"
            style={{ opacity: Math.max(0, 1 - Math.abs(scrollProgress * (videos.length - 1) - index)) }}
            autoPlay
            muted
            loop
            playsInline
          />
        ))}
        </div>
        <img
          className="cinematic-calm__overlay"
          src="https://soft-zoom-63098134.figma.site/_assets/v11/0b4a435b2df2747593c43d7a1c9b4578f7d8d90c.png"
          alt=""
          aria-hidden="true"
        />
        <div className="cinematic-calm__shade" aria-hidden="true" />
        <div className="cinematic-calm__content">
        <div className="cinematic-calm__topline">
          <a className="cinematic-calm__mark" href="#top">山野志 <span>静心 / 01</span></a>
          <span className="cinematic-calm__hint">让视线慢下来</span>
        </div>
        <div className="cinematic-calm__center">
          <p className="cinematic-calm__badge liquid-glass">把注意力交还给风景</p>
          <h2>在喧嚣之外，<br /><em>听见山的呼吸。</em></h2>
          <p className="cinematic-calm__description">给自己一段不被打扰的时间。让光线、风和远处的山，替你把心绪慢慢放平。</p>
        </div>
        <div className="cinematic-calm__bottom">
          <div className="cinematic-calm__switcher" role="tablist" aria-label="切换静心场景">
            {videos.map((video, index) => (
              <button
                className={index === activeScene ? "is-active" : ""}
                disabled={isTransitioning}
                key={video.label}
                onClick={() => changeScene(index)}
                role="tab"
                aria-selected={index === activeScene}
              >
                <span>0{index + 1}</span>{video.label}
              </button>
            ))}
          </div>
          <div className="cinematic-calm__stats"><span>60+ 分钟静心</span><i /> <span>12,000+ 山野记录</span><i /> <span>慢一点，也很好</span></div>
        </div>
        </div>
      </div>
    </section>
  );
}

export { videos };
