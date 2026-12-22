---
title: The case for a boring tech stack
date: 2026-09-14
excerpt: Innovation tokens are real, and most SaaS products should spend them on the product — not the infrastructure.
tags: [Engineering, SaaS]
draft: true
---

There's a well-known idea that every team gets a small number of **innovation tokens**. Each new, unproven technology you adopt spends one. Spend them all on infrastructure and there are none left for the thing customers actually pay for.

## What "boring" means to me

Boring doesn't mean old. It means *well understood*:

1. The failure modes are documented somewhere other than a GitHub issue from last week.
2. You can hire people who already know it.
3. When it breaks at 2 a.m., Stack Overflow has answers.

For a typical SaaS product that looks like a relational database, a single deployable backend, a mainstream frontend framework, and a managed queue. Nothing exotic.

## Where I do spend tokens

> Spend novelty where it creates a visible difference for users.

If real-time collaboration is your differentiator, it's worth investing in CRDTs. If it's not, a refresh button is fine for now.

## The quiet benefit

A boring stack makes onboarding fast, incidents short, and estimates more honest. That compounds. Two years in, the team that chose boring is usually shipping faster than the team that chose interesting.
