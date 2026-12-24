# PRD: “Who Pays?” (Sponsorship) Mode

A lightweight, optional layer that lets users mark who pays for each cost: **You**, **Sponsor (Employer)**, or **Split**. The main UI stays simple; sponsorship lives in a modal + small inline chips.

---

## 1) Goals

- Let users separate totals into **You**, **Sponsor**, and **Combined** without cluttering the core calculator.
- Support real-world relocation packages: company pays some or all **relocation** items and may cover **rent** (all cheques or only the first _X_ cheques), and/or split specific fees (e.g., broker fee 50% with cap).

## 2) Non‑Goals (M0)

- Reimbursements/expense claims workflows.
- Complex approval flows.
- Multi‑sponsor splitting.
- Deposit refunds logic (tracked as notes only in M0).

---

## 3) Entry Point

- Add a button in the header next to **Starting points** and **Preferences**: **Who Pays?**
- Clicking opens a modal. When any rule is active, show a header chip: `Who Pays: Customized`.
- Default state: OFF (today’s personal-only behavior).

---

## 4) UX Overview

### 4.1 Modal Structure (Simple + Powerful)

**Header:** Split Expenses

**A) Master switch**

- `Include Sponsorship` (OFF by default).
  OFF → ignore all rules; ON → show configuration.

**B) Quick Presets** (optional helpers)

- _Relocation (Sponsor 100%):_ Plane, Hotel, Visa/Medicals, Airport Taxi → 100% sponsor.
- _Broker 50%:_ Broker commission → 50% sponsor.
- _Rent 100% + Deposits You:_ Recurring rent + first rent payment → 100% sponsor; deposits remain You.
- _Custom_ (no changes).

**C) Config table** (only shows items that exist/are >0/enabled)

- Columns: **Expense** • **Who pays** (`You • Sponsor • Split`) • **Sponsor %** (0–100)
  - If `You` → Sponsor % auto=0
  - If `Sponsor` → Sponsor % auto=100
  - If `Split` → Sponsor % editable 0–100

- Items included (when available):
  - **Rent (recurring)**
  - **First rent payment** (up‑front)
  - **Security deposit**
  - **EJARI registration**
  - **Broker commission**
  - **DEWA security deposit**
  - **Gas security deposit**
  - **Mobile phone (monthly)**
  - **Relocation**:
    - Plane tickets
    - Temporary stay (hotel/short‑term)
    - Airport transfer
    - Visa & medicals
    - Pet transport

**D) Footer**

- Left: **Preview**: `You (Up‑front/Monthly)` • `Sponsor (Up‑front/Monthly)` • `Combined`.
- Right: `Reset`, `Cancel`, **Apply**

### 4.2 On-Page Hints (only when mode is ON)

- **Split Summary** card on the right sidebar:
  - **You pay** — Up‑front / Monthly
  - **Sponsor pays** — Up‑front / Monthly
  - **Combined total** (unchanged)

- **Views** (Insights & Calendar): 3‑way filter: `Combined • You • Sponsor`. (only when mode is ON)
- **Payer chips** on each item row (right side): `You`, `Sponsor`, `70/30`. Clicking opens a tiny 3‑state editor with split options and notes.
- **Split Summary** card on the right sidebar:
  - **You pay** — Up‑front / Monthly
  - **Sponsor pays** — Up‑front / Monthly
  - **Combined total** (unchanged from current behavior)

- **Views** (Insights & Calendar): add a 3‑way filter: `Combined • You • Sponsor`.

---

## 5) Behavioral Rules (MVP)

### 5.1 Generic Percent Rule (applies to every item)

For an item amount `A` and **Sponsor %** `P` (derived from `Who pays`):

- If `Who = You` → `P = 0`.
- If `Who = Sponsor` → `P = 100`.
- If `Who = Split` → use user‑entered `P` (0–100).

Then compute for that item:

- `sponsorPay = round(A * P/100)`
- `youPay = A - sponsorPay`
- Use standard currency rounding to the nearest dirham.

