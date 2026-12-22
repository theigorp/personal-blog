---
title: Code reviews that actually help
date: 2026-07-02
excerpt: A few habits that turned code review on my teams from a bottleneck into one of the best places to learn.
tags: [Engineering, Teams]
draft: true
---

Code review can be the most valuable hour of a team's day or the most frustrating. The difference is rarely the tooling — it's a handful of habits.

## Keep pull requests small

A 2,000-line PR gets a rubber stamp. A 200-line PR gets a real review. If a change is big, split it: refactor first, behaviour change second.

## Say what kind of comment it is

Prefixes remove a lot of ambiguity:

| Prefix | Meaning |
| --- | --- |
| `nit:` | Optional, style or taste |
| `question:` | I want to understand, not change |
| `blocking:` | Must be addressed before merge |

## Review the design, not just the diff

The most useful comments are about the shape of the change: *Is this the right place for this logic? What happens when this fails?* Linters can catch the formatting.

## Approve with suggestions

Trust your teammates. If the remaining comments are small, approve and let the author decide. Speed matters, and so does the signal that you trust each other.
