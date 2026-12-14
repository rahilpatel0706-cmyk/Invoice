# Jigar Enterprise — Order Book, Masters, GST Invoice & Registers

## WaterPro quotations — latest addition

**Approved scope:** a separate **Menu → WaterPro Quotations** entry and separate history. The original quotation, transport invoice, GST invoice, proforma, order book and register workflows remain unchanged. Existing documents are not rebranded or moved.

### What is included
- WaterPro-only logo in the quotation, taken from the supplied official website and embedded directly into the HTML for offline printing.
- Address: Sethia Building, Relief Rd, Old City, Zaveriwad, Kalupur, Ahmedabad, Gujarat 380001.
- Contact: Rahil Patel · +91 94085 00184 · waterprotanks@gmail.com · waterprotanks.in.
- The existing business name/GSTIN and bank/UPI details from **Company & GST Settings**, as requested. The legal business/account name remains visible; the Hitech and Hitesh logos do not appear on WaterPro quotations.
- Automatic suggested `WP/Q/{FY}/001` numbering, editable quotation number/date/validity, customer details, product lines, unit rates, quantities, HSN and selectable GST rates. Final quotation numbers have a separate case-insensitive unique database index to prevent accidental duplicates.
- WPWT-24L, WPWT-35L, WPWT-60L and WPWT-100L model suggestions. Prices, HSN codes, delivery, freight, payment and warranty terms are **not invented or prefilled**; enter the agreed values. New lines start at 18% GST, matching the existing quotation default; verify the applicable rate before sending.
- Gujarat place of supply uses CGST/SGST; other states use IGST (the WaterPro supplier address is Gujarat). Rates are tax-exclusive. Freight/packing is a **text term only**, not an additional calculated charge; add a separately priced line if it must be included in the total.
- Product entry works as stacked cards on phones. Preview/Print uses the browser Print / Save as PDF dialog. WhatsApp opens a prewritten message; it does **not** automatically attach a PDF—save and attach the PDF separately.
- Owner can create/edit/delete. Staff can view, print and open the WhatsApp message, but cannot mutate records. Both UI and server API enforce write restrictions.
- Separate `waterpro_quotations` storage and separate demo/cache keys. No changes to stock, GST sales totals, purchases or legacy quotations. New WaterPro customer details are reusable within this module; existing central customers are available as suggestions without rewriting them.
- Saved quotations retain a snapshot of their WaterPro contacts and legal/payment details. Changes to company settings affect new WaterPro quotations, not already-saved ones.

### Deploy WaterPro on the existing upgraded installation
1. Back up the current site and Supabase database. The local rollback package is `jigar-invoice-before-waterpro.zip`.
2. Run **`waterpro-migration.sql`** in the same Supabase project. It adds only the WaterPro table/indexes/trigger/RLS and requires the existing upgrade's `je_set_updated_at()` helper. You do not need to rerun the older backfills for this addition.
3. Deploy the updated `index.html` and add **`backend/api/waterpro-quotations.js`** beside the existing routes, using the existing `_upgrade.js` helper and server-only environment variables.
4. Hard-refresh, sign in as owner, open Menu → WaterPro Quotations, wait for history to load, and create a test quotation. Check GSTIN/payment details, logo, contact information and PDF before sending a real quote. Test staff access too.
5. For a first-time installation, the cumulative `supabase-migration.sql` / `backend/schema.sql` also contains the WaterPro table; follow the main deployment instructions below.

The static preview uses **Interactive Preview** browser storage, not your production database. A failed API save is not reported as successful or queued for later; the draft stays open for retry. Live deployment, live SQL execution and physical-device/printer testing have not been performed here.

**Source references:** https://waterprotanks.in/ · https://waterprotanks.in/contact · https://waterprotanks.in/assets/images/waterpro-logo-480.webp . Logo asset is preserved in `assets/waterpro-logo.png` in the source workspace and embedded by `build.py`. No runtime website fetch is required.

**Validation:** `node test-waterpro.js` covers UI save/edit/reload/delete, tax calculation, branding isolation, history filtering, saved settings snapshots, staff access and a mocked server-route test for authentication, validation, totals and duplicate handling. Existing regressions also pass. These are automated DOM/mocked API tests, not a live Supabase migration test.


## Included in this version

