# Scroll Transition Design

## Goal

在首页主图之后增加一段独立的全屏山景过渡画廊。过渡画廊使用 GSAP ScrollTrigger 固定在视口内，通过滚动切换 3 个 Section；画廊结束后恢复普通页面滚动，现有关于、路线和灵感区域保持原布局。

## Scope

- 新增 `ScrollTransition` React 组件和同目录 CSS。
- 在 `web/src/main.jsx` 的 hero 后插入过渡组件。
- 复用 `web/public/images/` 中已有山景图片，不新增网络媒体依赖。
- 继续使用已安装的 `gsap`，从 `gsap/ScrollTrigger` 注册插件。
- 不改变 AccordionGallery、图片生成 API 或现有表单行为。

## Interaction

过渡画廊包含 3 个等高屏幕，每屏最小高度为 `100svh`。ScrollTrigger pin 住画廊容器，滚动距离按屏幕数量分配，`snap` 将滚动位置吸附到每个 Section。每个屏幕包含背景图、渐变遮罩、编号、标题和短说明：

1. 云海山脊：从远景缩放到山脊，文字从下方淡入。
2. 绿色山谷：背景向左侧视差移动，文字淡出并切换。
3. 徒步者远眺：背景轻微放大，文字稳定显示，过渡结束后释放 pin。

进入和离开屏幕时，背景 `scale`、`xPercent`、遮罩透明度和文字 `opacity/y` 由同一个 ScrollTrigger 时间线驱动。动画只影响过渡画廊内部元素，避免改变后续页面布局。

## Responsive And Accessibility

- 使用 `100svh` 并为旧浏览器保留 `100vh` 回退。
- 移动端降低横向视差和缩放幅度，避免主体被裁掉。
- 检测 `prefers-reduced-motion: reduce`；此时不 pin、不 snap，只显示可正常阅读的静态 Section。
- 使用语义标题和可读的对比度遮罩，不依赖动画传达关键信息。
- React effect 清理 ScrollTrigger 实例、时间线和事件监听，避免热更新或离开页面后重复绑定。

## Data Shape

`ScrollTransition` 接收一个可选 `items` 数组，每项包含 `image`、`eyebrow`、`title` 和 `description`。默认数据在组件内定义，字段保持英文，页面文案保持中文。

## Verification

- 单元测试确认默认过渡数据有 3 项，且每项使用项目内图片路径。
- `npm test` 全部通过。
- `npm run build` 通过。
- 浏览器检查桌面首屏、滚动到过渡画廊以及画廊结束后的路线区；确认没有控制台错误，图片非空白且 Section 能吸附切换。

## Non-Goals

- 不引入 Tailwind、Lucide、视频背景或 Lumora 规格中的品牌/导航。
- 不把整个页面重写为全站 full-page snap；路线手风琴和灵感表单继续使用原有页面流。
