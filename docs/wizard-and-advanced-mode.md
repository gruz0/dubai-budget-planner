# Wizard and Advanced Mode

- Keep the **Wizard ≤ 3 steps** with smart defaults; everything else maps into your existing 10+ sections.
- Add a tiny **rule engine** so each answer toggles/sets fields in the Advanced model.
- End with a **Yearly Calendar + Assumptions sheet** that users can tweak or jump to Advanced.

## 1) Wizard flow (video-friendly, 2–3 steps)

**Step 1 — Household & Goal (1 screen)**

- Who: `Individual`, `Couple`, `Family` (+ children count/age bands: nursery / primary / secondary)
- Goal: `Relocating to Dubai`, `Moving within UAE → Dubai`, `Moving within Dubai`
- Employer package? `None` / `Partial (housing or transport)` / `Full (housing+transport)`
  → Used to subtract allowances or set certain costs to 0
- Currency: `AED` (default) or `USD` + exchange rate (auto-fill from your defaults)

**Step 2 — Home template**

- Size: `Studio / 1BR / 2BR / 3BR / Townhouse`
- Furnished? `Yes/No` (toggling your appliances section)
- Cooling: `Chiller-free` or `District cooling (likely)`
- Area preference (optional quick preset): `Central`, `Suburban`, `Farther out`
  → used as a _multiplier_ for rent within the template band (no hard claims in the wizard)
- Rental mechanics: `# of cheques`, **Lease start date** (to build the Yearly Calendar)

**Step 3 — Mobility & Lifestyle (quick toggles)**

- Mobility: `Car` (choose `compact/sedan/SUV`), `Public transport`, or `Both`
- Internet: `Basic / Typical / Heavy use`
- Schooling (if kids): `Nursery / Primary / Secondary` + `Budget / Mid / Premium` band
- Lifestyle packs (toggle): `Gym`, `Streaming`, `Eating Out`, `Coffee Lover`, etc.
  (Each is a named pack that writes to your `extras.customSpending[]`)

> **Skip link**: “Skip wizard → Advanced” (always visible)

## 2) Must-have smart rules (map Wizard → Advanced model)

Use a small rules layer that mutates your data object. Examples:

1. **Furnished = true** → `appliances.items[*].enabled = false`, `appliances.totalAmount = 0`.
2. **District cooling = true** → enable your district cooling section (and disable “chiller-free” assumptions).
3. **Children + band** → add schooling rows with a cost band per child; default to `0` if unknown.
4. **Employer package: housing** → set either `rent.monthlyCoveredAmount` or apply a negative line item “Employer Housing Allowance”.
5. **Employer package: transport** → reduce `transport.carRental.monthlyAmount` or set `publicTransport.monthlyAmount = 0`.
6. **Goal = Relocating** → enable relocation items: flights, temporary stay, visa, airport taxi, (optional) pets.
7. **Area preference** → apply rent _multiplier_ to the template base (e.g., Central = +x%, Suburban = ±0, Farther out = –y%).
8. **Lease start date + cheques** → generate the **Yearly Calendar** immediately.
9. **Lifestyle packs** → push named presets into `extras.customSpending[]`.
10. **Car category** → set car rental baseline, fuel km/month, and salik crossings.
11. **Public transport** → set zones & monthly pass cost; if “Both”, keep both lines enabled.
12. **Currency = USD** → convert to AED using your stored exchange rate; store both AED and source currency.

## 3) Result screen (after 2–3 clicks)

- **Top summary**: Monthly total, Up-front total, Housing fee line, Cheques schedule badge.
- **Yearly Calendar**: already rendered from the start date & cheques.
- **Assumptions sheet** (collapsible): show every default the wizard applied, with quick inline edit chips.
- **Two CTAs**:
  - “Fine-tune in Advanced mode” (deep-links with prefilled state).
  - “Share/Save” (readonly link) + “Join waitlist for PDF export”.

## 4) Data design (simple + future-proof)

**A. Templates registry (what you already started)**

- Keep “personas” like your `family-2children` object.
- Add **bands & multipliers** instead of hard numbers wherever variation is high:
  - `rentTemplate: { base: 120000, band: [90000, 160000], areaMultipliers: { central: 1.2, suburban: 1.0, far: 0.85 } }`
  - `internetTemplate: { basic: 1x, typical: 1.3x, heavy: 1.6x }`
  - `schoolingBands: { nursery: { budget: X, mid: Y, premium: Z }, primary: {...}, secondary: {...} }` (values configurable)

