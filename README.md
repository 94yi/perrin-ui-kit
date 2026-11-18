# Perrin UI Kit

独立的控制台前端工具包：**可运行的页面模板 + 可复用样式变量与组件 + 间距控制脚本**。

无需原 Companion/Perrin 工作区，不调用其后端。无需构建框架或运行时第三方依赖，使用系统字体，可复制到自己的项目中使用。

## 运行与构建

需要 Node.js 22 或更新版本：

```bash
git clone https://github.com/94yi/perrin-ui-kit.git
cd perrin-ui-kit
npm ci
npm run dev
```

打开 **http://127.0.0.1:5174/**。`PORT=5175 npm run dev` 可更换端口。

```bash
npm test           # 资源引用、独立脚本和预览服务器检查
npm run build      # 生成 dist/，并同步 browser/ 中的独立脚本
npm run preview    # 在本机预览 dist/
```

部署时上传 `dist/` **全部内容**到静态站点目录即可。默认只监听本机，未提供线上认证或业务服务。所有资源使用相对路径，支持部署在子目录。不要直接双击 HTML，ES 模块需要 HTTP(S) 服务。

## 包含什么

| 目录 | 用途 |
| --- | --- |
| `index.html`、`src/demo.js` | 总览、对话、记忆、设置四页模板；导航、筛选、深浅色、本机设置保存与取消 |
| `src/tokens.css` | 颜色、字体、圆角、间距等 CSS 变量 |
| `src/styles.css`、`src/layout.css` | 侧栏、顶栏、统计、卡片网格、表单、按钮、消息列表、响应式布局 |
| `src/spacing-control.js` | ES 模块间距控制器，支持按页面根元素隔离 |
| `browser/perrin-spacing.user.js` | 无需模块环境的独立脚本，含脚本管理器元信息 |
| `examples/minimal.html` | 新页面最小接入示例，可直接复制 |
| `examples/search-first.html` | 导航标识当前页，内容区从搜索框和资料列表开始 |
| `scripts/` | Node 原生构建与静态预览工具 |
| `tests/` | 构建、服务边界与可选浏览器交互检查 |

示例消息、资料均为虚构演示内容；设置只保存在浏览器。消息输入按纯文本渲染，不执行输入的 HTML。

## 用它构建新页面

复制 `examples/minimal.html` 与 `examples/minimal.js`，保留 `src/`，按实际目录修改路径：

```html
<link rel="stylesheet" href="./src/styles.css">
<div class="ui-app shell" id="my-page">
  <section class="section">
    <div class="card-grid">
      <article class="panel"><h2>内容标题</h2><p>正文</p></article>
      <article class="panel"><h2>另一项内容</h2><p>正文</p></article>
    </div>
  </section>
</div>
<script type="module" src="./page.js"></script>
```

`page.js`：

```js
import {mountSpacingControl} from './src/spacing-control.js';
const spacing = mountSpacingControl({
  root: document.querySelector('#my-page'),
  storageKey: 'my-project-spacing-v1',
});
spacing.set({section: 24, card: 20, grid: 16, controls: 8, form: 16});
// spacing.save(); // 用户明确保存时再写入本机设置
```

可选组件类：`page-head`、`sidebar`、`stats`、`panel`、`card-grid`、`control-grid`、`config-form`、`toolbar`、`actions`、`pager`、`message-workspace`。大于 768 px 使用桌面布局，较窄屏幕自动纵向排列。间距调节覆盖只在桌面宽度生效，保留手机默认布局。

列表页的名称已在导航中显示时，可以省掉内容区的 `page-head`，让 `toolbar search-toolbar` 紧接在导航后面。为搜索框保留 `label`，需要时用 `visually-hidden` 隐藏视觉重复。卡片和控件默认同为 8px 圆角；需要区分时单独覆盖 `--radius-card`。

