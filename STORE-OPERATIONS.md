# Dijla Ravi — store operations

The Vite storefront uses Vercel serverless routes and Supabase. All monetary totals, stock checks, role checks and order references are computed server-side. A shopper account is optional. Guest baskets use a random browser secret; only its hash is stored. An unguessable private receipt link is separate from the human-readable order number. Tracking requires both the order number and the original telephone number.

## Before taking public orders
Review the initial catalogue, pack sizes, illustrative product photos, prices, availability, delivery terms and policies. Set verified contact details, service area and delivery fees in **Store admin → Settings**. Enter bank instructions before enabling bank transfer. Do not publish unverified social links or WhatsApp numbers. The starter catalog is editable inventory, not a live market-price feed. There are no seeded reviews or orders.

## Admin access
Only a valid Supabase Auth user whose UUID is present in `dr_admins` may access owner APIs. Public registration never grants owner permissions. Rotate the initial owner password and replace the initial access record with the business owner's verified Auth UUID before launch. Service-role credentials are kept on the server, never in Vite configuration or browser code.

## Payments and communication
Cash on delivery and manually verified bank transfer are supported. No card data is collected and no online gateway is connected. Newsletter signup records consent to subscribe; the contact form saves enquiries in the owner inbox. The app does not claim to send automated emails or texts. Staff can reply using their own mail client. Orders are confirmed on screen.

## Backups and recovery
Use **Overview → Export JSON** for a dated copy of catalogue, category, settings, order, review and contact records. Treat exports as confidential customer data. Export after major catalogue updates and at least daily during fulfilment. Keep encrypted copies outside the project, restrict access, and test restoration into a separate Supabase project. Re-import parent tables before dependent records. Back up stored images separately from the `produce-images` bucket. Supabase database snapshots/PITR, retention and offsite backups must be configured by the project's owner according to their hosting plan; the app does not enable these automatically. Auth accounts must be backed up and restored using Supabase's supported procedures. Never export service-role keys with store records.

## Notes
Fulfilment status is managed by staff. Changing a status does not issue a refund or re-stock cancelled produce automatically: stock adjustments are explicit in the product editor. Actual delivery arrangements are confirmed by the business. Only verified delivered purchases may submit reviews; publication requires admin moderation.
