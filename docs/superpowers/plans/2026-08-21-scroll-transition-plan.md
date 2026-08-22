# Scroll Transition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在首页 hero 后增加一个由 GSAP ScrollTrigger 驱动、滚动吸附切换 3 屏山景过渡画廊，同时保留现有路线和灵感区域。

**Architecture:** 新建 `ScrollTransition` 组件负责数据和 DOM，新建 CSS 负责全屏布局、遮罩和响应式表现。组件在 `useLayoutEffect` 中注册 ScrollTrigger pin/snap 和一个 scrub 时间线；检测减少动态偏好时跳过 pin/snap，仅保留静态可读内容。

**Tech Stack:** React 19、Vite、GSAP 3.13、ScrollTrigger、Node.js `node:test`。

**Spec:** `docs/superpowers/specs/2026-08-21-scroll-transition-design.md`

## Global Constraints

- 复用 `web/public/images/` 中的本地山景素材，不新增网络媒体依赖。
- 不改变 AccordionGallery、图片生成 API 或现有表单行为。
- 组件字段使用英文，页面文案使用中文。
- 修改后运行 `npm test`、`npm run build`，并进行浏览器首屏与过渡区检查。

### Task 1: Add Transition Data And Failing Test

**Files:**
- Create: `web/src/components/ScrollTransition/scrollTransitionData.js`
- Test: `test/scroll-transition.test.js`

**Interfaces:**
- Produces `scrollTransitionItems`, an array of exactly three objects with `image`, `eyebrow`, `title`, and `description` string fields.

- [ ] **Step 1: Write the failing test**

```js
import test from "node:test";
import assert from "node:assert/strict";
import { scrollTransitionItems } from "../web/src/components/ScrollTransition/scrollTransitionData.js";

test("transition data contains three local image sections", () => {
  assert.equal(scrollTransitionItems.length, 3);
  for (const item of scrollTransitionItems) {
    assert.match(item.image, /^\/images\/.+\.(png|jpg|jpeg)$/);
    assert.ok(item.title);
    assert.ok(item.description);
  }
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run `npm test -- test/scroll-transition.test.js`.

Expected: FAIL because `scrollTransitionData.js` does not exist.

- [ ] **Step 3: Add the minimal data module**

Create three entries using `/images/mountain-hero-gpt-image-2.png`, `/images/mountain-hero-green-gpt-image-2.png`, and `/images/mountain-hero-green-jacket-trekking-pole-gpt-image-2.png`; use Chinese copy for the three mountain transition messages.

- [ ] **Step 4: Run the test to verify it passes**

Run `npm test -- test/scroll-transition.test.js` and confirm the single test passes.

### Task 2: Build The ScrollTransition Component

**Files:**
- Create: `web/src/components/ScrollTransition/ScrollTransition.jsx`
- Create: `web/src/components/ScrollTransition/ScrollTransition.css`

**Interfaces:**
- Consumes: `items = scrollTransitionItems` and optional `className`.
- Produces: `<section className="scroll-transition">` containing one `.scroll-transition__panel` per item, with semantic heading and description.

- [ ] **Step 1: Write the failing component behavior test**

Extend `test/scroll-transition.test.js` with file-level assertions:

```js
import fs from "node:fs";

test("transition component renders ScrollTrigger lifecycle hooks", () => {
  const source = fs.readFileSync(new URL("../web/src/components/ScrollTransition/ScrollTransition.jsx", import.meta.url), "utf8");
  assert.match(source, /ScrollTrigger\.register/);
  assert.match(source, /gsap\.context/);
  assert.match(source, /prefers-reduced-motion/);
  assert.match(source, /snap/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run `npm test -- test/scroll-transition.test.js` and confirm the missing component file causes the expected failure.

- [ ] **Step 3: Implement the component and animation lifecycle**

Use `useLayoutEffect` and a root ref. Register `ScrollTrigger`, create a `gsap.context`, and return `context.revert()` for cleanup. For normal motion, create one scrubbed timeline that animates each panel's image scale/xPercent, overlay opacity, and content opacity/y; configure the trigger with `pin: true`, `scrub: 1`, and `snap: { snapTo: 1 / (items.length - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.05, ease: "power2.out" }`. Use `matchMedia("(prefers-reduced-motion: reduce)")` to skip the ScrollTrigger setup. Set `aria-hidden` only on decorative images and give each panel a heading.

- [ ] **Step 4: Add responsive and reduced-motion CSS**

Define a `100vh` fallback followed by `100svh`, keep each panel absolutely stacked inside the pinned viewport, add a readable left-to-right gradient overlay, reduce image x movement on screens below 700px, and disable all transitions under `prefers-reduced-motion: reduce`.

- [ ] **Step 5: Run the focused test**

Run `npm test -- test/scroll-transition.test.js` and confirm both data and lifecycle assertions pass.

### Task 3: Insert The Transition Deck Without Changing Existing Sections

**Files:**
- Modify: `web/src/main.jsx` after the closing hero section.

**Interfaces:**
- Consumes: `ScrollTransition` and `scrollTransitionItems`.
- Produces: hero followed by the new pinned transition deck, then the existing `intro-band`, `trails`, and `inspiration` sections in their current order.

- [ ] **Step 1: Add the import and insertion**

Import `ScrollTransition` and render `<ScrollTransition items={scrollTransitionItems} />` immediately after the hero section, before `intro-band`.

- [ ] **Step 2: Extend the integration test**

Add to `test/scroll-transition.test.js`:

```js
test("home places the transition deck after the hero", () => {
  const source = fs.readFileSync(new URL("../web/src/main.jsx", import.meta.url), "utf8");
  assert.match(source, /<ScrollTransition items=\{scrollTransitionItems\} \/>/);
  assert.ok(source.indexOf("</section>\\n      <ScrollTransition") < source.indexOf('className="intro-band"'));
});
```

- [ ] **Step 3: Run the full test suite**

Run `npm test` and confirm all existing API, gallery, heading, and transition tests pass.

### Task 4: Build And Browser Verification

**Files:**
- Modify: `PROGRESS.md`, `NEXT_TASKS.md`, `MEMORY_INDEX.md`, and `DECISIONS.md` with verified results only.

- [ ] **Step 1: Build the app**

Run `npm run build`; expected result is a successful Vite production build with the new component bundled.

- [ ] **Step 2: Start the local preview**

Run `npm run dev`; expected URLs are `http://localhost:5173/` for the site and `http://localhost:3000/health` for the API.

- [ ] **Step 3: Verify the browser state**

Open `http://localhost:5173/`, confirm the hero renders, scroll into the pinned deck, verify three panels snap while the background and text animate, then scroll beyond the deck and confirm the existing route section appears. Check browser logs for zero errors and confirm the background image assets are nonblank.

- [ ] **Step 4: Record only verified project memory**

Add the new component and test paths to `MEMORY_INDEX.md`; record the implementation and command results in `PROGRESS.md`; record the ScrollTrigger deck decision in `DECISIONS.md`; leave `NEXT_TASKS.md` focused on route detail links.
