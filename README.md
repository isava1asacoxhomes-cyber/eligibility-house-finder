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

## USDA badge for Showcase listings
`usda-badge.js` (served by GitHub Pages, loaded on WordPress with one script tag) adds a green "USDA ELIGIBLE AREA" ribbon to Showcase IDX search cards and a badge on listing pages when the address is in a USDA eligible area (Census geocoder + USDA ineligible-area map). Paste it into a site-wide footer code spot (Elementor Custom Code or WPCode). Results are cached in the visitor's browser for 30 days.
