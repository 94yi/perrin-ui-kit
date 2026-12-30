# Perrin UI Kit

独立的控制台前端工具包：**可运行的页面模板 + 可复用样式变量与组件 + 间距控制脚本**。

无需原 Companion/Perrin 工作区，不调用其后端。无需构建框架或运行时第三方依赖，使用系统字体，可复制到自己的项目中使用。

## 为新项目配一套主题

从控制台进入 **主题编辑器**，或打开 [studio.html](studio.html)。执行 `npm run build` 后还可单独复制 `dist/Perrin-UI-Kit.html`，用浏览器直接打开，无需服务器。仅这个单文件版支持离线双击打开。

- **配色**：八套浅色（湖蓝、墨灰、藤紫、蔷薇、雾蓝、暮光、陶红、紫菀）与四套深色（莓果、石墨、夜鸢、夜色）。点色块或填写六位 HEX，分别设主色、页面背景、卡片底色、正文、辅助文字与边框。按钮前景在黑白中自动选择；对比度提示只覆盖面板列出的常用文字组合。
- **字体**：正文 14–22、页面标题 20–38、区块标题 16–30、辅助文字 12–18 px；行高 1.35–2.1、标题字重 400–700。字体缺少某个字重时不合成假粗体。本机字体按名称引用，对方设备也要安装。也可选本地 TTF、OTF、WOFF、WOFF2 文件临时预览，不上传，不持久保存。导出后将有权使用的字体文件按 CSS 中的 `theme-font.扩展名` 命名，放在同一目录。
- **间距**：基础单位按 1、2、3、4、6、8 倍生成间距阶梯。分开调整区块、卡片内外、表单行与按钮间距，控件最小高度为 44 px。卡片、控件圆角单独设置。
- **图标**：六枚彩色小像（眨眼、勺子、糖葫芦、挥手、指向、欢呼）只切换示例站的标签页与品牌图，不随主题 CSS 导出。它们不在 MIT 许可范围内，公开部署前换成自己有权分发的素材。

用组件、长文、表单检查修改后的效果。保存仅恢复本浏览器的编辑器设置；恢复默认后需要再次保存才会覆盖原设置。控制台的配色、桌面间距工具独立保留。

导出 `perrin-theme.css` 后，放在基础样式之后。直接使用变量的项目不必引入编辑器：

```html
<link rel="stylesheet" href="./src/styles.css">
<link rel="stylesheet" href="./perrin-theme.css">
<main class="ui-app"><article class="panel"><h1>我的页面</h1><p>示例正文</p></article></main>
```

代码生成主题：从 `./src/theme.js` 或包入口 `perrin-ui-kit/theme` 导入 `tokens`、`palette` 和 `themeCSS`。例如 `themeCSS({...palette('night'), 'body-size':17, 'grid-gap':20})`。数值不带单位；颜色用六位 HEX。旧间距工具启用时，其桌面覆盖优先。

## 运行与构建

需要 Node.js 22 或更新版本。完整截图验收使用 Linux x64 环境，Windows 可在 WSL2 中运行。浏览器中使用已构建的页面无需 Node.js。

```bash
git clone https://github.com/94yi/perrin-ui-kit.git
cd perrin-ui-kit
npm ci
npm run dev
```

打开 **http://127.0.0.1:5174/**。`PORT=5175 npm run dev` 可更换端口。

```bash
npm test           # 资源引用、独立脚本和预览服务器检查
npm run build      # 单元测试、打包、界面验收，通过后保留 dist/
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
| `tests/` | 构建、服务边界、截图与交互检查 |

示例消息、资料均为虚构演示内容；设置只保存在浏览器。消息输入按纯文本渲染，不执行输入的 HTML。

## 对话和界面文案怎么写

直接答用户问的事。一句话已经说清，就不换个说法再讲一遍，也不把建议或追问当作固定结尾。下面是判断方法，不是回复模板：

- **分清提过什么、确定了什么。** 用户刚聊过深色模式，接着问“改间距会影响配色吗？”，答“不会，间距和配色分开设置”。不用假定用户已经选了深色，也不用先确认他喜欢哪种配色。
- **缺的信息会改变答案，才问。** 用户说“把这个调小一点”，但没指明是字号还是间距，此时问清要调哪项；如果已经点明字号，就不用再确认一遍。
- **状态写实际结果。** 本机写入成功，写“已保存在本机”。写入失败但原因未知，就说设置没保存，不断言权限被拒绝。按钮写动作，反馈写结果，不加客套话。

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

## 复制 Agent 指令

在主题编辑器中选择配色、字体和间距，点击「复制 Agent 提示词」。内容包括 [14 项验收要求](docs/agent.md) 与当前主题 CSS。剪贴板不可用时显示可选择的全文。离线单文件也支持此流程。修改规范请编辑 docs/agent.md，再运行构建并提交生成的 src/agent-guide.js。

## 自动化验收

在仓库根目录运行 `npm ci` 和 `npm run build`。后者也是 GitHub Actions 的验收入口。`npm run test:browser` 运行相同检查。只跑 `npm test` 或底层打包脚本生成的目录不能作为发布依据。部署任务须依赖本次构建退出码，不能仅检查 dist 是否存在。请勿并发写同一工作目录。

| 检查 | 范围 | 拦截条件 |
| --- | --- | --- |
| 构建与单测 | 本地引用、独立脚本、服务路径、主题导出、像素比较器 | 命令失败、文件缺失或断言失败 |
| 首页及主题编辑器 | 首屏 360×800、768×1024、1440×900，DPR 1 | 缺基准、尺寸不同、解码错误、任一 RGBA 像素变化 |
| 页面布局 | 两页初始状态的可见常用控件，复选框按可点击父标签计算，段落内联链接除外 | 热区外框小于 44×44 CSS px、页面横向溢出、页面脚本异常或资源 HTTP 错误 |
| 可访问性 | 两页初始状态与复制回退弹窗运行 axe 的 WCAG 2.0/2.1 A、AA 标签规则，12 套主题另查预览区颜色对比度 | 任一明确违规；不确定项需人工核实 |
| 交互 | 导航、筛选、主题、设置保存与取消、消息、间距持久化、表单对齐、字体、CSS 导出、单文件 12 主题复制及回退 | 断言失败或测试超时 |

在 artifacts/ui 查看 report.json 和实际截图。视觉不一致时同尺寸的基准副本以 .expected.png 结尾，变化像素在 .diff.png 中用红色标出。输出目录每次重建，失败时先留存证据。打包或启动失败看进程日志。通过仅覆盖表中项目，另需人工检查视觉焦点、软键盘、读屏、缩放与目标产品的业务状态。截图只覆盖两页默认主题的第一屏。

### 有意改版时

1. 先按常规构建，检查差异图、布局、主题和交互结果。确认变化确实来自预期改动。不要把失败重跑自动改成更新基准。
2. 在干净的 Linux x64 工作区运行 `npm run ui:update`。仅当非截图检查通过才写入 tests/screenshots。CI 中拒绝更新。锁文件固定 Chromium、字体和工具版本；迁移渲染环境时需重新审阅差异。
3. 检查六张基准图和 git diff，重新运行 `npm run build`。将基准与对应改动放在同一评审中。自动检测无法判断主动改动是否美观。

接入其他项目时复用 scripts/diff.mjs 的 compare 函数和 scripts/accept.mjs 中的测试结构，替换路由、就绪条件、数据、控件与业务断言。不要拿示例页面基准验收其他应用。浏览器测试只面向可信的本地测试构建。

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