### 5.2 Frequencies

- **One‑time (Up‑front)** items apply once to Up‑front totals.
- **Monthly (Recurring)** items contribute to Monthly totals; the **First rent payment** is treated as a separate Up‑front item with its own rule.

### 5.3 Aggregation

- Sidebar **Split Summary** aggregates:
  - Up‑front: sum of one‑time `youPay` and `sponsorPay`.
  - Monthly: sum of recurring `youPay` and `sponsorPay`.

- Insights & Calendar honor the scope filter (`Combined/You/Sponsor`).

---

## 6) Calculation Engine

- Each expense item outputs `{ youPay, sponsorPay, total }`.
- Sidebar **Split Summary** aggregates by frequency:
  - Up-front: sum of one-time `youPay` and `sponsorPay`.
  - Monthly: sum of recurring `youPay` and `sponsorPay`.

- Insights & Calendar use a scope filter (`Combined/You/Sponsor`) to compute visible totals and events.

---

## 7) Data Model (JSONB-friendly)

```ts
type Who = 'you' | 'sponsor' | 'split'

// Enumerate only items we expose in the dialog
export type ExpenseKey =
  | 'RENT_RECURRING'
  | 'RENT_FIRST_PAYMENT'
  | 'SECURITY_DEPOSIT'
  | 'EJARI'
  | 'BROKER'
  | 'DEWA_DEPOSIT'
  | 'GAS_DEPOSIT'
  | 'MOBILE_MONTHLY'
  | 'RELOCATION_PLANE'
  | 'RELOCATION_HOTEL'
  | 'RELOCATION_TAXI'
  | 'RELOCATION_VISA'
  | 'RELOCATION_PETS'

export interface PayRule {
  who: Who // you | sponsor | split
  sponsor_pct?: number // 0–100; required if who==='split'
}

export interface SponsorshipConfig {
  enabled: boolean // master toggle
  rules: Partial<Record<ExpenseKey, PayRule>> // per-item rules
}

// Each ExpenseItem in the calculator keeps its amount and frequency
export interface ExpenseItem {
  id: string
  key: ExpenseKey | string // ExpenseKey for supported rows
  label: string
  frequency: 'one_time' | 'monthly'
  amount: number // computed or user-provided
}
```

- All logic uses the **same percent rule**, including rent. No special rent structure.
- The **First rent payment** and **Rent (recurring)** are separate items, each with its own `PayRule`.
- Config persists under the same JSONB budget record (e.g., `budget.sponsorship`).

---

## 8) Defaults & Presets

- **Relocation (Sponsor 100%)**: Plane, Hotel, Visa/Medicals, Airport Taxi → `sponsor 100%`.
- **Broker 50%**: Broker commission → `split 50%`.
- **Rent 100% + Deposits You**: `RENT_RECURRING` and `RENT_FIRST_PAYMENT` → `sponsor 100%`; `SECURITY_DEPOSIT`, `DEWA_DEPOSIT`, `GAS_DEPOSIT` → `you`.
- Presets are optional; users can edit any row after applying.

---

## 9) Example Scenarios (for QA)

Assume:

- Annual rent: **80,000 AED**, 4 cheques → monthly rent item = **6,666.67 AED** (recurring)
- **First rent payment (up‑front): 20,000 AED**
- **Security deposit: 4,000 AED** (5% of annual rent)
- **Broker commission: 4,000 AED**
- **EJARI: 120 AED**
- **DEWA deposit: 2,000 AED**
- **District cooling setup: 2,000 AED** (if included, treat as one‑time like DEWA)
- **Mobile phone (monthly): 150 AED** (only if >0)
- **Relocation items**: Plane 4,000; Hotel 6,000; Airport taxi 120; Visa/Medicals 3,000; Pets 0

> Rounding: nearest dirham.