**B. Tiny rule engine (TypeScript sketch)**

```ts
type Answers = {
  persona: 'individual' | 'couple' | 'family'
  children: number
  childBands?: Array<'nursery' | 'primary' | 'secondary'>
  goal: 'relocating' | 'moving-within-uae' | 'moving-within-dubai'
  home: {
    size: 'studio' | '1br' | '2br' | '3br' | 'townhouse'
    furnished: boolean
    cooling: 'chiller-free' | 'district'
  }
  area: 'central' | 'suburban' | 'far'
  cheques: 1 | 2 | 4 | 6 | 12
  startDate: string // ISO
  mobility: 'car' | 'public' | 'both'
  carCategory?: 'compact' | 'sedan' | 'suv'
  internet: 'basic' | 'typical' | 'heavy'
  lifestylePacks: string[] // e.g., ['gym','streaming']
  employerPackage: 'none' | 'partial' | 'full'
  currency: 'AED' | 'USD'
  exchangeRate?: number
}

type Rule = (a: Answers, d: BudgetData) => void

const rules: Rule[] = [
  (a, d) => {
    if (a.home.furnished) {
      d.appliances.items.forEach((i) => (i.enabled = false))
      d.appliances.totalAmount = 0
    }
  },
  (a, d) => {
    d.rent.numberOfCheques = a.cheques
    d.rent.rentStartDate = a.startDate
  },
  (a, d) => {
    d.utilities.districtCooling.enabled = a.home.cooling === 'district'
  },
  (a, d) => {
    /* area multiplier to rent */ const m = multipliers.area[a.area]
    d.rent.annualRent = Math.round(d.rent.annualRent * m)
  },
  (a, d) => {
    if (a.mobility !== 'car') d.transport.carRental.monthlyAmount = 0 /* etc. */
  },
  (a, d) => {
    a.lifestylePacks.forEach((pack) => applyPack(pack, d))
  },
  (a, d) => {
    if (a.employerPackage !== 'none')
      applyEmployerCoverage(a.employerPackage, d)
  },
  (a, d) => {
    if (a.currency === 'USD') convertToAED(d, a.exchangeRate ?? 3.67)
  },
  (a, d) => {
    if (a.children > 0) applySchooling(a.childBands ?? [], d)
  },
  (a, d) => buildYearlyCalendar(d), // uses start date + cheques
]

export function applyWizard(a: Answers, baseTemplate: BudgetData): BudgetData {
  const d = structuredClone(baseTemplate)
  rules.forEach((r) => r(a, d))
  return d
}
```

> This keeps your wizard answers minimal while staying 100% compatible with your existing 10+ sections.

## 5) Presets to ship on day one

- **Solo Starter (Studio, furnished, chiller-free)**
- **Couple Mid (1BR, mid internet, car-light or metro)**
- **Family of 3 (2BR, district cooling likely, school = primary: budget/mid/premium)**
- **Family of 4 (your example)**
- **Relocation Fast-Track (auto-adds flights, hotel/serviced apt, visa, airport taxi)**

Each preset is just a stored `Answers` object + a base template.

## 6) UX details that make the demo shine

- **Live preview totals** at the bottom of each step.
- **“Why this number?” tooltips** that show the exact rule (e.g., “2BR + Central area = +20% rent multiplier”).
- **Inline edit chips** on the result screen (“Gym: AED 200 → Edit”).
- **Persistent ‘Skip to Advanced’** link and “Reset wizard” action.
- **Auto-save**: store the wizard state in the URL (querystring) so sharing replays the same result.

## 7) Optional but valuable toggles (still 1-tap)

- **Pets** (adds pet deposit/relocation line items if you later include relocation mode)
- **Parking** (car owners: add parking cost in certain areas)
- **Maid service** (weekly/bi-weekly)
- **Insurance** (health/car placeholders with bands; user can zero them out)

## 8) What not to overdo in the Wizard

- Don’t ask for exact rent or exact school names in the wizard. Use **bands** and let Advanced refine.
- Don’t show every utility detail; just cooling type + furnished flag cover 80% of the branching.
- Don’t ask for area names—use **Central/Suburban/Far** first; detailed areas belong in Advanced.
