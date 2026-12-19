# Perks4Vish product document

Perks4Vish is a prototype of a gamified benefits wallet. It
combines a multi-purse benefits wallet with a healthy-habits
game. I saw this benefits-rewards model inside an employer
deployment. Perks4Vish prototypes the engagement layer: making
remaining balances, expiry, eligibility, and healthy-habit
progress visible enough that the next useful action is obvious.

The thesis is that benefit dollars get used, and healthy
actions repeat, when progress is visible and rewarding.

This is a prototype with seed data. It has no users, revenue,
or shipped AI features.

## Wallet model

The wallet has four benefit purses. Each purse shows the
amount issued, the remaining balance, a used-percent meter,
eligible items, and an expiry date.

| Purse | Issued | Remaining in the seed | Expires | Eligible items |
| --- | ---: | ---: | --- | --- |
| Healthy Meals | $250 | $186.40 | 30 days from today | groceries, prepared meals, produce, dairy |
| Commuter Pass | $120 | $42 | 75 days from today | bus fare, train fare, rideshare, bike share |
| Wellness Rewards | $75 | $0 | 180 days from today | gym membership, fitness classes, sports equipment |
| Holiday Gift Card | $100 | $50 | 240 days from today | retail, dining, entertainment |

The dashboard header shows the combined remaining balance
across those purses. In the seed that total is $278.40.

A purse is flagged when it still has a balance and expires
within 30 days. The card then shows the expiry date and the
days left. Insights also list those at-risk balances.

Recent transactions stay on the wallet, newest first. Each
row shows the merchant, item, purse, time, amount, and
whether it was approved or declined. A declined transaction
stays visible with a plain-language reason. The seed includes
one decline: a craft beer six-pack at Corner Bodega, with the
reason "Alcohol is not an eligible item for Healthy Meals."

Insights summarize the same seed:

- A spending-by-category donut built from approved
  transactions only. Declined amounts are left out.
- A callout for each purse that still has money and expires
  within 30 days.
- A balance-by-purse bar of remaining balances.

The prototype does not let a reviewer spend from a purse or
add a new transaction. Balances and the transaction list are
seed data.

## Habits and character

The wallet page has a Log activity form for six habits:

- Miles walked
- Sleep hours
- Food logs
- Water intake
- Annual checkup
- Flu shot

Miles, sleep, food, and water take an amount. One log may
not exceed 30 miles, 16 hours of sleep, 10 food logs, or 20
glasses of water. The amount must be greater than zero.
Annual checkup and flu shot are one-time: the form shows
status and a Mark done action, and a completed item cannot
be logged again.

Seed totals at the start of the demo:

- 32 miles
- 46 hours of sleep
- 8 food logs
- 18 glasses of water
- annual checkup completed
- flu shot not yet logged

The seed habit history covers miles and sleep on dates
relative to today. New logs are dated today.

The character is a pixel figure named Vish. The seed shows
level 4 and a 6 day streak, with the line "any healthy
habit, today counts." Those two numbers are seed display
values. Logging a habit does not recompute them.

Cosmetics use slots for shirt, pants, shoes, hat, costume,
and background. Starter items are Plain Shirt, Plain Pants,
and Trail Sneakers. Unlocked rewards can be equipped on the
character page. A worn costume can hide other slots: Knight
hides shirt, pants, and hat; Caveman hides shirt and pants,
and the hat stays. Tapping a hidden item removes the costume
and equips that item.

A weekly miles chart on the wallet page sums miles logged
on each of the last seven days, including today.

## Habit rewards

When a milestone is reached, the prototype shows the unlocked
item and a trivia note. The trivia is the reward display. It
is never a quiz.

| Reward | Unlock condition | Seed state |
| --- | --- | --- |
| Commuter Cap | 40 hours of sleep | Already unlocked (46 hours) |
| Sunrise Backdrop | Annual checkup | Already unlocked |
| Caveman Outfit | 50 miles walked | Locked; 18 miles remain |
| Knight Costume | Annual checkup and flu shot | Locked until the flu shot is logged |

Knight Costume is a compound reward. The annual checkup
alone is not enough. The flu shot alone is not enough. Both
must be complete. The unlock note calls this armor
maintenance.

## Pet and egg collection

There are nine pets. Each has a tier and a hatch-mile cost
for the base egg. The character page presents them from Frog
to Dragon.

