# Dubai Move‑in Cost & Budget Planner

## 1) Summary

A free micro‑app that estimates **up‑front** and **monthly** living costs for people moving to Dubai. It captures salary (AED/USD), rent terms (annual rent + cheques), one‑off fees (broker, deposits, Ejari, district cooling), recurring utilities (DEWA, internet, gas/cooling), transport (car rental or public transport), schooling, and food/groceries. The app outputs a clean breakdown, savings rate, and recommended ranges with assumptions. Users can print the report or save it as a **PDF**. This showcases Alex’s automation/dashboards expertise and drives qualified leads.

---

## 2) Goals & Non‑Goals

**Goals**

- Help newcomers forecast **cash needed now** (move‑in) and **cash needed monthly**.
- Be **Dubai‑specific** (Ejari, cheques, Salik, district cooling, Housing Fee).
- Ship fast: fully client‑side app; **no backend, no database**.
- SEO‑friendly single page with meta tags and an OG image.
- Clear, contextual CTAs to Alex’s services (automation dashboards).

**Non‑Goals**

- Not a price guarantee; show **assumptions & ranges** and last‑updated date.
- No account system or payments; no storage beyond the user’s own browser.

---

## 3) Target Users & JTBD

- **Newcomer/transfer hire** (individual/couple).
- **Family mover** with school‑age kids.
- **Early researcher** comparing areas/commute & rent.

**Jobs**

- “Estimate the **total cash** I need to move in.”
- “Know my **monthly burn** and **savings rate** vs. salary.”
- “Avoid surprise fees unique to Dubai.”

---

## 4) Scope (MVP)

**Inputs**

1. **Income**: monthly total salary; currency toggle **AED/USD** (with manual FX input field).
2. **Rent**: annual rent (AED), **# cheques**, furnishing (affects deposit heuristic), free‑text area/building.
3. **Broker fee**: either **% of annual rent** or **fixed AED**.
4. **One‑off & Recurring toggles** (checkboxes with defaults, all editable):
   - **DEWA** (deposit one‑off; monthly usage estimate + **Housing Fee 5% of annual rent / 12**; shown separately).
   - **District cooling** (deposit one‑off; monthly estimate).
   - **Home internet** (choose **du / etisalat / generic** plan or custom AED).
   - **Gas** (off / included / separate monthly AED).

5. **Household**: **X adults, Y children**, optional ages for school fee rough‑banding; nursery toggle.
6. **Transport**:
   - **Car rental**: pick a band (e.g., Corolla/Yaris/Sedan), include **Salik** crossings/mo and **fuel** km/mo.
   - **Public transport pass**: none/1‑zone/2‑zone/3‑zone.

7. **Food & groceries**: one monthly amount the visitor enters. No suggestion, because spending differs too much between households.
8. **Other** (optional): mobile phone plan(s), gym, streaming bundle.

**Outputs**

- **Up‑front (AED)**: deposits (DEWA, district cooling), Ejari, broker fee, first rent cheque(s), moving services.
- **Monthly (AED)**: rent per month (annual ÷ 12), Housing Fee line, DEWA usage, cooling, internet, gas, transport, schooling, food, mobile, misc.
- **Savings rate** (% of income), and warnings (e.g., rent >35% of income).
- **Printable report** (A4) that saves as a PDF from the browser’s print dialog.

**MVP Exclusions**

- Area‑level rent search; bank integrations; long‑term storage; localization (post‑MVP).

---

## 5) Key Assumptions (Config Defaults)

_All defaults are editable in the UI; show a note: “Assumptions vary by area/building; do your own research.”_

- **DEWA deposit**: apartment default **AED 2,000** (one‑off).
- **District cooling deposit**: apartment default **AED 2,000** (one‑off).
- **Internet**: default **AED 240–450/mo** (preset plans + custom).
- **Broker fee**: default **5%** of annual rent; allow fixed AED.
- **Ejari**: default **AED 250–300** (one‑off).
- **Housing Fee**: **5% of annual rent**, billed monthly via DEWA (auto‑calculated).
- **Public transport pass**: Monthly **140/230/350 AED** for 1/2/3 zones (silver) as a guideline.
- **Car rental (examples)**: sedan **AED 1,700–2,400/mo** incl. basic insurance; **fuel** based on **3.16 AED/L** (Special 95, December 2026); **Salik** variable tolls (assume **AED 6.30** peak per crossing, with VAT; user inputs crossings).
- **Food & groceries**: no default; the starting points carry editable example amounts.

---

## 6) Calculation Logic (high level)

**Currency**

- If USD selected, user supplies FX (editable). Internally, convert to AED for all sums.

**Rent & Cheques**

- `rent_monthly = annual_rent / 12`.
- Up‑front cheque logic: if **N cheques**, first cheque due now: `cheque_1 = annual_rent / N` (note: some landlords schedule cheques variably; keep simple for MVP).

**Broker Fee**

- If **%**, `broker_fee = annual_rent * pct`; else `broker_fee = fixed_aed`.

**Deposits (Up‑front)**

