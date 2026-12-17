# Perks4Vish

Perks4Vish is a gamified benefits-wallet prototype. It shows a few benefit purses, what they can buy, and when they expire, then turns healthy habits into a small pet game.

Each purse has a remaining balance, eligible items, and an expiry. Approved purchases feed the spending insights. You pick one pet and earn its egg by logging healthy habits, one action per habit each day. Walking miles hatches that egg. A second egg of the same pet is the alt color, and a third is the shiny, hatched at double miles.

## Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The wallet is the home page, and the character, pets, and cosmetics are at `/character`.

```bash
npm run build
npm start
```

## Prototype

This is a prototype with seed data stored in the browser. It does not connect to a benefits provider, and it is not a production wallet.
