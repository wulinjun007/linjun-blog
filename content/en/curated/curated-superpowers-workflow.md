---
title: "Reading notes: Superpowers turns AI coding from ad-hoc prompts into a workflow"
description: "An MIT-licensed skills framework makes software development a sequence: clarify the problem, plan, cut tasks to 2–5 minutes, then review in two passes."
published: "2026-12-18"
subtab: "ai-workflow"
subtabLabel: "AI workflows"
kicker: "AI · CURATED"
coverTitle: "Align first, then build"
tone: "mint"
readTime: "5 min read"
isNew: true
access: "free"
sourceUrl: "https://github.com/obra/superpowers"
sourceName: "GitHub · obra/superpowers"
whyRead: "It turns “align before building, spec before code” into an installable process instead of a slogan."
forWho: "People already using AI daily for code or prototypes who want that collaboration to become a repeatable process."
tags:
  - "AI workflows"
---

## A process, not a suggestion

The repository chains a set of skills into an enforced workflow: Socratic requirement clarification first, then a plan, tasks cut into 2–5 minute pieces, then sub-agents executing them one by one. A session hook triggers it automatically at the start, so it constrains the process rather than relying on anyone’s memory.

## Two review passes

Code review happens in two steps: compliance with the spec first, code quality second. It matches what I found running multi-AI reviews—separating “built the right thing” from “built it well” loses less.

## The same idea as spec-driven development

It covers the whole software lifecycle, but its core move—letting AI and the human align on what to build before any code—is the same idea behind spec-driven development.

## How I use it

No need to adopt the whole thing. I borrow three moves: ask the requirements into the open before building, cut tasks down to a few minutes each, and split review into “spec” and “quality.” Those three hold in any AI tool.