- **Order Book** built into the existing app: customer, product/details, HSN, quantity, UOM, rate, GST%, order date, expected dispatch, transport, destination and manufacturing notes.
- **Statuses:** Ordered → In Manufacturing → Ready to Dispatch → Dispatched. Delivered and Cancelled are also available.
- **Board and List views**, search, FY/status filters, Excel export, and quick status actions for the owner.
- **Sales Register:** every saved **formal GST invoice** appears automatically—no duplicate sales entry. Search by invoice/customer/GSTIN/place/order, filter by FY or date range, view filtered taxable/CGST/SGST/IGST/net totals, open the original invoice, print the listed register, or export it to Excel. Transport invoices, quotations and proformas are excluded.
- **Buying / Purchase Register:** owner-entered **bill-wise** supplier records with supplier/GSTIN/mobile, supplier bill number/date, taxable value, CGST, SGST, IGST, bill total and notes. Supplier details are suggested from earlier entries. The total follows taxable + GST until manually adjusted for other charges, cess or round-off. Includes search, FY/date filters, totals, print and Excel export; staff have read-only view/print/export access.
- **Register boundaries:** purchase entries do not change stock, create payments, determine ITC eligibility, or upload to GST. Neither register files a return or connects to the GST portal; those decisions remain pending CA confirmation.
- **Make Invoice** from a ready/dispatched/delivered order: choose the formal GST invoice or the existing transport invoice. Create the other document later from the same order; saved documents link back to the order.
- **Formal GST Tax Invoice** using the supplied paper invoice’s details and the app’s polished layout:
  - invoice/challan/order numbers and dates, billed-to and consignee blocks, GSTIN/state/address/mobile
  - HSN/SAC, quantity, UOM, rate, discount, taxable value, item-wise CGST/SGST or IGST
  - mixed-rate tax summary, round-off, net amount, amount in words and remarks
  - payment/transport/vehicle/supply/LR details, optional e-way-bill/IRN fields
  - company GSTIN/PAN/Udyam, bank details, UPI QR, certification, editable terms and authorised signatory
- **Collapsible side navigation:** click **Menu** in the top bar to open a grouped side list for the order book, customer directory, document creation/history, settings and sign-out. It closes after selection and works on desktop and phone screens.
- **Central Customer Directory & 360° details:** save billing, contact/email and optional different shipping/consignee details once. Search any detail or linked order/invoice number, then open full billing/shipping/dispatch/notes and linked document history. The shared directory prefills orders, GST invoices, transport invoices and quotation customer suggestions.
- **Transport customer correction:** selecting a different saved customer in a new or edited transport invoice now replaces the linked mobile, city, address, GSTIN, transport and destination fields. Blank details on the newly selected customer clear stale values; typing an unmatched name does not erase manually entered information. Invoice numbers, products and totals are unaffected.
- **Central Product Directory:** save product name, specification, make, HSN/SAC, UOM, default rate and GST% once. Select the product in transport invoices, GST invoices, orders, quotations or proformas to autofill applicable fields. Search, owner editing and listed/all Excel exports are included.
- **Excel product import:** upload `.xlsx`, `.xls` or `.csv` from Product Directory. A single **Product Name** column is enough; detailed product exports and invoice **Products** columns are also accepted. Duplicate names are merged and existing master details are not overwritten.
- **Product recovery and deletion protection:** Rebuild from Documents saves products still found in orders, GST/transport invoices, quotations and proformas. Future transport deletions archive both customers and products before deleting any invoice.
- **Product-linked document viewer:** Product View lists each surviving linked order, GST invoice, transport invoice, quotation and proforma with its actual document number, date, customer and a View action. Historical references to documents no longer loaded are labelled separately and are not presented as clickable recoveries.
- **Consistent history action toolbars:** transport, GST, quotation and proforma histories use compact View / Edit / Print / WhatsApp actions with Delete inside an owner-only More menu. Buttons retain their original handlers and permissions, with intentional responsive layouts for smaller screens.
- **Focused transport history footer:** the bottom aggregate Total value summary is removed while the record count, Grand Total column and Min/Max amount filters remain available.
- **Phone-friendly Order Book and quotations:** order entry opens as a full-screen phone form with larger touch fields and a fixed Save/Cancel footer. Order and quotation products become labelled stacked cards with no sideways table scrolling. Order List and Quotation History become cards, and quotation previews gain a phone-only readable layout. Billing, GST, transport, proforma, desktop layouts and print documents are outside this mobile-only restyling.
- **Automatic A4 print fitting:** transport invoices and every selected formal GST copy calculate their print scale before the browser print dialog opens. Normal documents fit one page; exceptionally long documents stop at a 75% readability floor and may continue onto additional pages. Invoice content and totals are not removed.
- **Graphite Precision app theme:** dark graphite navigation, content surfaces, forms, tables, modals and history toolbars with a restrained cool accent and balanced business density. This is an app-chrome stylesheet only; invoice preview/print documents, calculations, data, permissions and transport behavior are unchanged.
- **Owner-only editing:** the owner can create/edit/delete/change status/save settings. Other authenticated users can view, search, export and print, with editing controls hidden/disabled and non-GET browser writes blocked.
- **GST print dialog:** choose any combination of **Original for buyer**, **Duplicate for transporter**, **Triplicate for accessee**, and **Extra copy**, with a quantity for each. The live preview and printed/PDF pages repeat the selected label on every copy.
- **Safe transport-invoice maintenance:** single, selected, or all transport invoices can be deleted together. Every named customer and product is automatically saved/updated in its master before the first invoice deletion; if archiving fails, no invoice is deleted. Deleted invoice numbers remain as customer/product legacy references.
- **Excel backups:** transport history offers Export Listed, Export Selected and **Export All Excel**. Customer Directory and GST history also offer listed/all Excel exports. Product lines are included in transport Excel backups.
- Existing **transport invoice, quotation and proforma layouts are retained**. Transport and formal GST printing add automatic A4 fitting without changing invoice content; `index.original.html` remains the untouched backup used for regression comparisons.

