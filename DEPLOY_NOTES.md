# Updated graduation list

This folder contains the original site files with the eligibility list refreshed from the supplied 2025 graduands workbook.

- `data.js` includes all 441 unique index numbers, names and programmes from the workbook. It does not copy phone numbers, dates of birth or gender.
- Existing class classifications are retained for 417 records already on the site. The 24 newly listed records use the workbook's qualification label.
- The existing QR file has no QR code for those 24 newly listed records. Their printed slips now say to contact the gown desk instead of showing an empty scan area.
- The welcome loader remains visible for 5 seconds. Checking a number searches the list directly; there are no SMS/email codes or external authentication services.

Upload `index.html`, `script.js`, `style.css`, `data.js` and `qr.js` to the Vercel project root and redeploy. The graduate index and names are included in browser-delivered JavaScript so the page can perform a direct lookup without a server or sign-in.
