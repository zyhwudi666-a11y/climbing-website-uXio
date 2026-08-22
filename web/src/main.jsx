import { StrictMode, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AccordionGallery from "./components/AccordionGallery/AccordionGallery";
import CalmExitTransition from "./components/CalmExitTransition/CalmExitTransition";
import CinematicCalm from "./components/CinematicCalm/CinematicCalm";
import MaskedHeading from "./components/MaskedHeading/MaskedHeading";
import SplashCursor from "./components/SplashCursor";
import ShinyText from "./components/ShinyText";
import SpecularButton from "./components/SpecularButton";
import WarpText from "./components/WarpText";
import "./components/RouteRequestButton.css";
import DestinationResultCards from "./components/ui/ThreeDCard";
import { galleryFilters, galleryItems } from "./galleryData";
import "./styles.css";

gsap.registerPlugin(ScrollTrigger);

function App() {
  const heroRef = useRef(null);
  const destinationFormRef = useRef(null);
  const destinationInputRef = useRef(null);
  const [activeLevel, setActiveLevel] = useState("全部");
  const [routeMountainName, setRouteMountainName] = useState("");
  const [routeDescription, setRouteDescription] = useState("");
  const [routeContact, setRouteContact] = useState("");
  const [routeRequestStatus, setRouteRequestStatus] = useState("");
  const [routeRequestLoading, setRouteRequestLoading] = useState(false);
  const [destination, setDestination] = useState("");
  const [destinationStatus, setDestinationStatus] = useState("");
  const [destinationResults, setDestinationResults] = useState([]);
  const [destinationLoading, setDestinationLoading] = useState(false);
  const visibleGalleryItems = activeLevel === "全部" ? galleryItems : galleryItems.filter((item) => item.level === activeLevel);

  function promptDestination() {
    const form = destinationFormRef.current;
    form.classList.remove("is-prompted");
    void form.offsetWidth;
    form.classList.add("is-prompted");
    destinationInputRef.current.focus();
  }

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const image = heroRef.current.querySelector(".hero__image");
        const copy = heroRef.current.querySelector(".hero-copy");
        const destination = heroRef.current.querySelector(".hero-destination");
        const aside = heroRef.current.querySelector(".hero-aside");
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "+=70%",
            pin: true,
            pinSpacing: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        timeline
          .to(image, { scale: 1.2, yPercent: -3, ease: "none" }, 0)
          .to(copy, { autoAlpha: 0, y: -48, ease: "none" }, 0.05)
          .to(destination, { autoAlpha: 0, y: -24, ease: "none" }, 0.05)
          .to(aside, { autoAlpha: 0, y: -24, ease: "none" }, 0);
        const gradientTrigger = ScrollTrigger.create({
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            document.documentElement.style.setProperty("--page-gradient-progress", self.progress.toFixed(3));
          },
        });
        const colorStart = gsap.utils.splitColor("#18231f");
        const colorMiddle = gsap.utils.splitColor("#405b57");
        const colorEnd = gsap.utils.splitColor("#73909a");
        const inspiration = document.querySelector(".inspiration");
        const colorTrigger = inspiration
          ? ScrollTrigger.create({
              trigger: inspiration,
              start: "top bottom",
              end: "bottom bottom",
              scrub: 1.1,
              onUpdate: (self) => {
                const progress = self.progress;
                const mix = (from, to, amount) => from.map((channel, index) => channel + (to[index] - channel) * amount);
                const first = mix(colorStart, colorMiddle, progress);
                const second = mix(colorMiddle, colorEnd, progress);
                const format = (channels) => `rgb(${channels.map((channel) => Math.round(channel)).join(", ")})`;
                document.documentElement.style.setProperty("--page-color-a", format(first));
                document.documentElement.style.setProperty("--page-color-b", format(second));
                document.documentElement.style.setProperty("--page-color-c", format(mix(colorEnd, colorMiddle, progress * 0.35)));
              },
            })
          : null;
        return () => {
          timeline.scrollTrigger?.kill();
          gradientTrigger.kill();
          colorTrigger?.kill();
          document.documentElement.style.removeProperty("--page-gradient-progress");
          document.documentElement.style.removeProperty("--page-color-a");
          document.documentElement.style.removeProperty("--page-color-b");
          document.documentElement.style.removeProperty("--page-color-c");
        };
      });
      return () => media.revert();
    }, heroRef);
    const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(refreshFrame);
      context.revert();
    };
  }, []);

  async function submitRouteRequest(event) {
    event.preventDefault();
    const mountainName = routeMountainName.trim();
    const description = routeDescription.trim();
    const contact = routeContact.trim();
    if (!mountainName) return setRouteRequestStatus("先填写尚未收录的山峰名称");
    setRouteRequestLoading(true);
    setRouteRequestStatus("正在提交…");
    try {
      const response = await fetch("/api/route-requests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mountainName, description, contact }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setRouteMountainName("");
      setRouteDescription("");
      setRouteContact("");
      setRouteRequestStatus(`已提交，记录编号 ${data.id}，我们会人工核实补充`);
    } catch {
      setRouteRequestStatus("提交失败，请保留内容后稍后重试");
    } finally {
      setRouteRequestLoading(false);
    }
  }

  async function submitDestination(event) {
    event.preventDefault();
    const value = destination.trim();
    if (!value) return setDestinationStatus("先写下一个想去的地方");
    setDestinationLoading(true);
    setDestinationResults([]);
    setDestinationStatus("正在查询路线…");
    try {
      const response = await fetch(`/api/destinations/search?q=${encodeURIComponent(value)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setDestinationResults(data.results);
      setDestinationStatus(data.results.length ? `找到 ${data.results.length} 个目的地` : "暂未收录这个目的地，可到页面底部告诉我们");
    } catch {
      setDestinationStatus("查询失败，请稍后重试");
    } finally {
      setDestinationLoading(false);
    }
  }

  return <>
    <header className="site-header">
      <a className="brand" href="#top">山野志<span>FIELD NOTES</span></a>
      <nav>
        <div className="button-wrap nav-button-wrap"><button className="nav-control" type="button" onClick={promptDestination}>路线</button><div className="button-shadow" aria-hidden="true" /></div>
        <div className="button-wrap nav-button-wrap"><a className="nav-control" href="#inspiration">灵感</a><div className="button-shadow" aria-hidden="true" /></div>
        <div className="button-wrap nav-button-wrap"><a className="nav-control" href="#author-contact">关于</a><div className="button-shadow" aria-hidden="true" /></div>
      </nav>
      <a className="header-link" href="#inspiration">开始探索 <span>↗</span></a>
    </header>
    <main id="top">
      <div className="hero-scroll">
        <section className="hero" ref={heroRef}>
          <div className="hero__image" aria-hidden="true" />
          <SplashCursor containerRef={heroRef} SPLAT_RADIUS={0.01} SPLAT_FORCE={1000} RAINBOW_MODE={false} COLOR="#ffffff" />
          <div className="hero-copy"><p className="eyebrow">MOUNTAINS / 2026</p><MaskedHeading tag="h1" text="山野， 等你出发。" src="/images/mountain-hero-user.png" fillScale={1.3} parallax={10} reveal="wipe" trigger="view" saturation={1.05} tracking={-0.04} weight={400} align="left" textScale={0.08} /><p className="hero-text">把周末交给风、石头和一条还没走过的路。<br />从一座山开始，重新认识时间。</p><a className="circle-cta" href="#calm" aria-label="进入静心区"><span className="circle-cta__label">向下探索</span><span className="circle-cta__arrow" aria-hidden="true">↓</span></a></div><form className="hero-destination" ref={destinationFormRef} onSubmit={submitDestination}><label htmlFor="destination">想去哪里</label><div className="hero-destination__row"><input id="destination" ref={destinationInputRef} value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="例如：武功山、泰山、虎跳峡" autoComplete="off" /><SpecularButton type="submit" disabled={destinationLoading} size="lg" radius={18} tint="#ffffff" tintOpacity={0.75} blur={0} textColor="#f5f5f5" lineColor="#ffffff" baseColor="#3b3b3b" intensity={1} shineSize={22} shineFade={65} thickness={1.5} speed={0.2} followMouse proximity={250} autoAnimate={false}>{destinationLoading ? "查询中" : "开始出发"}</SpecularButton></div><small className="hero-destination__status" aria-live="polite">{destinationStatus}</small><DestinationResultCards results={destinationResults} />{!destinationLoading && destinationStatus.startsWith("暂未收录") && <a className="hero-destination__missing" href="#inspiration">提交未收录山峰 ↓</a>}</form><div className="hero-aside"><span>01</span><p>精选路线<br />和真实山野记录</p><i /></div>
        </section>
      </div>
      <CinematicCalm />
      <CalmExitTransition />
      <section className="trails" id="trails"><div className="section-heading"><div><p className="eyebrow">FIELD GUIDE / 01</p><h2 className="warp-heading"><WarpText text="去走一条" color="#f8f5ff" warpStrength={0.08} warpScale={1.7} speed={0.55} pointerInfluence={0.42} pointerStrength={0.38} refraction={0.018} ripple fontSize="clamp(3rem, 10vw, 9rem)" fontWeight={800} style={{ height: "1.05em" }} /><br /><em><WarpText text="好路线" color="#b84e31" warpStrength={0.08} warpScale={1.7} speed={0.55} pointerInfluence={0.42} pointerStrength={0.38} refraction={0.018} ripple fontSize="clamp(3rem, 10vw, 9rem)" fontWeight={800} style={{ height: "1.05em" }} /></em></h2></div><p>从一日轻徒步到高海拔挑战，<br />找到此刻刚刚好的那一条。</p></div><div className="filters">{galleryFilters.map((level) => <button data-level={level} className={activeLevel === level ? "active" : ""} onClick={() => setActiveLevel(level)} key={level}>{level}</button>)}</div><AccordionGallery items={visibleGalleryItems} defaultIndex={2} expandRatio={0.52} trigger="hover" /></section>
      <section className="inspiration" id="inspiration"><div><p className="eyebrow">FIELD NOTES / 02</p><h2>告诉我们<br /><em>遗漏的山。</em></h2><p className="muted">数据库里没有你想去的目的地？<br />提交名称，我们人工核实补充。</p></div><form onSubmit={submitRouteRequest}><label htmlFor="missing-mountain-name">山峰 / 目的地名称</label><input id="missing-mountain-name" value={routeMountainName} onChange={(event) => setRouteMountainName(event.target.value)} placeholder="例如：格聂神山" maxLength={120} /><label htmlFor="missing-mountain-description">补充说明（选填）</label><textarea id="missing-mountain-description" value={routeDescription} onChange={(event) => setRouteDescription(event.target.value)} placeholder="所在地区、经典路线或你知道的信息" maxLength={2000} /><label htmlFor="missing-mountain-contact">联系方式（选填）</label><input id="missing-mountain-contact" value={routeContact} onChange={(event) => setRouteContact(event.target.value)} placeholder="手机号或邮箱" maxLength={255} /><SpecularButton type="submit" disabled={routeRequestLoading} size="lg" radius={18} tint="#ffffff" tintOpacity={0.75} blur={0} textColor="#f5f5f5" lineColor="#ffffff" baseColor="#3b3b3b" intensity={1} shineSize={22} shineFade={65} thickness={1.5} speed={0.2} followMouse proximity={250} autoAnimate={false}>{routeRequestLoading ? "提交中" : "我需要 ↗"}</SpecularButton><small aria-live="polite">{routeRequestStatus}</small></form></section>
    </main>
    <footer className="site-footer" id="author-contact">
      <div className="footer-author">
        <a className="footer-brand" href="#top" aria-label="龙心LX">
          <img src="/images/lx-logo-transparent.png" alt="龙心LX logo" />
          <strong><ShinyText text="龙心LX" speed={2} delay={0} color="#b5b5b5" shineColor="#df0909" spread={120} direction="left" yoyo={false} pauseOnHover={false} /></strong>
        </a>
        <a className="footer-email" href="mailto:zyhwudi666@gmail.com">
          <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false"><path fill="#ea4335" d="M3 5.5h18v13H3z"/><path fill="#fff" d="m3 6 9 7 9-7v3l-9 7-9-7z"/><path fill="#4285f4" d="M3 5.5v13h3V8.7z"/><path fill="#34a853" d="M21 5.5v13h-3V8.7z"/><path fill="#fbbc04" d="m3 5.5 9 9 9-9H3z"/></svg>
          <span>zyhwudi666@gmail.com</span>
        </a>
      </div>
      <div className="footer-meta"><span>山野志 / FIELD NOTES</span><span>© 2026</span><a href="#top">回到顶部 ↑</a></div>
    </footer>
  </>;
}

createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