## Try it immediately

Open `index.html` in a browser. On local/preview hosts, the sign-in screen offers:

- **Owner Interactive Preview** — full access to sample data.
- **Read-only Staff Preview** — the same sample data with editing removed.

Preview data is stored only in that browser and never writes to the live Supabase project. The sample ready order reproduces the reference arithmetic: taxable **₹81,600 + CGST ₹7,344 + SGST ₹7,344 = ₹96,288**.

The normal Supabase sign-in remains the production path. If the authentication CDN is unavailable, the app shows an offline authentication message rather than failing silently; preview mode remains available for evaluation.

## Deploy to the existing app

1. Back up the deployed frontend, Vercel project and Supabase database.
2. Replace the deployed frontend with this `index.html`.
3. In Supabase SQL Editor, run the entire `backend/schema.sql` (also supplied separately as `jigar-supabase-migration.sql`) against the existing project. It is an additive migration containing the order, GST invoice, settings, **customers**, **products** and **purchase_register** structures, optional contact/email columns, indexes, triggers and safe customer/product backfills. It does not drop or truncate tables, delete legacy rows, or overwrite existing customer-master rows.
4. Copy all files in `backend/api/` into the existing Vercel project’s `api/` directory, including:
   - `orders.js`
   - `gst-invoices.js`
   - `customers.js`
   - `products.js`
   - `purchases.js`
   - `settings.js`
   - `_upgrade.js` (shared server-only helper)
5. Confirm these **server-only** Vercel environment variables exist:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - optionally `OWNER_EMAIL`; if set, it must match the owner email below.

   Never put the service-role key in `index.html`.
6. Deploy, sign in as the owner, and open **Settings → Save Company Settings** once. Add a test customer, create a test order, and test both invoice types and the print dialog before live billing.

The new browser screens call `/api/orders`, `/api/gst-invoices`, `/api/customers`, `/api/products`, `/api/purchases` and `/api/settings`. Existing `/api/invoices`, `/api/quotations` and `/api/proformas` routes are not replaced. The supplied new routes verify the bearer token and enforce the owner check for writes; they have not been run against your private Supabase project here.

### Supabase migration and previous-data safety

Run the SQL file as one migration in the **same Supabase project** used by the app. It does not move your old documents into a replacement table or change their original contents. Instead:

- existing `invoices`, `quotations` and `proformas` remain in place;
- existing `order_book`, `gst_invoices`, `app_settings`, `customers`, `products` and `purchase_register` rows remain in place;
- missing new columns/tables are added with `IF NOT EXISTS`;
- customer names found in GST invoices, orders and legacy documents are inserted into `customers` only when that normalized name is not already present;
- product names found in GST invoice/order JSON are inserted into `products` only when missing; the app’s Rebuild from Documents action also scans surviving transport invoices, quotations and proformas;
- the customer directory reads the original histories and shows them as linked records, so old details remain available from the customer profile;
- even before backfill, customers found only in existing documents appear as **Existing documents** in the directory; the owner can review/save them without changing the source documents;
- a legacy GSTIN that does not match the current 15-character format is retained in **Legacy GSTIN (review)** rather than silently discarded;
- the final SQL notices report row counts for the new tables and any legacy tables found.

