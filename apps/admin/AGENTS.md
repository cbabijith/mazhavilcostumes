<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Recent Updates

## Invoice item discounts
- Keep each PDF item and totals row together across printed page breaks. Let the table flow across pages.
- Deposit and final invoice PDFs show the discount per set, rate after discount and net line total for each item. The footer totals the quantity, original amount, item discounts and net line amounts across all rows. Order and return settlement discounts appear in the totals block.

## November 14, 2026 - Restore manual return late fees
- Keep the Extra Late Fee input visible beside Discount for ongoing, in-use, partial and flagged returns. It is an additional draft, not an automatic overdue charge or a collected payment.
- Show the saved plus new fee in preview/receipt, submit the absolute `late_fee` through the existing return hook, and clear new fee/discount inputs only on success. Preserve drafts on failure; later partial returns must not apply them twice.
- Reject invalid/negative fee input and prevent collecting the unsaved extra fee. Save the return first; collection continues to use the persisted server balance. Preserve the separate single-discount editor.
- Verify `node --test scripts/test-cancellation-staff.cjs scripts/test-order-return-adjustments.cjs` and typecheck/build. Browser verification uses offline fixtures; do not modify live orders to test fees.

## November 10, 2026 - Atomic ongoing cancellation
- Route `PATCH /api/orders/:id` cancellations through `OrderCancellationService` and repository RPC `cancel_order`; use a request-local `OrderService` so staff attribution cannot cross requests.
- Require reason, validate refund amount/mode and verify active staff/store/branch inside the transaction. Ongoing/in-use stock restoration requires physical-return confirmation and only restores `quantity - returned_quantity`; preserve earlier damaged/returned units. Roll back stock, ledger and status together on failure; repeat requests are idempotent.
- Keep unpaid refunds as Refund due. Preserve original invoice totals/GST and existing receipt rows. Exclude cancelled rentals from booking business and GST filing; calculate net collections, cancellation totals and payment-mode totals from refunds consistently.
- Migration `046_atomic_order_cancellation.sql` is a deployment prerequisite, not permission to execute live. Offline checks: `test-order-cancellation.cjs <pglite-path>` and `test-cancellation-reports.cjs` alongside the existing return/revenue suites.
- Verify staff-facing list/detail rendering and authenticated request isolation with `node --test scripts/test-cancellation-staff.cjs`. Production integration preserves paginated reports, IST date grouping, finalized-only GST filing and item-level tax totals.

## November 2, 2026 - Pre-push React and lint verification
- Keep order-panel queries and status-badge hooks unconditional; disable item queries while no order is selected.
- Declare sortable header components outside their parent render. Synchronize upload queue refs in an effect before processing the queue.
- Selector functions retain their public properties but use named hook implementations. Revenue sorting memoizes the exact details value it reads.
- Define staff-history loading before the effect that calls it. Use explicit booking-toggle branches, immutable API locals, and a non-reserved `loadedModule` name in offline test loaders to satisfy lint without changing their behavior.
- Before pushing, run the admin production build, ESLint with zero warnings, and the offline regression suites.

## November 2, 2026 - API and database region alignment
- `vercel.json` pins admin functions to Singapore (`sin1`), matching the verified production Supabase project in `ap-southeast-1`. The previous default `iad1` added long-distance round trips to each authentication and data stage.
- Verify the production project, not a developer's `.env.local` or stale CLI pooler file, before changing regions. Confirm the deployed execution region using `x-vercel-id`, then measure fresh release-app responses using `Server-Timing` and HTTP elapsed time. Keep the existing cron schedule and authoritative per-request authorization.

## November 2, 2026 - Mobile API refresh path
- Keep bearer-token verification authoritative when overlapping the staff query. Decoded JWT subjects are lookup hints only; require exact agreement with the verified identity and fail closed on lookup errors. Never cache roles to speed up these routes.
- Orders embeds child counts in the list query. Calendar's opt-in `summary=true` projection must preserve customer/date/status/amount fields and `item_count`; default callers retain full details. Keep branch authorization before service calls.
- `ApiTiming` headers contain stage durations only. Offline verification: `node scripts/test-startup-api-performance.cjs`.


