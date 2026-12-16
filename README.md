# Eligibility House Finder

An agent tool for USDA loans, served by GitHub Pages:
- **USDA eligibility check** for one address (Census geocoder + USDA ineligible-area map)
- **Bulk USDA check** for a pasted list of up to 300 addresses, with "Copy results" for Google Sheets
- **USDA price checker**: 29% housing / 41% total debt limits, 1% upfront fee added to the loan, 0.35% yearly fee, tax and insurance
- **Live listings**: the Showcase IDX search from asacoxhomes.com shown in a window (`?agenttool=1`), with the website header and footer hidden by `usda-badge.js`

## Files
- `index.html`, `styles.css`: the page and its look
- `app.js`: USDA price math, single and bulk USDA checks
- `config.js`: settings (tax rate, insurance, USDA limits and fees, USDA map addresses)

## Check it
- `node test.js` runs the math checks
- `python3 -m http.server 8000` then open http://localhost:8000

## WordPress version
`wordpress/checker-block.html` is the same price checker as one paste-in block for a WordPress "Custom HTML" block. Put a Shortcode block under it with the Showcase IDX hotsheet shortcode to show listings.

## USDA badge for Showcase listings
`usda-badge.js` (served by GitHub Pages, loaded on WordPress with one script tag) adds a green "USDA ELIGIBLE AREA" ribbon to Showcase IDX search cards and a badge on listing pages when the address is in a USDA eligible area (Census geocoder + USDA ineligible-area map). Paste it into a site-wide footer code spot (Elementor Custom Code or WPCode). Results are cached in the visitor's browser for 30 days. When the page is shown inside the agent tool with `?agenttool=1`, it also hides the site header, footer, accessibility button and the "Ask about USDA" button. Normal visitors see no change.

Home rules (agent tool only): every Showcase listing search gets `property_type: Single Family Residence`, `min_price: 125000`, `max_price: 324700` (USDA Direct area loan limit for Lake, Geauga, Ashtabula and most Ohio counties, effective 2-10-2026), `max_sqft: 2200` and `max_acres: 10` (see `RULES` at the top of `usda-badge.js`). Each USDA eligible card is then checked against the listing details and hidden if it has an in-ground pool (or a private pool that isn't above ground), is a mobile or manufactured home, or is described as a working farm or fixer upper. The reason is stored on the card as `data-home-why` and shown on the listing page.