默认配色为黑白灰，支持浅色和深色外观。首页「配色」可选柔紫，选择保存在本机。新页面无需额外属性即可使用黑白灰；可在 `<html>` 上添加 `data-ui-theme="plum"` 启用原有柔紫配色，添加 `data-theme="dark"` 启用深色外观，两者可组合。

需要自定义配色时，修改 `src/tokens.css`，或在自己的样式中覆盖变量：

```css
:root {
  --primary: #536f81;
  --bg: #f2f5f7;
  --radius-control: 8px;
  --section-gap: 24px;
  --card-padding: 20px;
}
```

### 已有项目 / Vue / React

引入 CSS 后使用相应组件类；在组件挂载后调用 `mountSpacingControl({root, storageKey})`，卸载时调用返回对象的 `destroy()`。不要求 Vue 或 React，不会注册全局路由，也不接管业务数据。

这个工具不是通用 HTML 页面生成器：现有页面要使用这些变量或组件类才能应用对应规则。对任意陌生网站不会自动判断所有布局。

## 不再逐页补间距

用 `.ui-stack` 管相邻区块之间的距离，用 `.panel` 管卡片内部留白，用 `.config-form` 管字段行距。**同一处距离只由一层负责**，不要再给子标题或表单加同方向的 margin/padding。

```html
<section class="panel ui-stack" style="--stack-gap:8px">
  <h2>拟人状态与背景</h2>
  <p class="status" role="status" aria-live="polite"></p>
  <form class="config-form" style="--form-gap:8px">
    <label>状态说明<input></label>
  </form>
</section>
```

以上结构放在 `.ui-app` 内并加载 `src/styles.css` 即可使用：
- 空 `.status` 脱离布局，不留下高度或额外的 grid/flex gap；节点保留，写入文字后恢复正常布局。清空时用 `textContent = ''`，不要填空格占位。不要给它添加 `hidden` 或 `aria-hidden`。屏幕阅读器的播报仍需在目标组合上验证。
- 确实需要固定反馈位置时加 `data-reserve-space`，这是明确的预留，而非所有页面默认留空行。
- 表单本身不增加横向缩进；表单同时是 `.panel` 时保留卡片内边距。标题作为表单子项时，不再叠加默认标题 margin。
- `.ui-stack` 下普通 `.section` 不再加上下 padding；卡片的内部留白仍保留。间距控制器支持这条规则，旧页面不使用 `.ui-stack` 时保持原行为。

可操作示例：[间距与字体检查](examples/layout-check.html)。它包含长错误提示、清空恢复以及 14/16/18 px 的同文对照。

### 字体：先查实际字形，再改样式

Kit 使用系统字体，不附带商业字体。`.ui-app` 禁止合成缺失的粗体；需要全界面常规字重时加 `data-font-weight="regular"`，不会强行更换字体。需要粗体的项目应提供真实对应字重。

接入自有字体时，检查授权、字体文件加载、`@font-face` 字重和字符覆盖。只看到 `font-family` 或 `document.fonts.ready` 不能证明每个字符都用了指定字体。

`npm run test:browser` 除原有交互外，还检查 320/390/430/1280 px 的标题与字段对齐、空提示不留 gap、错误出现和清除、间距工具覆盖，并输出实际渲染字体。390 px 使用 2 倍像素密度；可设置 `SCREENSHOT_DIR` 保存截图。

在自己的 Chromium / Playwright 检查里复用：

```js
import {inspectRenderedText} from './scripts/render-audit.mjs';
const result = await inspectRenderedText(page, ['#title', '#description']);
console.log(result); // 声明字体、字号、字重，以及实际使用的字体和字形数量
```

选择器应唯一匹配含文字的元素。实际字体列表仍不能单独证明每个字形都存在；缺字方框也可能计入字形数量，必须查看截图。该工具只诊断，不修改页面，不把系统字体混用自动判为错误：系统字体栈中中文与西文字体不同可能是预期行为；自带完整字体的项目应断言实际字体符合自己的要求。工具依赖 Chromium 的调试接口，不作为页面运行时依赖。

