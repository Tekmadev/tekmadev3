# Ads

Source files for paid and organic ad images. Nothing here is served by the site.

## Webline feed ad (1080 x 1350)

Edit `webline-ad-v2.html`, then render it to a PNG:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --allow-file-access-from-files --window-size=1080,1350 --force-device-scale-factor=1 --virtual-time-budget=9000 --screenshot="$PWD/docs/ads/webline-ad-v2.png" "file://$PWD/docs/ads/webline-ad-v2.html"
```

Never edit the PNG by hand, and re-render it every time the HTML changes. The grep gate cannot read images, so check the new PNG by eye.

## Every claim has to stay true

Updated for Tekmadev 3.5 on 2026-11-27. The canon wording is in `docs/3.5/PLAN.md` section 3. Three earlier owner rules are reversed: the payment-plan closer (2026-09-12), the old delivery line in words (2026-09-29), and the rule that hid Fixible's ownership (2026-09-29).

- **Price**: read the live price in Admin, Pricing first, and say CAD. Webline is one payment, in full: "$997 CAD, one payment." Show the required Webline Care price beside it: "Then $77 CAD a month for hosting and care, starting 30 days after you buy." (prices as of 2026-11-26).
- **Payments**: no payment plan of any kind is named, offered or hinted at. No per-payment amount and no pay-later provider.
- **Refund**: "Approve the design concept, or get a full refund." That is the real term (one free revision round, and the build fee is non-refundable once the concept is approved). Do not shorten it to "love it or your money back".
- **Delivery time**: never a number of days. Say "Live as soon as your onboarding is finished." (the fallback line until the owner decides D1 and D2, see `config/webline-delivery.ts`).
- **No crossed-out price.** A strikethrough says we used to charge it. Any market price ("other companies charge X") needs a source the owner can show, or it stays out.
- **Proof line**: it is about Fixible and matches the About page and the Fixible case study. Say plainly that it is our own repair shop. Never call it a client. Use only the claim the spec allows: calls every day with $0 in ads, through Google and AI search, and customers say ChatGPT and Gemini sent them. Do not add client numbers we cannot back.
- **Results**: no guarantee of results in any wording. A headline says what the site is built for ("Built to be found on Google and AI search."), never an outcome every buyer gets: no one can promise a ranking or a recommendation from an AI assistant. The 2026-11-27 render replaced "Found on Google. Recommended by AI." for that reason.
- **Scarcity**: only print "N builds a month" if the business will really stop at N.