- Sum of toggled deposits: DEWA + district cooling + (internet, if provider requires) + optional landlord **security deposit** input (user‑provided; default hint 5–10% depending on furnishing) + Ejari fee.

**Housing Fee**

- `housing_fee_monthly = (annual_rent * 0.05) / 12`.

**Utilities**

- `dewa_usage_monthly` default editable (e.g., **AED 300–1,200/mo** depending on apartment size).
- `cooling_monthly` default editable (building/provider dependent).
- `internet_monthly` chosen plan.
- `gas_monthly` if not included.

**Transport**

- **Car rental**: chosen band price.
- **Fuel**: `(km_per_month / (km_per_litre)) * current_litre_price` (preset 14–16 km/L range; default **3.16 AED/L**).
- **Salik**: `crossings_per_month * rate` (use peak/off‑peak toggle; keep constant per user input for MVP).
- **Public Transport**: monthly travel pass price by zones.

**Schooling**

- Bands per age:
  - Nursery (≤4): default **AED 2,500–5,000/mo**, once per child, only when the nursery checkbox is ticked.
  - Primary (5–11): **AED 2,000–4,500/mo**.
  - Secondary (12–17): **AED 3,000–6,000/mo**.
  - Show as **monthly equivalent** of annual fees when ages provided; otherwise hide.

**Food & Groceries**

- `food_monthly` = the amount entered.

**Totals**

- **Up‑front total** and **Monthly total**; **Savings** = `income_monthly - monthly_total`; **Savings rate**.

---

## 7) UX Flow (MVP)

1. **Hero**: Title, one‑line explainer, last‑updated date, disclaimer.
2. **Form** (accordion sections): Income → Rent & Cheques → Broker → One‑off & Monthly → Household → Transport → Food → Extras.
3. **Results panel** (sticky): Up‑front vs Monthly cards + savings gauge; edit buttons jump to field.
4. **Actions**: **Save as PDF** (printable report) / **Start over** (clear saved data).
5. **CTA**: “Want a personal budget dashboard? Book a 20‑min call.” + 3‑bullet mini‑case.

---

## 8) Architecture

**Client only**: Vite + React + TypeScript single‑page app, served as static files from GitHub Pages. All calculations run in the browser; there is no backend.

**Save as PDF**: the report is built as HTML in the browser and opened in a new window; the user prints it or saves it as a PDF from the print dialog.

**Persistence**: the budget is saved in `localStorage` (guarded, since storage can be blocked) so a reload keeps it; **Start over** clears it.

**Starting points**: built‑in templates can be linked directly with `?template=<id>`.

**Security/Privacy**

- No PII beyond numbers/ages; entered figures never leave the browser.

**Analytics**

- Umami, production host only, fixed event names with no properties: `budget_calculated`, `pdf_download_clicked`.

---

## 9) PDF Spec (A4, 1–2 pages)

- Header: tool name, date, disclaimer.
- Section 1: **Up‑front Costs** (table + total).
- Section 2: **Monthly Budget** (table + total + savings rate).
- Section 3: **Assumptions used** (bulleted with ranges).
- Footer: Alex brand + CTA.

---

## 10) SEO & Content

- Title: **Dubai Move‑In Cost & Monthly Budget Calculator (2025)**.
- Meta: concise description incl. DEWA, district cooling, Housing Fee, cheques.
- FAQ schema (3–5 Qs): Housing Fee, deposits, cheques, district cooling.
- OG image: render key numbers (Up‑front & Monthly) for share preview.

---

## 11) Edge Cases & Validation

- Income in USD: require FX rate; remember in local state only.
- Broker fee: if both % and fixed set → prefer fixed; show note.
- Rent extremes: if annual_rent < 20k or > 500k → show sanity prompt.
- Children ages missing → hide school cost lines.
- Gas set to “included” → zero out.
- Cheques = 1 → first cheque equals annual rent.
- Car + Public transport both selected → allow but warn about double counting.

---

## 12) Admin/Config (code‑level JSON)

```json
{
  "version": "2025-09-20",
  "assumptions": {
    "dewaDepositApt": 2000,
    "coolingDepositApt": 2000,
    "internetMonthlyRange": [240, 450],
    "brokerDefaultPct": 0.05,
    "ejari": [250, 300],
    "housingFeePct": 0.05,
    "nolMonthly": { "zone1": 140, "zone2": 230, "zone3": 350 },
    "carRentalSedanRange": [1700, 2400],
    "fuelPricePerL": 3.16,
    "salikPerCrossing": 6.3
  }
}
```

---

## 13) Milestones

- **Day 1–2**: UI form + calculator module + results panel.
- **Day 3**: Printable PDF report + saved state.
- **Day 4**: SEO polish, FAQ schema, OG image.
- **Day 5**: Analytics, copy tweaks, ship.

---

## 14) Open Questions

- Add **security deposit to landlord** field (common 5–10% unfurnished vs 10% furnished)?
- Add **move‑out** preview (cleaning/painting) or keep for separate tool?
- Should we pre‑seed assumptions per **apartment size (studio/1BR/2BR)**?
- Should we show **area commute** helper or defer to “rent vs commute” tool?
