---
title: "Retrospective of an IP merge event: list states and events in a matrix first"
description: "A merge-style mini-game reads as one page of rules, yet ten conflicting interpretations surfaced. A state-by-event matrix let me settle each one."
published: "2026-12-08"
kicker: "RETRO"
coverTitle: "The state-and-event matrix"
tone: "ink"
readTime: "5 min read"
isNew: true
access: "free"
tags:
  - "Game UX"
  - "Retrospective"
---

## One page of rules, several versions of the truth

A merge-style mini-game reads as one page of rules: attempts, rewards, an end condition. Put the design doc, the review notes, and the real record side by side, though, and the same question returns several answers—for instance, does “first try free” mean the first ever, or the first each day. In that retrospective I counted ten conflicts of this kind.

## Draw states and events as one table

The method is plain: events across the top (enter, merge, claim, disconnect, day rollover), states down the side (not started, in progress, settled, error). Each cell answers two questions—what the player sees, and what happens to the data. The cells you cannot answer are where things break after launch.

## Exceptions deserve more writing than happy paths

Reconnects, duplicate claims, a save wiped by mistake: on a main-flow diagram these are usually blank. The matrix forces a defined outcome for each one—a fallback, a recovery, or a straight message. In that retrospective I added proposals for exception and idempotency rules, including protection against accidental save deletion.

## A retrospective is a record, not a verdict

Once the interpretations are settled, write them into the rules table and reuse it for the next event of the same kind. Whoever takes over starts from the same sheet.
