# dsh-mobile-adapt · DeepSeek Harness 手机端界面适配插件

让 DeepSeek Harness 的 Web 界面在**手机（窄屏 ≤767px）**上可正常使用：
三栏桌面布局变成「抽屉式侧边栏 + 全宽会话区」，设置面板等桌面组件在手机上也能完整浏览。

> 纯客户端 DOM/CSS 实现，不依赖宿主新接口（`inject: []` + `ctx.effect`），
> 兼容旧版 DSH（rc.2 时代，与 @captain1275/dsh-web-ui-all 0.3.1 全家桶同代）。
> 桌面和平板（≥768px）完全不受影响。

## 功能

- **抽屉式侧边栏**：手机上三栏网格压成单栏，侧边栏变为从左侧滑出的抽屉
  - 左上角浮动 ☰ 按钮打开；点遮罩 / ESC / 会话或导航项自动收起
  - 打开抽屉时自动把侧边栏从「图标窄条」切换成完整文字版
- **会话区独占全宽**：中心列铺满屏幕，输入框侧边距收窄，更贴合单手操作
- **会话标题避让**：标题左移让出 ☰ 按钮空间（精确匹配头部，不误伤按钮组）
- **设置面板可用**：DSH 的设置面板是侧边栏内的两列桌面布局，手机上改为
  **全屏 + 上下堆叠 + 可滚动**，表单行全宽显示
- **隐藏桌面专属组件**：aionui 右侧面板（列 + 拖拽把手）在手机上隐藏

## 安装

本插件是标准 dsh bundle 插件。**源码即产物**（`lib/client.js` 手写，无需构建），
可直接作为 `file:` 依赖安装到 DSH profile：

```sh
# 1. 把本仓库目录放到任意位置，然后在 profile 目录安装：
cd ~/.dsh/profiles/desktop
pnpm add file:/path/to/dsh-mobile-adapt
# 或 npm install file:/path/to/dsh-mobile-adapt

# 2. 把插件加入 profile 的 dsh.profile.bundles（package.json）：
#    "dsh": { "profile": { "bundles": [..., "dsh-mobile-adapt"] } }

# 3. 重启 DSH 的 web（插件 bundle 在启动时合成）
```

> 若发布到 npm / GitHub，也可用 `dsh plugin --profile <name> add dsh-mobile-adapt`
> 或 `pnpm add dsh-mobile-adapt` 安装。

## 使用

- 手机浏览器打开 DSH Web 界面（≤767px 自动生效）
- 左上角 ☰：打开/关闭侧边栏抽屉
- 点抽屉里的会话或导航项：自动收起抽屉并跳转
- 点「设置」：设置面板在抽屉内展开（或全屏表单），可滚动浏览
- 桌面 / 平板宽度：布局与未安装时完全一致

## 结构

```
package.json          # 包定义：dsh.bundle.patch + dsh.client (inject: [], platform: web)
cordis.patch.yml      # 挂载 entry：dsh-mobile-adapt
lib/index.js          # node half（空实现，满足 bundle 插件契约）
lib/client.js         # 全部逻辑：样式注入 + 抽屉/标题/设置适配
```

## 已知限制

- 抽屉宽度固定 `min(78vw, 300px)`，不支持拖动调整
- 设置面板内个别下拉弹层在窄屏下可能略有溢出（不影响使用）
- 键盘弹出时的输入框适配依赖浏览器默认行为，未做额外处理

## License

MIT