验收顺序：先检查 CSS 的空间归属和字体声明，再运行浏览器测量、查看截图，最后在目标设备核对显示缩放与细笔画。若字形来源正确但小字号仍显得断细或不均，先对照字号；若希望降低宋体横竖笔画本身的对比，再选择合适的字体。不要用阴影、描边或非标准抗锯齿属性作为统一修复。

## 独立间距脚本

下载仓库 `browser/perrin-spacing.user.js`，通过脚本管理器安装，或在页面末尾加载它：

```html
<script src="./browser/perrin-spacing.user.js"></script>
```

脚本管理器默认匹配 perrin.love 与本机 5174 端口；用于其他域名时自行修改头部 `@match`。普通 `<script>` 引入不受 `@match` 限制。**模块版本和独立版本二选一，避免重复挂载。**

右下角「间距」可调基础间距、区块间距、卡片内边距、网格间隔、按钮间隔及表单行间隔。修改即时预览；保存后刷新保留；取消返回上次保存值；恢复默认会移除覆盖及本机保存。

独立脚本控制台 API：

```js
PerrinSpacing.open();
PerrinSpacing.set({unit: 4, section: 24, card: 20, grid: 16, controls: 8, form: 16});
PerrinSpacing.get();
PerrinSpacing.save();
PerrinSpacing.reset();   // 清除保存，恢复网站自身样式
PerrinSpacing.destroy(); // 移除面板和覆盖，保留已保存值
```

ES 模块返回对象提供同样的方法。参数只接受有限数值并限制范围；编辑器使用 Shadow DOM 隔离界面，页面覆盖限定在传入根元素。不给服务器发送配置。站点 CSP 需允许同源 JS、CSS 及工具生成的内联样式。脚本执行前需有 `document.body`，适合放在页面末尾或组件挂载后运行。

## 可选浏览器验证

普通构建和 `npm test` 无需 Playwright。若要自行运行完整交互验证，临时安装浏览器测试工具：

```bash
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run dev
# 另开终端
npm run test:browser
```

覆盖 1440 / 820 / 390 px 下的页面切换、筛选、主题、设置保存/取消、间距预览/持久化/重置、纯文本消息输入和最小页面接入；阻止外部请求及非 GET 请求。GitHub CI 运行无依赖的测试与构建，浏览器检查在本地单独运行。

## 边界与许可

这是页面模板和外观工具，不包含 QQ、模型、记忆数据库、账号权限或外卖接口。接入真实功能时需自行实现后端鉴权、接口和保存确认。未附带原项目商业字体、私有资源或真实用户数据。

MIT 许可，见 [LICENSE](LICENSE)。

## 已确认的中性表单与早期设计参考

- `examples/approved-layout.html`：按用户修改后的 Figma 桌面/手机稿实现，不改变既有模板。
- `examples/material-layout.html`：2026-11-11 用户确认的中性表单定稿，后续复用以此为准；字号、留白、圆角和对齐规则见 [定稿说明](docs/neutral-layout.md)。此版从 Material 3 交互模式演进，参考 [Material 3 色彩角色](https://m3.material.io/m3/pages/color-roles?s=m3) 和 [官方输入框说明](https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md)。采用原生 HTML/CSS，没有安装官方组件库。
- 两页局部使用 OFL 字体子集，许可及覆盖范围见 `src/assets/README.md`。正文可编辑，提示可显示/清除，不向后端发送数据。

### 中性主题与可调预览

黑白灰已是 Kit 默认配色，间距编辑器同步使用当前配色。若需定稿表单的浅色外观、4 px 圆角及留白预设，在 `styles.css` 后加载 `src/neutral.css`，并给 `body` 添加 `data-ui-theme="neutral"`。

`examples/material-layout.html` 已接入此主题和 Kit 间距编辑器。右下角「间距」可调整桌面留白，保存仅作用于此预览的浏览器存储，取消和恢复默认沿用 Kit 的行为；手机保持响应式默认间距。字体预览通过字号选择框切换，不再重复三段样例。
