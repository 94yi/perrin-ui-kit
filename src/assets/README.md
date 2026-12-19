# 对照页字体
preview-sans.woff2 来自 Noto Sans CJK SC Regular，许可见 preview-sans-OFL.txt（SIL OFL 1.1）。仅两份新示例加载，其他页面保持系统字体。
来源：https://github.com/notofonts/noto-cjk/blob/main/Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Regular.otf
使用 fonttools pyftsubset 按两份 HTML、共用交互脚本、间距编辑器和 ASCII 生成，不修改字形。覆盖演示文字；新增字符可能回退系统字体，生产接入需补齐字库。

主模板的黑白界面沿用系统字体；没有中文字体的环境才回退到 `demo-cjk-fallback.woff2`。该文件按主模板及交互脚本用字从 LXGW WenKai Lite Regular 取子集，原始[项目](https://github.com/lxgw/LxgwWenKai-Lite)与 OFL 许可见 `demo-cjk-OFL.txt`。可复用 token 与其他业务页面不会自动加载它。

主题编辑器的 studio-sans.woff2、studio-kai.woff2 分别来自上述 Noto Sans CJK SC 与 LXGW WenKai Lite，沿用对应 OFL 许可，仅包含示例所用字符。图标 icon-colorblock-{wink,spoon,skewer}.webp 与 guga-{hello,point,cheer}.webp 为用户提供的六张彩色透明素材的无损版本，仅用于本项目示例展示，不属于代码 MIT 授权。请勿随主题另行分发。