### S1 — Sponsor pays **100% rent (recurring)**, **100% first rent payment**, **100% security deposit**, **100% relocation (plane/hotel/taxi/visa)**; everything else You (matches the user’s real scenario)

Rules:

- RENT_RECURRING: Sponsor 100%
- RENT_FIRST_PAYMENT: Sponsor 100%
- SECURITY_DEPOSIT: Sponsor 100%
- RELOCATION\_\*: Sponsor 100%
- BROKER, EJARI, DEWA_DEPOSIT, DISTRICT_COOLING: You 100%

Calculations:

- **Up‑front Sponsor** = 20,000 + 3,920 + (4,000 + 6,000 + 120 + 3,000) = **37,040**
- **Up‑front You** = 4,000 + 120 + 2,000 + 2,000 = **8,120**
- **Monthly Sponsor** = 6,666.67
- **Monthly You** = 150
- **Combined Up‑front** = 45,160; **Combined Monthly** = 6,816.67

### S2 — Broker split 50%, Rent You 100%, Security deposit Sponsor 25%

Rules:

- BROKER: Split 50% → Sponsor 50%, You 50%
- SECURITY_DEPOSIT: Split 25% Sponsor
- RENT_RECURRING: You 100%
- RENT_FIRST_PAYMENT: You 100%

Calculations:

- **Up‑front Sponsor** = 4,000×0.5 + 3,920×0.25 = 2,000 + 980 = **2,980**
- **Up‑front You** = (4,000×0.5) + (3,920×0.75) + 20,000 + 120 + 2,000 + 2,000 = 2,000 + 2,940 + 20,000 + 120 + 2,000 + 2,000 = **29,060**
- **Monthly Sponsor** = 0
- **Monthly You** = 6,666.67 + 150 = **6,816.67**

### S3 — Sponsor 70% of Rent (recurring); First Rent Payment You 100%; Broker You 100%

Rules:

- RENT_RECURRING: Split 70% Sponsor
- RENT_FIRST_PAYMENT: You 100%
- Others: You 100%

Calculations:

- **Monthly Sponsor** = 6,666.67×0.70 = **4,666.67**
- **Monthly You** = 6,666.67×0.30 + 150 = 2,000.00 + 150 = **2,150.00**
- **Up‑front You** = 20,000 + 3,920 + 4,000 + 120 + 2,000 + 2,000 = **32,040**
- **Up‑front Sponsor** = 0

### S4 — Everything You (sponsorship disabled or all set to You)

- Sponsor pays 0 everywhere; Combined = You.

These scenarios cover: full sponsor coverage, mixed percentage splits, and rent‑only sponsorship.

---

## 10) Acceptance Criteria (M0)

1. **Split Expenses dialog** controls all sponsorship logic (no per‑row chips in the main page).
2. Master switch toggles sponsorship without deleting saved rules.
3. Config table supports `You/Sponsor/Split` and correctly applies **Sponsor %** to each visible item.
4. **Split Summary** shows Up‑front and Monthly totals for `You`, `Sponsor`, and `Combined`.
5. Insights/Calendar filter by scope: `Combined • You • Sponsor`.
6. Data is persisted in JSONB under `sponsorship` and rehydrates correctly via share links.

---

## 11) Technical Notes

- Keep all sponsorship config inside the same budget record (JSONB).
- Calculation occurs in a pure function: `computeAllocations(budget) -> { items[], summary }`.
- When sponsorship is OFF, engine ignores payer fields and returns today’s totals.
- Render chips only when mode ON to avoid clutter.

---

## 12) Analytics

- Track: modal open/close, preset used, rent coverage mode set, X value, caps set, items edited, and view filter (Combined/You/Sponsor).

---

## 13) Future (M1+)

- Deposit refunds: `refundRecipient` + refund date scheduling.
- Monthly allowances (e.g., sponsor covers up to AED X/mo across categories).
- Variable cheque amounts and landlord-specific schedules.
- Export: PDF with You/Sponsor breakdown; CSV; shareable URL with view filter.