| Pet | Tier | Earn task | Base hatch miles |
| --- | --- | --- | ---: |
| Frog | Common | Walk at least 1 mile on 5 days | 5 |
| Bunny | Common | Log sleep on 5 nights | 8 |
| Pig | Common | Log food on 5 days | 12 |
| Parrot | Rare | Log water on 10 days | 18 |
| Cat | Rare | Sleep 7+ hours on 10 nights | 25 |
| Eagle | Rare | Walk 3+ miles on 10 days | 40 |
| Dog | Epic | Walk 2+ miles on 20 days | 60 |
| Horse | Epic | Log sleep, food, and water on 15 days | 85 |
| Dragon | Legendary | Log miles, sleep, food, and water on 30 days, and complete annual checkup and flu shot once each | 120 |

A day counts once, using that day's total across logs. The
task is named in days or nights, not as a bare action count.

The loop for one egg:

1. Choose that pet as the single active target.
2. Complete the pet's task on enough distinct days to earn
   the egg.
3. Walk the hatch miles for that egg.
4. The pet, or that color variant, is then owned and can be
   equipped.

Variant rules:

- Base color uses the task days and hatch miles in the table.
- Alt color requires a second egg of the same species. It
  repeats the same task for the same number of days, then
  hatches at the same miles as the base egg. Alt is available
  only after the base color has hatched.
- Shiny requires a third egg. The task days double, and the
  hatch miles double. Shiny is available only after the alt
  color has hatched.

Only one egg target is active at a time. A log advances the
active target only. After the egg is earned, only miles
walked advance the hatch. Switching targets keeps each egg's
counted days and hatch miles. Past habit history does not
retroactively fill a newly chosen target.

Dragon is the exception on the one-time habits: annual
checkup and flu shot need to appear once in the log history.
They do not need to be repeated on each of the 30 days.

Each species' egg has its own pattern and colors. The
incubator shows the current target, whether it is still
earning days or hatching miles, and a progress meter.

Seed collection state: Frog is already owned and equipped in
its base color. Bunny is the active target, with sleep
already counted on 2 of 5 nights so the earn loop is visible
before a new log. The other pets start unowned, with no egg
progress.

## Demo state

Wallet balances, transactions, and expiry dates are computed
from seed data. Purse expiry is a number of days after today.
Transaction times and seed habit logs are a number of days
before today. If the saved habit log is still the original
seed set, those log dates are shifted onto the current day
when the demo loads.

Demo progress is saved in the browser with localStorage.
There is no account and no server database.

Reset demo restores the seed wallet activity, habit totals,
cosmetics, and pet collection, and puts the seed dates back
onto today.

## Mocked and out of scope

- Seed data only. No real benefits provider, card network,
  or employer roster.
- No accounts, login, or database.
- No real money movement, checkout, or top-up.
- Habit logging is manual. There is no device, wearable, or
  claims feed.
- Transactions and purse balances do not change when habits
  are logged.
- The displayed level and streak are seed values, not a live
  scoring system.
- No users, revenue, production metrics, or shipped AI
  features.

## Testable use cases

A reviewer can run these in the live demo at
https://perks4vish.vercel.app, or in a local `npm run dev`
session. Use Reset demo first if the browser already has
saved progress.

1. On Wallet, confirm the combined balance is $278.40, Healthy
   Meals shows a days-left warning, and the Corner Bodega
   transaction is declined with the alcohol reason still
   visible.
2. In Insights, confirm the spending donut, the Healthy Meals
   expiry callout, and the balance-by-purse bar.
3. Log sleep. The Bunny egg line should move from 2 of 5
   nights to 3 of 5 nights.
4. Open Character, confirm Bunny is the incubator target, and
   switch the target to Pig. Bunny's counted nights should
   still be there when Bunny is selected again. Pig should
   start at 0 days, even though the seed already includes
   earlier habit totals.
5. Log enough miles to pass 50 total miles. Caveman Outfit
   should unlock, and the trivia should appear as the reward.
   There should be no quiz.
6. Mark the flu shot done. Knight Costume should unlock
   because the annual checkup is already complete, and the
   trivia should appear. The checkup alone, before this step,
   should not have unlocked the Knight Costume.
7. Reset demo and confirm the seed totals, Frog ownership,
   and Bunny's 2 of 5 nights return.