## November 2, 2026 - Complete revenue exports
- Revenue detail tables and exports use the order's stored `invoice_number`. Keep `order_id` in the API for existing clients.
- Revenue and Today's Revenue exports fetch every matching detail page before generating PDF/Excel; never export only the visible 50 rows. Failed/incomplete pages must stop the download.
- `/api/reports/revenue` retains its existing page/limit defaults and clamping (maximum 500) and accepts `paymentMode`. Today's Revenue uses `payment_mode`. Filter transaction status before pagination/counting and keep payment-date/ID ordering stable.
- Revenue page/API access lives in `hooks/useRevenueReport.ts`; preserve date, branch, store, status and payment-mode filters when exporting. Date/payment filter changes reset the table to page one.
- Generic Excel exports must generate real `.xlsx` workbooks with explicit `dd/mm/yyyy` date formatting and saved column widths; CSV cannot preserve date-column widths. Keep amounts numeric and await workbook generation in the page handler.
- Offline regressions: `node scripts/test-revenue-export.cjs` (198 rows, multiple batches, filtered counts, failures and actual PDF/XLSX output, date formats and widths).

## September 30, 2026 - Order charge preservation
- Return `late_fee` is the complete desired fee; omitted values preserve the saved fee. Return `discount` is an additional currency discount. Web returns submit saved plus additional late fees.
- Return processing and individual item-damage saves preserve the saved discounted total, extra charges and damage charges not allocated to items. Replace item assessments without applying saved discounts or fees twice.
- Financial adjustments use order PATCH fields and order notes. Do not create `payment_type=adjustment` records for uncollected charges: payment reconciliation currently includes every non-refund record in amount paid.
- Offline repository checks: `node scripts/test-order-return-adjustments.cjs`; this executes production methods with an in-memory database substitute and no live writes.

## September 23, 2026 - PR #89 port
- Ported payment-ledger reconciliation after order creation/returns and await settlement before responding. Preserve `refund_waived`; repeat reconciliation must not duplicate completion history.
- Send `p_branch_id: null` for all-branch dashboard RPC calls and propagate RPC failures instead of presenting zero cards.
- Invoice GSTIN resolves from the invoice store's `gst_number` setting, then `stores.gstin`, then the Mazhavil default. An explicitly empty setting suppresses GSTIN; never substitute another store's setting.
- GSTIN settings use request-local service instances and shared client/server format validation. Reports accept only known report IDs.
- Migration 045 is retained from PR #89 for other environments. Do not execute it against a live database without explicit permission.
- Offline regression checks: `node scripts/test-pr89-regressions.cjs`; migration checks: `node scripts/test-pr89-migration.cjs <path-to-@electric-sql/pglite>` against disposable PostgreSQL only.

## April 23, 2026 - Login Page Redesign
- Redesigned the admin login page with a cleaner, minimalist UI
- Changed background from dark gradient to light slate-50 for better readability
- Simplified card design with reduced shadow and cleaner spacing
- Removed "Remember me" and "Forgot password" options for streamlined experience
- Reduced padding and spacing throughout for a more compact, modern look
- Added proper form autocomplete attributes (email, current-password)
- Optimized performance using useCallback for form submission handler
- Improved loading state handling with instant feedback
- No password visibility toggle (eye button) - kept as simple password field
- Responsive design maintained with max-w-sm container

## Category Module — Final Architecture (Apr 23, 2026)

### 3-Level Hierarchy
- **Main Category**: `parent_id = null`
- **Sub Category**: `parent_id = main.id`
- **Variant**: `parent_id = sub.id`

### REST API (all routes under `app/api/categories/`)
| Method | Route | Purpose |
|--------|-------|---------|
| `GET` | `/api/categories` | List all categories |
| `POST` | `/api/categories` | Create a category (validates name/slug) |
| `GET` | `/api/categories/:id` | Fetch one category (404 if not found) |
| `PATCH` | `/api/categories/:id` | Update (whitelisted fields only) |
| `DELETE` | `/api/categories/:id` | Delete with safety check (409 if unsafe) |
| `GET` | `/api/categories/:id/can-delete` | Pre-delete check (returns canDelete, productCount, childCount, reason) |
| `GET` | `/api/categories/:id/children` | Direct children + resolved level (`main`/`sub`/`variant`) |

### Delete Safety Check
A category is blocked from deletion if:
- Any product references it via `category_id`, `subcategory_id`, or `subvariant_id`, OR
- Any child categories are nested under it

