# Eligibility House Finder

A visitor enters income, monthly debts, down payment and rate. The site shows their estimated max home price and the homes that fit it.

## Files
- `index.html`, `styles.css`: the page and its look
- `app.js`: price range math and home matching
- `config.js`: settings (tax rate, insurance, lender limits, listings address)
- `data/sample-homes.json`: sample homes used until the IDX feed is connected

## Check it
- `node test.js` runs the math checks
- `python3 -m http.server 8000` then open http://localhost:8000

## Connecting the IDX feed
Set `listingsUrl` in `config.js` to the helper that returns homes in the same shape as `data/sample-homes.json`. If the feed fails, the site falls back to the sample homes.

## WordPress version
`wordpress/checker-block.html` is the same price checker as one paste-in block for a WordPress "Custom HTML" block. Put a Shortcode block under it with the Showcase IDX hotsheet shortcode to show listings.