The optional legacy backfill blocks use the original uploaded app’s `invoices`, `quotations` and `proformas` column names. They are skipped when a table is absent. Do not substitute a different database schema without checking those column names first. A normal Supabase backup before production migration is still recommended.

### Owner identity and legacy API hardening

The uploaded login code maps username **`jigar`** to **`jigarenterpries@gmail.com`**. That mapped email is the owner identity used by this upgrade. Every other authenticated email is treated as read-only. If the real owner email changes, update `OWNER_EMAIL` in `upgrade-core.js`, set the matching server `OWNER_EMAIL` value, and run `python3 build.py` again.

The frontend’s wrapped `apiFetch` blocks all non-GET writes for non-owner sessions, including the older modules. The supplied new API routes also check the owner on the server. For defence in depth, add the same two lines to the existing legacy `invoices`, `quotations` and `proformas` API handlers after their authentication check (adapt the import to their existing helper):

```js
const user = await requireUser(req);
if (req.method !== 'GET') assertOwner(user);
```

`assertOwner` is exported by `backend/api/_upgrade.js`. Do not expose the service-role key to the browser. Test staff permissions in a staging deployment before giving staff access to production data.

If the new backend routes are not deployed, existing production modules can continue to work, but the new production order/customer/GST screens cannot save to the server. Interactive Preview is for evaluation, not a live accounting database.

### If Product Save says “Invalid server response”

The screenshot’s message is a generic response-parser error, not proof of the exact live failure. It commonly happens when the browser receives an HTML 404/error page instead of JSON—for example, when `/api/products` or the updated frontend/API files have not been deployed together.

1. Deploy the updated `index.html`, `backend/api/products.js`, `backend/api/_upgrade.js`, and the other API files to the **same Vercel project** as the frontend.
2. Run the updated `backend/schema.sql` in the **same Supabase project** used by that deployment, then redeploy/restart the API.
3. In the browser’s developer tools → Network, retry the save and inspect the `POST /api/products` response. A JSON response with `status: "error"` contains the server’s actual message; an HTML response usually indicates a missing route, deployment rewrite, or host error.
4. This build changes the generic non-JSON message to include the HTTP status and a deployment hint. It does not claim to fix an uninspected live server. No live endpoint or private Supabase project was available for verification here.

## Daily workflow

1. Click **Menu → Customer Directory → New Customer** (owner): enter the customer once, including optional contact person/email. Untick **Same as billing customer** to store a different default consignee, shipping state, GSTIN and address.
2. Use the customer search for a name, mobile, email, GSTIN, billing/shipping address, order number or invoice number. Click **View Details** for the full profile and linked history; use **Edit** only when signed in as owner.
3. **Menu → Order Book → New Order**: select the saved customer or type a new one, then enter products, quantities, prices and date. Check optional GST/address/dispatch fields.
4. Move the order through **Ordered → In Manufacturing → Ready to Dispatch → Dispatched**. Delivered and Cancelled remain available as secondary statuses.
5. At **Ready to Dispatch**, click **Make Invoice** and choose **Formal GST Invoice** or **Transport Invoice**. The other can be created later from the same order.
6. On the formal invoice, check the customer/consignee, HSN, GST rates, place of supply, tax split, terms and dispatch details. Save only after checking the preview.
7. Use **GST Invoices** for formal documents and **Transport Docs** for the original transport document history. Staff can open history records and print them but cannot save changes.
8. Open **Menu → Sales Register** to review all saved formal GST sales. Use FY/from/to filters for a period, then Preview / Print or Export Listed Excel. View opens the original formal invoice; transport documents never enter this register.
9. Open **Menu → Buying Register → New Purchase Bill** as the owner. Enter one summary per supplier bill. Taxable + CGST + SGST + IGST fills the total automatically; edit the total when the supplier bill includes other charges, cess or round-off. Edit opens the same internal record ID, while supplier bill numbers remain editable. Staff can open entries only as read-only views.

### Product Master, autocomplete and recovery

