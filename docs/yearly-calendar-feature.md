# PRD: Yearly Calendar Feature

## Overview

The **Yearly Calendar** is an extension of the Dubai Move-in Cost & Budget Planner. After a user calculates their monthly budget, they can unlock a **yearly view of all planned expenses** by entering their rent start date. This feature will help individuals and HR managers visualize cash flow, anticipate spikes, and plan savings more effectively.

---

## Goals

1. Provide a **clear month-by-month expense breakdown**.
2. Highlight **big payment months** (rent cheques, one-time fees).
3. Differentiate **recurring vs one-time costs**.
4. Offer actionable **saving reminders** for upcoming large expenses.
5. Build an **engagement loop** by offering a waitlist for export/reminder features.

---

## User Flow

1. User calculates monthly budget by clicking "Next: Calculate Monthly Budget".
2. CTA appears: **“Next: Generate Yearly Calendar”** under the monthly budget card.
3. User selects **rent start date** (date picker, can be date from the past).
4. System generates a **12-month table** in a separate tab (using shadcn tabs component):

- First tab is the form itself (with all the inputs).
- Second tab is the yearly calendar (that is blocked until the user calculates the monthly budget).
- Columns: Months (starting from rent start date).
- Rows: Expense categories (rent cheques, DEWA, district cooling, internet, etc.).
- Cells: Expense amount for that month.

5. Below the table:

- Insights (totals, spikes, savings suggestions).
- CTA: **“Join waitlist to get export & reminders”**.

---

## Key Features

### 1. Expense Categorization

- **Recurring**: Rent cheques, DEWA, district cooling, internet.
- **One-time**: Ejari, broker commission, security deposit, appliances, moving services.
- **Tags** visible in the calendar view.

### 2. Payment Spikes

- Highlight months with unusually high totals.
- Badge: 🚨 **Big Payment Month**.

### 3. Savings Suggestions

- If a large rent cheque is upcoming:

  > “Upcoming AED 20,000 rent cheque in April → Save AED 5,000/month from Jan to Mar.”

### 4. Yearly Insights

- Totals by category.
- Ratio insights (e.g., Rent = 72% of yearly cost).

### 5. Waitlist Integration

- Message: “Soon you’ll be able to export this to PDF/Excel & set reminders. Join waitlist to get early access.”
- CTA: [Join Waitlist]

---

## Future Enhancements

- **Export options**: PDF, Excel.
- **Reminders**: Email/WhatsApp alerts before big payments.
- **Comparison mode**: Different rent scenarios (e.g., 2 cheques vs 4 cheques).
- **Print-friendly view** for sharing with family/HR.

---

## Success Metrics

- % of users who click “Generate Yearly Calendar”.
- % of users who join waitlist after preview.
- Engagement time (avg. time spent viewing yearly calendar).
- User feedback on usefulness (via quick thumbs up/down).

---

## Risks

- Overloading users with too much detail.
- Misinterpretation of estimates as official/legal advice.
- Performance challenges rendering larger tables on mobile.

---

## Deliverables

- **V1**: Interactive calendar table + insights + waitlist CTA.
- **V2**: Export options + print-friendly view.
- **V3**: Reminders + comparison mode.
