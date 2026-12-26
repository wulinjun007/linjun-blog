# 添加一篇文章

在 `content/blog/` 新建 `my-note.md`，复制下面的结构。文件名会成为链接的一部分，建议用小写英文字母、数字和短横线。发布后改文件名会改变文章地址。

```markdown
---
title: "文章标题"
description: "一到两句话的摘要，会显示在列表、搜索结果和订阅源里。"
published: "2026-12-26"
kicker: "RETRO"
coverTitle: "封面标题"
tone: "ink"
readTime: "5 分钟"
isNew: true
access: "free"
tags:
  - "游戏交互"
---

## 第一个小节

正文从一个二级标题开始。

## 第二个小节

每个小节都会进入页面右侧的目录。
```

运行 `npm run dev`，打开 `http://localhost:3000/blog/my-note`。线上站点在重新构建后收录新文章。

## 字段怎么用

- 必填字段是 `title`、`description`、`published` 和 `access`。日期按 `YYYY-MM-DD` 写，使用引号。列表按日期倒序排列，未来日期不会自动隐藏文章。
- 页面会生成一级标题。正文从 `##` 开始，二级和三级标题会进入目录。标题中含有冒号和空格时，请用引号包住完整字段值。
- `tone` 控制默认封面的配色，可选 `ink`、`sage`、`mint`、`slate`、`sand`。还可填写 `coverTitle`、`kicker`、`readTime` 和 `tags`。
- 英文版放在 `content/en/blog/`，文件名相同。没有译文时显示中文原文。两种语言的 `access` 必须一致，发布日期以中文文件为准。
- 想让新文章出现在首页的叠层画廊里，把它的 slug 加进 `lib/site-config.ts` 的 `FEATURED_SLUGS`。

## 自定义封面

新文章默认使用几何图案。需要自定义封面时，把两张约 2:1 的 WebP 放进 `public/ink/`，例如 `my-note.webp` 和 `my-note-sm.webp`，再把 `my-note` 加进 `lib/site-config.ts` 的 `ILLUSTRATED_SLUGS`。如果想让画廊里显示插画名称，在 `components/v2/V2PracticeWorks.tsx` 的 `COVER_ART` 里补一行标注。

## 精读笔记、作品与模型笔记

在 `content/curated/` 新建一篇，填好标题、摘要和正文，再填分类 `subtab`、原文链接 `sourceUrl` 和来源名称 `sourceName`。可用 `whyRead` 和 `forWho` 说明推荐理由。可选的 `subtab` 在 `lib/site-config.ts` 的 `CURATED_SUBTABS` 里定义，目前是 `game-ux`、`hmi`、`portfolio`、`ai-workflow`。译文放在 `content/en/curated/`。

作品和模型笔记分别在 `content/projects.json` 与 `content/models.json`。作品的 `category` 可选 `case`、`product` 或 `experiment`。没有内容时填写 `[]`。英文文件在 `content/en/`。作品网址 `url` 可以指向以 `/` 开头的站内路径或完整的 HTTPS 地址（外部地址需同时设置 `"external": true`），`repoUrl` 使用 HTTPS 地址。

## 公开内容与试读

普通文章使用 `access: free`。要演示试读，在文章头部写 `access: pro`，在公开段落下方单独放一行 `<!-- pro-only -->`。这个标记必须恰好出现一次。环境变量 `NEXT_PUBLIC_ENABLE_PRO` 只控制提示，没有支付或登录解锁流程。

**公开仓库里的 Markdown 原文人人可见。** 请把草稿和不宜公开的内容留在仓库之外。在职项目的数据与未上线信息，发布前先确认可以公开的范围。

## 发布前

运行 `npm run release:check`。用页面上的中英文切换检查标题和内容，再用 ⌘ K 或 Ctrl K 搜索文章标题。搜索索引包含标题、摘要、标签等公开信息，不包含完整正文。