The API returns **HTTP 409** with `{ error, reason, productCount, childCount }` when blocked.

### Data Access Layer
- **`lib/supabase/server.ts`**: exports `createClient()` (anon) and `createAdminClient()` (service role). All keys read from `.env.local` — **no hardcoded secrets**. Admin client throws a helpful error if `SUPABASE_SERVICE_ROLE_KEY` is missing.
- **`lib/supabase/categories.ts`**: dedicated module for category CRUD. All operations use `createAdminClient()` because the admin dashboard is a trusted server-side context. Never import this module from client components.
- **`lib/supabase/queries.ts`**: re-exports category types/functions for backward compatibility. Hierarchy and sub-category helpers live here.

### Client ↔ Server Boundary
- Client components (`CategoryForm`, `CategoryTreeActions`) call the REST API via `fetch()` — they do **not** import server-only Supabase code.
- Server components (`/dashboard/categories` page, edit page) call data-access functions directly.

### Image Upload (Cloudflare R2)
- **`lib/r2.ts`**: all credentials read from env (`R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`). Lazy-initialised S3 client. No hardcoded fallbacks.
- **`/api/upload`**: POST multipart form → R2 → returns `{ url, key }`.
- `CategoryForm` auto-uploads on file selection and stores the public URL in `image_url`.

### UX Features
- Slug auto-generates from name as user types (collapses to hyphenated lowercase).
- User can manually edit the slug; clearing the field resumes auto-generation.
- Error banner in form shows the exact Supabase/API error message.
- Delete modal shows `reason` (e.g., "3 product(s) are linked…" or "2 child categories are nested…").

### Pages
- `/dashboard/categories` — tree view with Main → Sub → Variant indentation. Each card exposes **View / Edit / Delete** actions.
- `/dashboard/categories/[id]` — **detail page** showing the category hero, breadcrumbs, and its direct children:
  - On a **Main** → lists Sub categories with an **"Add Subcategory"** button.
  - On a **Sub** → lists Variants with an **"Add Variant"** button.
  - On a **Variant** → shows an info notice (variants are leaf nodes, no children allowed).
  - Each child row links to its own detail page, enabling deep drill-down.
- `/dashboard/categories/create[?parent=<uuid>]` — create form. When `parent` is supplied the form pre-selects that parent (used by the Add-child buttons on the detail page). After successful child creation the user is redirected back to the parent detail page.
- `/dashboard/categories/edit/[id]` — edit form (pre-populated).

### Security
- **Service role key is NEVER bundled into client code** (used only in API routes and server components).
- **All secrets live in `.env.local`** (git-ignored). No hardcoded keys anywhere in the codebase.
- PATCH endpoint uses a **field whitelist** to prevent mass-assignment vulnerabilities.

### Automated CRUD Tests
Two PowerShell suites, both runnable against the local dev server on `:3001`:

1. **`scripts/test-categories-api.ps1`** — baseline happy-path CRUD (12/12 pass).
2. **`scripts/test-categories-hierarchy.ps1`** — exhaustive 30-case suite covering:
   - Full 3-level creation (Main → Sub → Variant) and the new `GET /children` endpoint.
   - Validation (missing `name`, missing `slug`, malformed JSON, duplicate slug, empty PATCH).
   - Not-found paths (`GET`/`PATCH`/`DELETE` unknown id; `GET /children` unknown id).
   - `can-delete` blocked/unblocked variants + 409 cascade on `DELETE` with children.
   - PATCH whitelist behaviour (unknown fields silently ignored).
   - Ordered cleanup (Variant → Sub → Main → verify 404).

Run: `powershell -ExecutionPolicy Bypass -File scripts/test-categories-hierarchy.ps1`. Exits non-zero on any failure. **Current status: 30/30 pass.**

### Build Verification
- `pnpm build` exits 0. All routes compile, including the 4 category API routes.

### Documentation Standards
- Module-level JSDoc on every new file (purpose, env vars, security notes).
- Every exported function has `@param` / `@returns` / `@throws`.
- Inline comments for non-obvious business logic (hierarchy detection, slug auto-gen, safety check, etc.).

---

## 🔒 Agent Rules (MUST follow every session)

