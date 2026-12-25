# blog-tobeai — 黄一度的 AI-native 组织实践（www.tobeai.cc）

Hexo 8 + Butterfly 主题的源工程。线上站点 https://www.tobeai.cc （裸域 https://tobeai.cc 打开同一个站；旧地址 https://blog.tobeai.cc 仍可访问，未做跳转）。部署方式（2026-12-25 Kelvin 拍板 D-261）：仓库存源码，Cloudflare Pages 在 git push 后构建发布。

## 线上链路

| 环节 | 事实 |
|---|---|
| 域名 | `www.tobeai.cc`（主）、`tobeai.cc`（裸域）、`blog.tobeai.cc`（旧地址）三条 CNAME → `kelvinhbk-github-io.pages.dev`（proxied，裸域由 Cloudflare 自动 flatten），均为 Pages 项目的自定义域；Hexo `url` 与页面 canonical 指向 www |
| Cloudflare | Pages 项目 `kelvinhbk-github-io`，账户 ID `73924102698199be981ba4f4c88cc246`，source=github |
| 构建 | 命令 `npm ci && npm run build`，输出目录 `public`，production/preview 环境变量 `NODE_VERSION=26`（与 Studio 本机一致） |
| GitHub 仓 | `kelvinhbk/kelvinhbk.github.io`（public）。main 存源码；分支 `legacy-generated` 停在原先纯产物的最后一次提交，仅供回看 |
| 触发 | push 到 main 即触发构建与发布；不在本机 deploy |

## 品牌文案真相源（改文案先读这里）

- `~/projects/content_gen/context/brand.md`、`profile.md`：定位、命名、简介、语气。站点标题、标语、SEO 描述、关于页均**逐字**取自该处。
- `~/projects/content_gen/account-setup/profile.md`：账号简介定稿；侧栏作者卡的短简介取自其“简短版”两行。
- `~/projects/content_gen/context/brand-guidelines.md`：色板与视觉规则（纸感底 `#F5F5F2`、近黑 `#171714`、唯一强调橙 `#E4542D`；禁蓝紫渐变、光球、玻璃卡片）。
- 边界：不补写未经 Kelvin 确认的资历、客户、效果数字、联系方式与站外链接。

对应位置：站名/标语/SEO 描述在 `_config.yml` 的 Site 段；关于页在 `source/about/index.md`；侧栏短简介在 `_config.butterfly.yml` 的 `aside.card_author.description`。

## 工程约定

- 包管理器只用 npm。`npm ci && npm run build` 产出 `public/`（已在删除 node_modules 的零缓存条件下演练通过）。
- 写文章：`npx hexo new "标题"`，文件落在 `source/_posts/`。本地预览：`npm run server -- -p 4000`（仅本机自测；给 Kelvin 的预览链接一律走 9999 固定服务）。
- 主题覆盖配置写在根目录 `_config.butterfly.yml`（从主题 `_config.yml` 复制而来，CRLF 行尾，建议用脚本按键改值）；站点配置在 `_config.yml`；`node_modules/hexo-theme-butterfly` 只读。
- 图片：`source/img/home-banner.png`（按品牌色板绘制的首页头图，不含文字）、`avatar-brand.png` 与 `favicon.png`（取自 `content_gen/account-setup/assets` 的品牌备用头像 AN 字标）。未使用真人数字肖像；要换成真人头像需 Kelvin 明确说。
- 本地搜索：`hexo-generator-search` 输出 `/search.xml`，主题 `search.use: local_search`。
- 站点不开评论、不接访问量统计（不蒜子已关），不外联 jsDelivr。

## 已知坑

- **`CDN.third_party_provider` 只认 `local / jsdelivr / unpkg / cdnjs / custom`**。填 `npmmirror` 不报错，但第三方库链接全部变空（Font Awesome 图标整组消失）；`local` 需要 theme 包自带 `source/pluginsSrc/`，npm 包不带。国内可用的写法是 `custom` + `custom_format: https://registry.npmmirror.com/${name}/${version}/files/${min_file}`（版本号前没有 @），已实测 CSS 与 4 个字体文件 200。
- hexo-pagination 3.x 在零文章时不产出首页和归档页，`scripts/empty-site-fallback.js` 负责兜底（含侧栏作者卡会链接到的标签/分类空页）；删除后根路径会 404。
- `source/404.md`（`type: 404`，Butterfly 自带模板）不可删：Cloudflare Pages 在站点没有顶层 `404.html` 时按单页应用处理，任何未知路径都会返回 200 加首页内容（软 404）。
- 零文章期菜单只放 首页/归档/关于；标签、分类菜单项等有文章后再加。
- `_config.yml` 的 `theme` 填主题名 `butterfly`，不是包名 `hexo-theme-butterfly`（填错不报错，只出一串 `WARN No layout`）。
- `npx hexo <命令>` 若只打印帮助且退出码为 0，查 `package.json` 是否带 `"hexo": {…}` 字段；判定生成成功看 `public/index.html`，别信退出码。
- tobeai.cc 其余主机名走泛解析 `*.tobeai.cc`（灰云 AAAA → 家庭 elio），除已登记的三条 Pages CNAME 外不要为该域新建显式 DNS 记录。
- 改 DNS 不用 Studio 的 Cloudflare 登录令牌（只有 Pages 权限，加自定义域会停在 pending「CNAME record not set」）；用 elio `~/.config/wg-sync/env` 的 CF 令牌，Studio 免密 SSH `elio@192.168.5.5` 读取，取法照 `~/AgentOS/brain/system/scripts/capture-dns-sync.sh`，值不落屏不落盘。本机解析器会短时缓存旧结果，验证用 `curl --resolve 主机:443:<边缘IP>` 绕过并多查几个公共解析器。
- Cloudflare 凭证只存在 Studio 钥匙串（service=cloudflare-wrangler，account=kelvin），任何值都不写入仓库。

## 遗留事项

- `kelvinhbk.github.io` 的 GitHub Pages 站点仍是启用状态（legacy 构建，取 main 分支）。main 改存源码后它会原样发布源码目录，无秘密泄露但观感混乱；是否关闭待 Kelvin 决定。
- 首页头图、头像只做了资源回读，未经视觉模型复核。

## 交接

- 2026-12-24：原源工程判定遗失（线上无文章、无内容损失），按 Hexo 8.1.2 + Fluid 1.9.9 重建；搭了四套主题的同内容对比预览。
- 2026-12-25：Kelvin 拍板换 Butterfly、仓库存源码由 Pages 构建、文案用黄一度品牌文案。完成主题切换、文案替换、构建配置迁移，仓库 main 改存源码。
- 2026-12-25：Kelvin 指令「网址变成 www.tobeai.cc，同时 tobeai.cc 访问也一样」：新增两条 CNAME、Pages 两个自定义域 active、canonical 改 www，三个域名回读一致。
