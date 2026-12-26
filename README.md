# LINJUN · 吴林骏的个人博客与作品集

基于 [wekobear/personal-blog-template](https://github.com/wekobear/personal-blog-template)（MIT）1:1 复刻：布局、字体、配色、插画、动画与交互保持原样，只把示例作者与示例内容换成吴林骏的真实经历、项目、作品与知识库。中英文界面、深浅主题、文章目录、站内搜索和 RSS 均已接好，内容存放在 Markdown 和 JSON 文件中。

![桌面端首页预览](docs/home.webp)

[浅色文章页](docs/writing.webp) · [手机首页](docs/mobile.webp) · [写作指南](CONTENT_GUIDE.md)

## 本地预览

需要 Node.js 22.18 以上（推荐 24）。在项目根目录执行：

```sh
npm ci
npm run dev
```

打开 [localhost:3000](http://localhost:3000)。点击右上角的 **EN** 查看英文版，页脚可以切换主题，按 ⌘ K 或 Ctrl K 搜索。

预览静态成品（与线上完全一致）：

```sh
npm run build
npm run preview
```

## 修改内容

| 要改的内容 | 从这里开始 |
| --- | --- |
| 站名、作者、邮箱和 GitHub | [content/profile.json](content/profile.json) |
| 简介、首页关键词、精选顺序、关于页经历和联系方式文案 | [lib/site-config.ts](lib/site-config.ts) |
| 头像与网站图标 | 替换 [assets/avatar.jpg](assets/avatar.jpg)，保持正方形 JPG |
| 文章与精读笔记 | [content/blog](content/blog) 和 [content/curated](content/curated) |
| 作品与模型笔记 | [content/projects.json](content/projects.json) 和 [content/models.json](content/models.json) |
| 英文内容 | [content/en](content/en)，译文沿用相同的文件名 |
| 文章封面插画 | [public/ink](public/ink)，文件名与文章 slug 对应 |

`author` 留空时使用站名署名。没有 GitHub 主页时把 `github` 留空，有主页则填写完整的 HTTPS 链接。

首页与文章页优先展示 `FEATURED_SLUGS` 中列出的文章，设为 `[]` 就会按发布日期选择。作品菜单跟随作品列表自动更新。新文章默认使用几何图案封面；需要使用 `public/ink` 里的插画时，把文章 slug 加进 `ILLUSTRATED_SLUGS`。

## 构建与发布

本项目构建为纯静态网站，`npm run build` 会把完整站点输出到 `out/`，可以部署到 GitHub Pages、Cloudflare Pages、Netlify 或任意静态托管。

**线上地址**：[wulinjun007.github.io/linjun-blog](https://wulinjun007.github.io/linjun-blog/)。`main` 分支保存源码，静态成品发布在 `gh-pages` 分支，GitHub Pages 从该分支提供站点。发布新内容：

```sh
scripts/publish-gh-pages.sh
```

脚本先执行发布检查，再把 `out/` 提交到 `gh-pages` 并推送，一两分钟后线上更新。如果想要「推送即自动部署」，把 [docs/github-pages-workflow.yml](docs/github-pages-workflow.yml) 移到 `.github/workflows/pages.yml`（向该目录写入文件需要 GitHub 令牌具备 `workflow` 权限），并在仓库的 Pages 设置里把来源改为 GitHub Actions。

本地构建时把 `.env.local`（其他托管平台则在构建前设置同名环境变量）里的两个值改成最终地址：

```dotenv
# 站点的完整来源，只填协议和域名
NEXT_PUBLIC_SITE_URL=https://your-domain.com
# 仅在子路径托管时填写，例如 GitHub Pages 项目站 /your-repo；根域名留空
NEXT_PUBLIC_BASE_PATH=
```

```sh
npm run release:check
npm run preview
```

第一步依次执行内容检查、类型检查、回归测试和生产构建；第二步在本地启动生产版本的预览。`out/` 目录连同其中的 `.nojekyll` 一起发布即可（GitHub Pages 需要它来保留 `_next/` 目录）。

站点会生成 [RSS](http://localhost:3000/rss.xml)、[站点地图](http://localhost:3000/sitemap.xml) 和 [文本索引](http://localhost:3000/llms.txt)。更新文章或域名后重新构建。

## 与原模板的差异

设计层面没有改动。为了让模板能以纯静态网站交付，做了下面这些工程层面的调整：

- **构建方式**：`next.config.ts` 改为 `output: "export"`，并支持可选的 `NEXT_PUBLIC_BASE_PATH`；`robots.ts`、`sitemap.ts` 增加了静态导出所需的声明。
- **仅服务端可用的接口**：移除了 `/api/health`、`/api/search`、`lib/db.ts` 与 Neon 依赖。站内搜索本来就在浏览器端基于 `search-index.json` 完成，功能不受影响。
- **组件内文字**：约 30 行，全部是话题标签、页面导语、插画标注这类示例作者的文案，以及公开资源路径对 base path 的支持。样式表、星球首屏、线稿动效、头像动效、导航与阅读器的代码与原版逐字节一致。
- **子路径部署**：部署在 `/仓库名` 这类子路径下时，公开资源、页面图标和两处读取 `location.pathname` 的判断（英文页标题同步、首页头像点击）会按 `NEXT_PUBLIC_BASE_PATH` 换算；根路径部署时这段换算是空操作。
- **`localized-pages.css`**：新增一条规则，让很长的邮箱地址在窄屏上可以断行。

## English quick start

Run `npm ci` followed by `npm run dev` with Node.js 24, or `npm run build` and `npm run preview` to serve the static export in `out/`. Set `NEXT_PUBLIC_SITE_URL` (and `NEXT_PUBLIC_BASE_PATH` for sub-path hosting) before the final build, then run `npm run release:check`. Content lives in `content/` with Chinese as the default and English translations under `content/en/` using the same file names.

## License

[MIT](LICENSE) · Based on [wekobear/personal-blog-template](https://github.com/wekobear/personal-blog-template). Dependencies retain their own licenses.
