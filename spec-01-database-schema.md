# 01 — Database Schema

Target: Vercel Postgres, accessed via Prisma or Drizzle. Every table (except `users`/`accounts`) is scoped to `user_id` — enforce `WHERE user_id = :current_user` on every query.

## users

| field | type | notes |
| :---- | :---- | :---- |
| id | uuid | primary key |
| email | text | unique |
| password\_hash | text | bcrypt/argon2, null if signed up via Google/GitHub only |
| name | text | optional display name |
| created\_at | timestamp |  |

## accounts

Links OAuth identities to a user (standard Auth.js adapter table).

| field | type | notes |
| :---- | :---- | :---- |
| user\_id | uuid | FK → users |
| provider | text | "google", "github", "credentials" |
| provider\_account\_id | text | ID from the provider |

## categories

User-editable replacement for the artifact's hardcoded category list.

| field | type | notes |
| :---- | :---- | :---- |
| id | uuid | primary key |
| user\_id | uuid | FK → users |
| key | text | slug, unique per user |
| label | text | display name |
| color | text | hex color, user-pickable |
| sort\_order | int | controls dropdown ordering |
| archived | boolean | soft-delete — keeps historical entries intact if a category is retired |

Unique constraint: `(user_id, key)`.

## category\_details

Each category can optionally have its own sub-list (generalized version of the artifact's fixed `skills` / `vision` detail lists).

| field | type | notes |
| :---- | :---- | :---- |
| id | uuid | primary key |
| category\_id | uuid | FK → categories |
| value | text | sub-item label |
| sort\_order | int |  |
| archived | boolean | soft-delete |

## day\_entries

One row per (user, date, slot, task\_index).

| field | type | notes |
| :---- | :---- | :---- |
| user\_id | uuid | FK → users |
| date | date | YYYY-MM-DD |
| slot | text | e.g. "09:30" |
| task\_index | int | 1, 2, or 3 (supports splitting a slot across tasks) |
| activity | text | free text |
| category\_id | uuid | FK → categories, nullable |
| detail\_id | uuid | FK → category\_details, nullable — only valid when the chosen category has sub-list items |

Unique constraint: `(user_id, date, slot, task_index)`.

## day\_lists

Numbered list fields, scoped per user per day: plan (top 10 priorities), gratitude, proud, ask.

| field | type | notes |
| :---- | :---- | :---- |
| user\_id | uuid | FK → users |
| date | date |  |
| field\_name | text | plan, gratitude, proud, ask |
| idx | int | list position |
| value | text |  |

Unique constraint: `(user_id, date, field_name, idx)`.

## day\_text

Free-text fields, scoped per user per day: listen, progress, improve, affirmations.

| field | type | notes |
| :---- | :---- | :---- |
| user\_id | uuid | FK → users |
| date | date |  |
| field\_name | text | listen, progress, improve, affirmations |
| value | text |  |

## day\_food

Food plan, scoped per user per day.

| field | type |
| :---- | :---- |
| user\_id | uuid |
| date | date |
| breakfast / lunch / dinner / snack1 / snack2 / snack3 / water | text |

## month\_goals

"Goals of the Month" list, scoped per user per calendar month (YYYY-MM), shared across all days in that month for that user. New months seed from that user's previous month values (sticky default).

| field | type | notes |
| :---- | :---- | :---- |
| user\_id | uuid | FK → users |
| month | text | YYYY-MM |
| idx | int | list position |
| value | text |  |
| done | boolean | checkbox state |

## Implementation Notes

- All timestamps/dates stored in UTC or a fixed user timezone (decide before building — the original artifact uses browser-local dates).  
- Migrations should run via the ORM's migration tool (Prisma Migrate or Drizzle Kit) against Vercel Postgres.

