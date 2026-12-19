# Perks4Vish

**Live demo:** https://perks4vish.vercel.app

A gamified benefits wallet prototype. Perks4Vish combines a
multi-purse benefits wallet with a healthy-habits game, built
on one thesis: benefit dollars get used, and healthy actions
repeat, when progress is visible and rewarding.

Full product document: [PRODUCT.md](PRODUCT.md)

## What it does

**Wallet**
- Four benefit purses (Healthy Meals, Commuter Pass, Wellness
  Rewards, Holiday Gift Card) with remaining balances, eligible
  items, and expiry dates with days-left warnings
- Transactions with approved/declined status and plain-language
  decline reasons (alcohol is not eligible for Healthy Meals)
- Insights: spending-by-category donut, balance-by-purse bar,
  expiring-soon callout for balances at risk

**Healthy habits game**
- Log miles, sleep, food, water, annual checkup, and flu shot
- Pixel character with cosmetics, streaks, and a weekly miles chart
- Costume rewards with trivia as the reward, never a quiz:
  Caveman Outfit at 50 miles, Knight Costume for annual
  checkup + flu shot ("armor maintenance")
- Nine collectible pets, popularity-priced from Frog to Dragon.
  Pick a pet, earn its egg by completing that pet's own task
  (log sleep 5 nights for a Bunny egg), then hatch it by
  walking miles. Alt colors come from a second egg, shiny
  from a third egg hatched at double miles. Each species' egg
  has its own pattern and colors.

## Why

Benefits platforms lose users to forgetting, confusion, and
silent expiration. Perks4Vish attacks all three: expiry
callouts, eligibility chips, decline reasons, and a collection
loop that gives every healthy habit a job. Sleep, food, and
water earn eggs; miles hatch them; preventive care unlocks
compound rewards. No habit is a dead-end stat.

## Product decisions

Trivia is shown as the reward when a milestone unlocks. It is
never a quiz.

Each pet's egg is earned by that pet's own habit task, named
in days or nights, never as a bare action count. Walking miles
hatches the egg. An alt color comes from earning and hatching
a second egg of that species. A shiny comes from a third egg,
at double the task days and double the hatch miles.

Only one egg can be the active target at a time. Switching
targets keeps the progress already counted. Past habit history
does not fill in a new target.

Knight Costume requires an annual checkup and a flu shot.
Both must be done.

Declined transactions stay on the list, with the reason they
were declined.

A purse is flagged when money is still in it and the expiry
date is close, so a balance at risk is visible before it
expires.

## What is mocked

This prototype uses seed data only. There are no accounts, no
database, and no real money. Progress is saved in the browser
with localStorage. Habit logging is manual. Seed dates for
purses, transactions, and habit history are relative to today.

## Run locally

```bash
npm install
npm run dev
```

## Credit

Built with Next.js and TypeScript, using Cursor/Grok Build as
the AI pair. Product design, data model, and product decisions
are mine.