1. Run the updated Supabase migration and deploy `backend/api/products.js` before using the Product Master or new deletion protection.
2. Open **Menu → Product Directory → Rebuild from Documents** as the owner. This saves products still present in orders, GST/transport invoices, quotations and proformas without overwriting existing master fields.
3. Use **New Product** to add a product manually. Save its name, specification, make, HSN/SAC, UOM, default rate and GST% once.
4. In any transport/GST/order/quotation/proforma product field, begin typing and select the suggestion. Applicable saved defaults are filled; quantity and document-specific values remain editable.
5. Use **Export Listed Excel / Export All Excel** in Product Directory for a separate product backup.
6. To load the requested Excel sheet, click **Import Excel** (owner only), choose the `.xlsx`, `.xls` or `.csv` file, review the confirmation count, and confirm. A sheet with one column headed **Product Name** (or **Product**, **Description**, **Item Name**) is sufficient. Optional columns are **Details / Specification**, **Make**, **HSN / SAC**, **UOM**, **Default Rate**, **GST %**, and **Notes**. All workbook sheets are read. Blank/unrecognised rows are skipped and reported.
7. The import also understands the app’s Product Master export and the **Products** cell in transport/GST/order Excel exports. Repeated product names are merged case-insensitively; missing details can be filled from another imported row, but existing saved master values are never overwritten. Check the imported names and defaults before using them on a live invoice.
8. Click **View** on any product to see its linked documents. Each surviving record shows the actual order/invoice/quotation/proforma number, date and customer; click **View →** to open the existing document preview or order record. A historical reference without a surviving loaded document is labelled separately and cannot be opened.

**Recovery limit:** Rebuild can recover a product only when a surviving document still contains it. If the already-deleted transport invoices were the only copies, the app cannot recreate those names from nothing. Check an earlier invoice Excel export, another document, or a Supabase backup/point-in-time recovery option. Do not restore a whole database over newer data without first checking a separate backup or having your database administrator review it.

Future transport deletion archives products automatically before deleting invoices, so this loss does not repeat for invoices deleted after this update.

### Transport invoice deletion and Excel backups

**Before deleting invoices, use Export All Excel if you want a separate invoice backup.** The app does not automatically attach or upload an Excel file; the browser downloads it to your device.

- **Transport Documents → Export Listed Excel** downloads the invoices currently shown by the search/FY/date/amount filters.
- **Export All Excel** downloads every transport invoice, ignoring those filters. Product lines and customer fields are included.
- Tick invoice checkboxes and use **Export Selected Excel** for only those invoices.
- **Customer Directory → Export Listed Excel / Export All Excel** downloads customer data for future reference. GST history has the same listed/all options.
- **Delete Selected** archives all named customers and products from the selected invoices, then deletes only those invoices.
- **Delete All** requires typing `DELETE ALL` and a final confirmation. It archives customers and products first, then deletes the transport invoices. Orders, Customer Master and Product Master records are not deleted.
- If customer or product archiving fails, the deletion stops before the first invoice DELETE request. A partial server failure during the deletion phase is reported invoice by invoice.

Deleting a transport invoice never means deleting the customer. To remove a customer intentionally, use the separate Customer Directory delete action.

### GST print / Save as PDF

1. Click **Print** beside a GST invoice, or **Print / Save PDF** in the GST form. The copy dialog opens instead of immediately printing.
2. Tick one or more copy types and enter quantities. For example, Original ×1 + Duplicate ×2 + Extra ×1 creates four labelled copy sections, each starting on a new printed page.
3. Check the preview and page count.
4. Click **Print Selected** for a physical printer, or **Save as PDF**. In the browser print window choose **Save as PDF** as the destination, then save the file. Use A4 and enable background graphics for the closest result.

Transport and GST documents run automatic A4 fitting before printing. Leave the browser’s scale at the normal 100% setting so it does not apply a second manual scale; the invoice handles fitting itself. The app cannot change operating-system printer-driver options such as the selected printer or browser headers/footers. Exceptionally long documents stop shrinking at 75% and may use additional pages to protect readability.

The dialog changes only the copy label on each generated copy; it does not alter the saved invoice’s tax amounts. Transport printing keeps its existing route with the addition of automatic fitting. Have your CA confirm the copy captions required for your records and customers.

## Tax behaviour