1. **Always check build** — `npx next build` must pass with zero type errors before pushing
2. **Always push to `abijithcb` branch** after every work session — do NOT merge to `main` (colleague working on orders)
3. **Always update this file** (`AGENTS.md`) after every session with changes made
4. **Always enable RLS** on every table — no exceptions. Use `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`
5. **Use service role key** (via `createAdminClient()`) for all admin panel DB operations via `BaseRepository`
6. **Design consistency** — reuse existing UI components (`Card`, `Badge`, `Button`, `Input`, `Select`, same table/modal patterns). No new design system
7. **Do NOT touch order module files** — colleague working on it, avoid merge conflicts
8. **Maximum speed** — optimize performance, minimize unnecessary re-renders
9. **Architecture rule** — Every module MUST follow: `UI → hooks → API route → service → repository → supabase`. Hooks call API routes via `fetch()`, NEVER call services/repositories directly (service role key is server-only)
10. **Proper error handling** — Every layer must handle errors: API routes return proper status codes + messages, hooks show toast notifications via `showError()`, services return `validationError()`, UI shows errors clearly to user. No silent failures.

---

## 🏗️ Mandatory Architecture (Data Flow)

```
UI (page component) → hooks (TanStack Query + fetch) → API route (server-side)
                                                             ↓
                                                      service (validation)
                                                             ↓
                                                      repository (data access)
                                                             ↓
                                                      Supabase (via service_role key)
```

- `BaseRepository` uses `createAdminClient()` (service_role key) → bypasses RLS
- All admin panel DB operations are server-side secure
- Staff login uses `authenticated` role → RLS policies restrict by branch
- Helper functions: `get_user_branch_id()`, `get_user_role()`, `is_admin()`

---

## Branches & Staff Module (Apr 23, 2026)

### Database
- `branches`: `id`, `store_id`, `name`, `address`, `phone`, `is_main`, `is_active`
- `staff`: `id`, `store_id`, `branch_id`, `user_id` (→ auth.users), `name`, `email`, `role`, `is_active`
- Roles: `admin`, `manager`, `staff`

### Role-Based Access Control (RBAC) — `lib/permissions.ts`

| Feature         | Admin | Manager | Staff |
|----------------|-------|---------|-------|
| Dashboard      | ✅    | ✅      | ✅    |
| Products       | ✅    | ✅      | ❌    |
| Categories     | ✅    | ✅      | ❌    |
| Orders         | ✅    | ✅      | ✅    |
| Banners        | ✅    | ✅      | ❌    |
| Customers      | ✅    | ✅      | ❌    |
| Branches       | ✅    | ❌      | ❌    |
| Staff          | ✅    | ❌      | ❌    |
| Settings       | ✅    | ❌      | ❌    |
| Switch Branch  | ✅    | ✅      | ❌ (locked to assigned branch) |

- `usePermissions()` hook reads role from app store user
- Sidebar filters nav items via `routePermissionMap`
- BranchSwitcher shows locked indicator for staff

### RBAC Enforcement (3 Layers)

1. **Frontend** (`lib/permissions.ts`) — hides UI elements (sidebar nav, branch switcher)
2. **API Routes** (`lib/apiGuard.ts`) — checks session + role before processing requests (401/403)
3. **Database** (`supabase/migrations/20260423_rbac_rls_policies.sql`) — RLS policies enforce even if API is bypassed

> ⚠️ **Run the migration SQL** in Supabase SQL Editor to activate database-level protection.

### Staff Auth Integration
- Staff created via `supabase.auth.admin.createUser()` (email + password, auto-confirmed)
- `user_id` stored in staff table, links to `auth.users`
- On staff deletion, auth user is also deleted via `auth.admin.deleteUser()`
- Rollback: if staff record creation fails after auth user creation, auth user is cleaned up

### Pages
- `/dashboard/branches` — List with search, CRUD modal, staff count per branch
- `/dashboard/branches/[id]` — Detail page with inline staff table + add/edit/delete staff
- `/dashboard/staff` — All staff across branches with branch filter dropdown

### Key Files
- Types: `domain/types/branch.ts`
- Schemas: `domain/schemas/branch.schema.ts`
- Repos: `repository/branchRepository.ts`, `repository/staffRepository.ts`
- Service: `services/branchService.ts` (handles both branch + staff + auth)
- Hooks: `hooks/useBranches.ts`, `hooks/useStaff.ts`

