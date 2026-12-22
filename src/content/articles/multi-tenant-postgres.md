---
title: Multi-tenancy in Postgres without losing your mind
date: 2026-10-28
excerpt: Shared tables, a tenant_id column, and row-level security get you surprisingly far. Here's the setup I reach for first and when I'd outgrow it.
tags: [SaaS, PostgreSQL, Architecture]
draft: true
---

Every SaaS product eventually has to answer one question: **how do we keep one customer's data away from another's?** There are three common answers — a database per tenant, a schema per tenant, or shared tables with a `tenant_id` column. For most early-stage products I default to the last one.

## Why shared tables first

Shared tables are the cheapest option to operate. Migrations run once, connection pools stay small, and analytics across customers is a single query. The risk is obvious: a forgotten `WHERE tenant_id = ?` leaks data.

That's where row-level security comes in.

```sql
alter table invoices enable row level security;

create policy tenant_isolation on invoices
  using (tenant_id = current_setting('app.tenant_id')::uuid);
```

Set `app.tenant_id` at the start of every request and Postgres enforces isolation for you — even when application code gets it wrong.

## What to watch out for

- **Indexes.** Lead composite indexes with `tenant_id`. Almost every query filters by it.
- **Background jobs.** Workers don't have a request context. Make setting the tenant an explicit, required step.
- **Noisy neighbours.** One huge customer can dominate a shared table. Monitor per-tenant row counts early.

## When to move on

If a customer needs data residency in a specific region, or contractually demands physical isolation, a dedicated database becomes worth the operational cost. Until then, shared tables plus RLS is a boring, reliable choice — and boring is exactly what you want from your data layer.