- GST% is selectable per item (0%, 5%, 12%, 18% and 28%).
- Place-of-supply state code equal to the supplier state code (default **24 / Gujarat**) produces **CGST + SGST**, each at half the selected item GST rate.
- A different place-of-supply state produces **IGST** at the full item rate.
- Automatic tax selection can be overridden in the form for a documented exception.
- Discount is applied before GST. Tax is rounded per line so printed lines reconcile with totals.
- Net amount is rounded to a whole rupee by default; the round-off checkbox can be disabled.
- GST invoice numbering defaults to `JE/GST/{FY}/001`; order numbering defaults to `JE/OB/{FY}/001`. Existing transport numbering is unchanged.

## GST compliance versus CA / Tally entry

**Changing software does not itself require a new GST registration.** If the business is already GST-registered and the invoice contains the prescribed particulars, a CA can enter/reconcile the invoices in Tally and use them for accounts and return preparation. **Tally entry alone is not the complete compliance obligation**:

1. Issue tax invoices within the required time, maintain a consecutive/unique invoice series and retain records. Reconcile this app’s invoice register with Tally and GST returns.
2. Report outward supplies in **GSTR-1** and pay/report tax through **GSTR-3B**, as applicable. The CA can perform the work, but the registered business remains responsible for the underlying documents and data.
3. **E-invoicing:** if PAN-level aggregate turnover exceeded **₹5 crore in any preceding financial year from FY 2017-18 onward**, e-invoicing may apply, subject to notified exclusions. Covered B2B/export documents then need an **IRN and signed QR from an IRP**; typing the invoice into Tally does not replace that requirement. For taxpayers with AATO of **₹10 crore or more**, the separate 30-day IRP reporting restriction has applied from 1 April 2025. Confirm current applicability with the CA.
4. **E-way bill / transport:** an e-way bill is generally required before movement when consignment value exceeds **₹50,000**, subject to rules and exceptions. Vehicle/transporter details and the invoice or delivery challan must match the movement.
5. A delivery/transport document is not a way to avoid a tax invoice for an actual sale. Rule 55 delivery challans cover specified movements such as job work and approval; a normal taxable sale still needs the proper tax invoice.

This upgrade provides fields and calculations; it does **not** file GSTR returns, obtain an IRN, create an e-way bill, or replace CA review. Ask the CA to review the final printed format, HSN/rate choices, invoice series, copy captions, terms and editable statutory caption before live billing. This is operational information, not a legal opinion.

Official/reference material:

- [CGST Rule 55 — delivery challan](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule55_v1.00.html)
- [CGST Rule 138 — e-way bill](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter16/rule138_v1.00.html)
- [E-invoicing thresholds and Rule 48 overview](https://taxguru.in/goods-and-service-tax/invoicing-gst-digital-tax-record.html)
- [E-invoice threshold and 30-day reporting distinction](https://taxguru.in/goods-and-service-tax/gst-invoice-october-2026-rs-5-crore-coverage-30-day-irn-reporting-rule.html)

## Validation / maintainable sources

The final standalone file is generated from the source files, not hand-edited:

```bash
cd jigar-app
python3 build.py
node --check upgrade-all.js
node test-app.js
OFFLINE=1 node test-app.js
node test-followup.js
node test-maintenance.js
node test-products.js
node test-products-import.js
node test-product-links.js
node test-history-actions.js
node test-print-fit.js
node test-mobile-orders-quotes.js
node test-transport-customer.js
node test-registers.js
node test-waterpro.js
for f in backend/api/*.js; do node --check "$f"; done
```

`upgrade-core.js`, `upgrade-customers.js`, `upgrade-customer-detail.js`, `upgrade-orders.js`, `upgrade-transport-customer.js`, `upgrade-products.js`, `upgrade-gst.js`, `upgrade-registers.js`, `upgrade-register-panels.html`, `upgrade-registers.css`, `upgrade-settings.js`, `upgrade-print.js`, `upgrade-print-dialog.js`, `upgrade-print-fit.js`, `upgrade-mobile-orders-quotes.js`, `upgrade-navigation.js`, `upgrade-transport-maintenance.js`, `upgrade-history-summary.js`, `upgrade-history-actions.js`, `upgrade-init.js`, `upgrade-panels.html`, `upgrade.css`, `upgrade-graphite.css` and `upgrade-mobile-orders-quotes.css` are the maintainable sources. Re-run `python3 build.py` after changing them. The Graphite file is intentionally separate so the pre-refresh app can be restored without editing invoice templates.