### RLS Policies (Migration 003)
All tables have RLS enabled. Policies for `authenticated` role:
| Table | Admin | Staff |
|-------|-------|-------|
| `stores` | Read all | Read all |
| `branches` | Read all | Own branch only |
| `staff` | Read all | Own record only |
| `categories` | Read all | Read all |
| `products` | Read all | Own branch products |
| `orders` | Read all | Own branch orders |
| `order_items` | Read all | If parent order accessible |

Write operations go through API routes using service_role (bypasses RLS).

---

## Products Module Updates (Apr 23, 2026)

- Fixed product creation 400 error (empty UUID strings → null, empty strings → undefined)
- Fixed dropdown clipping/transparency (z-[9999], bg-white)
- Removed `available_quantity` field (auto-set to `quantity` on create/edit)
- Removed `security_deposit` from UI
- Renamed `price_per_day` to "Rent Amount" in UI
- Added product detail page at `/dashboard/products/[id]`
- Made product names clickable links to detail page
- Fixed image rendering for JSONB objects (extract `img.url`)

## Vercel Deployment Fix (Apr 23, 2026)

- Added `globalEnv` to `turbo.json` with all required env vars
- Made `createAdminClient()` fall back to anon key during build-time SSG (prevents crash)
- All env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `R2_*`

## Environment Variables

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key (browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only admin key (bypasses RLS) |
| `R2_ENDPOINT` | Cloudflare R2 endpoint |
| `R2_ACCESS_KEY_ID` | R2 access key |
| `R2_SECRET_ACCESS_KEY` | R2 secret key |
| `R2_BUCKET_NAME` | R2 bucket name |
| `R2_PUBLIC_URL` | R2 public CDN URL |
| `R2_ACCOUNT_ID` | R2 account ID |

Default Store ID: `00000000-0000-0000-0000-000000000001` (single-tenant)

## October 21, 2026 - Mobile loading policy
- Preserve `meta.total` on category counts, including uncategorized products; batch scans must paginate and propagate page failures.
- Product stock aggregation remains on by default; mobile opts out with `include_total_stock=false`. Customer lightweight projection is a server whitelist.
- Analytics cache invalidation must also invalidate pending computations so pre-mutation reads cannot refill it.
- Offline loading regressions: `node scripts/test-loading-performance.cjs`.


## November 2, 2026 - Branch compatibility
- Keep the mobile return contract: `returned_quantity` and `late_fee` are absolute totals. Validate quantities before writes and preserve earlier damage on later partial returns.
- Preserve saved financial totals, explicit blank store-scoped GSTIN, awaited ledger reconciliation, configurable GST slabs and dedicated GST/damage exports together.
- Item snapshots used by return safeguards must include quantity, prior damage charges and damaged quantity.


## Stock integrity (November 11, 2026)
- Product edits must preserve unavailable units: `new_available = old_available + new_total - old_total`. Never reset availability to total on edit, even when an older client supplies `available_quantity`. Branch allocation edits follow the same rule.
- Rental starts, item-quantity edits, cumulative returns and order deletion use the server-only stock RPCs in migration 048. Lock the order, items and products in stable order; commit stock and corresponding order/item changes together. Do not reintroduce separate read/modify/write inventory increments or clamp insufficient stock to zero.
- Migration 049 adds database stock bounds after the matching API is deployed. Its NOT VALID constraints preserve legacy rows but reject invalid new/updated rows. Existing discrepancies require a reviewed physical-count reconciliation; never silently cap or guess them.
- Rollout order: explicitly authorized migration 048, matching API deployment, then explicitly authorized migration 049. Migration 047 remains the cancellation prerequisite. These migrations do not backfill orders, payments or stock.
- Verify `test-stock-integrity.cjs`, `test-order-return-adjustments.cjs`, cancellation/report regressions and the build/lint checks. Set `PGLITE_PATH` for disposable SQL tests. `test-stock-concurrency.py` additionally checks separate PostgreSQL connections against a dedicated local `stock_test` cluster; never point tests at live services.

### Barcode label printing
- Use the fitted Code 128 renderer for 32 × 20 mm thermal and A4 costume labels. Preserve the quiet zones and fail the whole batch before opening print if any selected barcode cannot be rendered.
