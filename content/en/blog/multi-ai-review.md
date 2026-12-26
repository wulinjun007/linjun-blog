---
title: "A multi-AI consult: independent proposals first, then cross-review"
description: "Give several AIs the same problem: independent proposals, then cross-review, and I arbitrate. The review step found every proposal’s shared blind spot."
published: "2026-12-16"
kicker: "AI WORKFLOW"
coverTitle: "Three rounds of a multi-AI consult"
tone: "slate"
readTime: "6 min read"
isNew: false
access: "free"
tags:
  - "AI workflow"
  - "Method"
---

## Round one: nobody sees anybody

Send the same structured prompt to several models and have each produce a proposal in isolation, with none of them seeing the others. The point is not more proposals; it is that each one carries its own angle instead of converging from the start.

## Round two: review only the disagreements

I condense the proposals into summaries, name where they disagree, and pack that into a single review prompt dispatched in parallel so they review each other. In practice this is where the value is: the reviewers surface the blind spot the proposals shared—the thing everyone missed in round one.

## Final call: disagreements belong to a person

Whatever still disagrees after round two is mine to arbitrate. The AIs lay out the options and the arguments; the decision and its consequences stay with a human.

## The rate-limit lesson: serial, and write as you go

Several models in parallel is not unlimited concurrency. I have had research sub-agents hit a rate limit at two concurrent runs and finish several hundred seconds later without having written a single file. The rule since: go serial when you can, and require writing to files as the work happens rather than dumping everything at the end.
