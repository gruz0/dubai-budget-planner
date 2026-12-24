import { type BudgetData, type BudgetResults, FIGURES_CHECKED, getSavingsLevel } from './budget-calculator'
import { formatAmount, formatMoney } from './format'
import { getRefundableDeposits } from './refundable-deposits'
import { APP_HOST } from './site'
import { formatDate } from './utils'
import { getCalendarNotes, getYearlyExpenses } from './yearly-calendar'

function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function generatePrintHTML(budgetData: BudgetData, results: BudgetResults): string {
  const currentDate = formatDate(new Date().toISOString())
  const money = (amountInAED: number) => formatMoney(amountInAED, budgetData.preferences)
  const transportLabels = {
    none: 'None',
    car: 'Car rental',
    public: 'Public transport',
    both: 'Car rental and public transport',
  }
  const monthlyIncomeAED = Math.round(
    budgetData.income.currency === 'USD'
      ? budgetData.income.monthlyAmount * budgetData.income.exchangeRate
      : budgetData.income.monthlyAmount,
  )
  const monthOneNote =
    (results.upfront.sponsorPay ?? 0) > 0 ? 'Up-front plus first bills, your share' : 'Up-front plus first bills'

  const deposits = getRefundableDeposits(results.upfront, budgetData.rent.rentStartDate)

  const costLine = (label: string, amount: number) => `
                        <div class="breakdown-item">
                            <span>${label}:</span>
                            <span>${money(amount)}</span>
                        </div>`
  // Follows "Only show items with a cost" in Preferences, as the page does
  const optionalCostLine = (label: string, amount: number) =>
    amount > 0 || !budgetData.preferences.ignoreEmptyValues ? costLine(label, amount) : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dubai Move-in Budget Report</title>
    <style>
        ${getInlineStyles()}
    </style>
</head>
<body>
    <main class="container">
        <!-- Header -->
        <div class="header">
            <h1>Dubai Move-in Budget Report</h1>
            <p class="date">Generated on ${currentDate}</p>
            <p class="source">${APP_HOST}</p>
        </div>

        <!-- Print Controls -->
        <div class="print-controls">
            <button onclick="window.print()" class="print-btn"><span aria-hidden="true">🖨️</span> Print / Save as PDF</button>
            <button onclick="window.close()" class="close-btn"><span aria-hidden="true">❌</span> Close</button>
        </div>

        <!-- Summary Cards -->
        <div class="summary-grid">
            <div class="summary-card month-one">
                <h2><span aria-hidden="true">🔑</span> Month-one Cash</h2>
                <div class="amount">${money(results.monthOneCash)}</div>
                <div class="sub-amount">${monthOneNote}</div>
            </div>
            <div class="summary-card upfront">
                <h2><span aria-hidden="true">💰</span> Up-front Costs</h2>
                <div class="amount">${money(results.upfront.total)}</div>
            </div>
            <div class="summary-card monthly">
                <h2><span aria-hidden="true">📅</span> Monthly Budget</h2>
                <div class="amount">${money(results.monthly.total)}</div>
                ${results.rentShare === null ? '' : `<div class="sub-amount">Rent is ${results.rentShare.toFixed(1)}% of income</div>`}
            </div>
            <div class="summary-card savings savings-${monthlyIncomeAED > 0 ? getSavingsLevel(results.savings) : 'moderate'}">
                <h2><span aria-hidden="true">💎</span> Monthly Savings</h2>
                <div class="amount">${monthlyIncomeAED > 0 ? money(results.savings.monthlyAmount) : '–'}</div>
                <div class="sub-amount">${monthlyIncomeAED > 0 ? `${results.savings.savingsRate.toFixed(1)}% of income` : 'No income entered'}</div>
            </div>
        </div>

        <!-- Combined Layout: Breakdown + Input Summary -->
        <div class="main-content-grid">
            <!-- Left Column: Detailed Breakdown -->
            <div class="breakdown-section">
                <!-- Up-front Costs -->
                <div class="breakdown-card">
                    <h2>Up-front Costs Breakdown</h2>
                    <div class="breakdown-list">
                        ${costLine('First rent cheque', results.upfront.rentFirstCheque)}
                        ${optionalCostLine('Security deposit', results.upfront.securityDeposit)}
                        ${optionalCostLine('Broker commission, incl. VAT', results.upfront.brokerFee)}
                        ${optionalCostLine('DEWA deposit', results.upfront.dewaDeposit)}
                        ${optionalCostLine('DEWA connection', results.upfront.dewaConnection)}
                        ${optionalCostLine('District cooling deposit', results.upfront.coolingDeposit)}
                        ${optionalCostLine('Cooling activation', results.upfront.coolingActivation)}
                        ${optionalCostLine('Gas deposit', results.upfront.gasDeposit)}
                        ${costLine('Ejari registration', results.upfront.ejari)}
                        ${optionalCostLine('Appliances & furniture', results.upfront.appliances)}
                        ${optionalCostLine('Moving services', results.upfront.movingServices)}
                        ${optionalCostLine('Relocation services', results.upfront.relocationServices)}
                        <div class="breakdown-total">
                            <span>Total:</span>
                            <span>${money(results.upfront.total)}</span>
                        </div>
                    </div>
                </div>

                <!-- Monthly Costs -->
                <div class="breakdown-card">
                    <h2>Monthly Costs Breakdown</h2>
                    <div class="breakdown-list">
                        ${costLine('Rent', results.monthly.rent)}
                        ${optionalCostLine('Housing fee (5% of rent)', results.monthly.housingFee)}
                        ${optionalCostLine('Utilities', results.monthly.utilities)}
                        ${optionalCostLine('Transport', results.monthly.transport)}
                        ${optionalCostLine('Food & groceries', results.monthly.food)}
                        ${optionalCostLine('Schooling', results.monthly.schooling)}
                        ${optionalCostLine('Extra expenses', results.monthly.extras)}
                        <div class="breakdown-total">
                            <span>Total:</span>
                            <span>${money(results.monthly.total)}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Column: Input Summary -->
            <div class="input-summary">
                <h2>Your Input Summary</h2>

                <div class="input-section">
                    <h3>Income & Housing</h3>
                    <div class="input-list">
                        <div>Monthly Income: ${monthlyIncomeAED > 0 ? `${escapeHtml(budgetData.income.currency)} ${budgetData.income.monthlyAmount.toLocaleString()}` : 'not entered'}</div>
                        ${budgetData.income.currency === 'USD' ? `<div>In AED: AED ${monthlyIncomeAED.toLocaleString()}</div>` : ''}
                        <div>Annual Rent: AED ${budgetData.rent.annualRent.toLocaleString()}</div>
                        <div>Number of Cheques: ${budgetData.rent.numberOfCheques}</div>
                        ${budgetData.rent.area ? `<div>Area: ${escapeHtml(budgetData.rent.area)}</div>` : ''}
                        ${budgetData.rent.building ? `<div>Building: ${escapeHtml(budgetData.rent.building)}</div>` : ''}
                    </div>
                </div>

                <div class="input-section">
                    <h3>Household & Transport</h3>
                    <div class="input-list">
                        <div>Adults: ${budgetData.household.adults}</div>
                        <div>Children: ${budgetData.household.children}</div>
                        <div>Transport: ${transportLabels[budgetData.transport.type]}</div>
                        <div>Food Budget: AED ${budgetData.food.monthlyAmount.toLocaleString()}/month</div>
                    </div>
                </div>
            </div>
        </div>

        ${getCalendarSection(budgetData, results)}

        ${
          deposits.length > 0
            ? `
        <!-- Refundable Deposits -->
        <div class="breakdown-card deposits">
            <h2>Refundable Deposits</h2>
            <p class="deposits-note">Already counted in the up-front costs. You get them back after moving out, less any deductions.${budgetData.rent.rentStartDate ? ' Dates assume a one-year lease.' : ''}</p>
            <div class="breakdown-list">
                ${deposits
                  .map(
                    (deposit) => `
                <div class="deposit">
                    <div class="breakdown-item">
                        <span><strong>${deposit.name}</strong>${deposit.claimFrom ? `, claim from ${formatDate(deposit.claimFrom)}` : ''}</span>
                        <span>${money(deposit.amount)}</span>
                    </div>
                    <ol>${deposit.steps.map((step) => `<li>${step}</li>`).join('')}</ol>
                </div>
                `,
                  )
                  .join('')}
                <div class="breakdown-total">
                    <span>Total refundable:</span>
                    <span>${money(deposits.reduce((sum, { amount }) => sum + amount, 0))}</span>
                </div>
            </div>
        </div>
        `
            : ''
        }

        <!-- Footer -->
        <div class="footer">
            <p>Generated by ${APP_HOST} on ${currentDate}. For personal, informational use only.</p>
            <p class="disclaimer"><span aria-hidden="true">⚠️</span> These are estimates only, not financial advice. ${FIGURES_CHECKED}. Prices and fees change regularly. Always verify with official providers (DEWA, cooling, internet, etc.).</p>
            <p class="affiliation">Not affiliated with any UAE government entity. Visit ${APP_HOST} for updates and disclaimers.</p>
        </div>
    </main>

    <script>
        // Auto-focus for immediate printing
        window.addEventListener('load', function() {
            document.querySelector('.print-btn').focus();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', function(e) {
            if (e.ctrlKey && e.key === 'p') {
                e.preventDefault();
                window.print();
            }
            if (e.key === 'Escape') {
                window.close();
            }
        });
    </script>
</body>
</html>`
}

/** Twelve months of payments; empty without a rent start date. */
function getCalendarSection(budgetData: BudgetData, results: BudgetResults): string {
  const months = getYearlyExpenses(budgetData, results)
  if (months.length === 0) return ''

  // The note names the currency once, which leaves room for five columns on a phone
  const amount = (amountInAED: number) => formatAmount(amountInAED, budgetData.preferences)
  const optional = (amountInAED: number) => (amountInAED > 0 ? amount(amountInAED) : '–')
  const rows = months.map(({ month, rentCheque, oneTimeExpenses, total, isBigPaymentMonth }) => ({
    month,
    rentCheque,
    // The same every month and itemised under Monthly Costs, so one column is enough
    bills: total - rentCheque - oneTimeExpenses,
    oneTimeExpenses,
    total,
    isBigPaymentMonth,
  }))
  const yearTotal = (key: 'rentCheque' | 'bills' | 'oneTimeExpenses' | 'total') =>
    rows.reduce((sum, row) => sum + row[key], 0)

  const notes = [
    `Amounts in ${budgetData.preferences.displayCurrency}. Monthly bills are all the monthly costs except rent.`,
    ...getCalendarNotes(months, results),
  ]

  return `
        <!-- Yearly Calendar -->
        <div class="breakdown-card calendar">
            <h2 id="calendar-title">Yearly Calendar</h2>
            <p class="calendar-note">${notes.join(' ')}</p>
            <!-- Six-figure rents can still be wider than a phone, so the table scrolls inside its card -->
            <div class="calendar-scroll" role="region" aria-labelledby="calendar-title" tabindex="0">
            <table>
                <thead>
                    <tr>
                        <th scope="col">Month</th>
                        <th scope="col">Rent cheque</th>
                        <th scope="col">Monthly bills</th>
                        <th scope="col">One-time expenses</th>
                        <th scope="col">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows
                      .map(
                        (row) => `
                    <tr${row.isBigPaymentMonth ? ' class="big-month"' : ''}>
                        <th scope="row">${row.month}</th>
                        <td>${optional(row.rentCheque)}</td>
                        <td>${optional(row.bills)}</td>
                        <td>${optional(row.oneTimeExpenses)}</td>
                        <td>${row.isBigPaymentMonth ? '<span aria-hidden="true">▲ </span><span class="sr-only">Big payment month: </span>' : ''}${amount(row.total)}</td>
                    </tr>`,
                      )
                      .join('')}
                </tbody>
                <tfoot>
                    <tr>
                        <th scope="row">Year total</th>
                        <td>${amount(yearTotal('rentCheque'))}</td>
                        <td>${amount(yearTotal('bills'))}</td>
                        <td>${amount(yearTotal('oneTimeExpenses'))}</td>
                        <td>${amount(yearTotal('total'))}</td>
                    </tr>
                </tfoot>
            </table>
            </div>
        </div>`
}

function getInlineStyles(): string {
  return `
    * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
    }

    body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        line-height: 1.4;
        color: #333;
        background-color: #f8f9fa;
        font-size: 14px;
        font-variant-numeric: tabular-nums;
    }

    .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 20px;
        background: white;
        min-height: 100vh;
    }

    .header {
        text-align: center;
        margin-bottom: 20px;
        padding-bottom: 15px;
        border-bottom: 2px solid #e9ecef;
    }

    .header h1 {
        font-size: 1.8rem;
        color: #2563eb;
        margin-bottom: 8px;
    }

    .date {
        color: #6b7280;
        font-size: 0.9rem;
        margin-bottom: 4px;
    }


    .source {
        color: #6b7280;
        font-size: 0.8rem;
    }

    .print-controls {
        display: flex;
        justify-content: center;
        gap: 15px;
        margin-bottom: 20px;
    }

    .print-btn, .close-btn {
        padding: 10px 20px;
        border: none;
        border-radius: 6px;
        font-size: 0.9rem;
        cursor: pointer;
        transition: background-color 0.2s;
    }

    .print-btn {
        background: #2563eb;
        color: white;
    }

    @media (hover: hover) {
        .print-btn:hover {
            background: #1d4ed8;
        }

        .close-btn:hover {
            background: #d1d5db;
        }
    }

    .close-btn {
        background: #e5e7eb;
        color: #374151;
    }

    .summary-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 15px;
        margin-bottom: 25px;
    }

    .summary-card {
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 16px;
        text-align: center;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .summary-card h2 {
        font-size: 1rem;
        margin-bottom: 10px;
        color: #374151;
    }

    .summary-card .amount {
        font-size: 1.4rem;
        font-weight: bold;
        margin-bottom: 6px;
    }

    .month-one .amount { color: #b45309; }
    .upfront .amount { color: #2563eb; }
    .monthly .amount { color: #7c3aed; }
    .savings .amount { color: #059669; }
    .savings-moderate .amount { color: #374151; }
    .savings-low .amount, .savings-negative .amount { color: #b91c1c; }

    .sub-amount {
        color: #6b7280;
        font-size: 0.8rem;
    }

    .main-content-grid {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 20px;
        margin-bottom: 25px;
    }

    .breakdown-section {
        display: flex;
        flex-direction: column;
        gap: 15px;
    }

    .breakdown-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
        margin-bottom: 25px;
    }

    .breakdown-card {
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 16px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .breakdown-card h2 {
        font-size: 1.1rem;
        margin-bottom: 12px;
        color: #374151;
        border-bottom: 1px solid #f3f4f6;
        padding-bottom: 6px;
    }

    .breakdown-list {
        display: flex;
        flex-direction: column;
        gap: 3px;
    }

    .breakdown-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding: 4px 0;
        border-bottom: 1px solid #f9fafb;
        font-size: 0.9rem;
    }

    .breakdown-item span:last-child {
        flex-shrink: 0;
        white-space: nowrap;
    }

    .breakdown-total {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px 0 6px;
        border-top: 2px solid #e5e7eb;
        font-weight: bold;
        font-size: 1rem;
        margin-top: 8px;
    }

    .deposits, .calendar {
        margin-bottom: 25px;
    }

    .calendar-scroll {
        position: relative;
        overflow-x: auto;
    }

    .calendar table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.9rem;
    }

    .calendar th, .calendar td {
        padding: 4px 0 4px 8px;
        border-bottom: 1px solid #f3f4f6;
        text-align: right;
        white-space: nowrap;
    }

    .calendar thead th {
        vertical-align: bottom;
    }

    .calendar th:first-child {
        padding-left: 0;
        text-align: left;
    }

    .calendar tbody th {
        font-weight: normal;
    }

    .calendar td:last-child, .calendar tfoot td {
        font-weight: bold;
    }

    .calendar .big-month td:last-child {
        color: #b91c1c;
    }

    .calendar tfoot th, .calendar tfoot td {
        border-top: 2px solid #e5e7eb;
        border-bottom: none;
        padding-top: 8px;
    }

    .calendar-note, .deposits-note, .deposit ol {
        color: #6b7280;
        font-size: 0.8rem;
    }

    .calendar-note, .deposits-note {
        margin-bottom: 8px;
    }

    .deposit {
        break-inside: avoid;
    }

    .deposit ol {
        padding: 2px 0 6px 20px;
    }

    .input-summary {
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 16px;
        margin-bottom: 20px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .input-summary h2 {
        font-size: 1.1rem;
        margin-bottom: 12px;
        color: #374151;
        border-bottom: 1px solid #f3f4f6;
        padding-bottom: 6px;
    }

    .input-section + .input-section {
        margin-top: 20px;
    }

    .input-section h3 {
        font-size: 1rem;
        color: #4b5563;
        margin-bottom: 8px;
    }

    .input-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .input-list div {
        padding: 3px 0;
        color: #6b7280;
        border-bottom: 1px solid #f9fafb;
        font-size: 0.85rem;
    }

    .warnings {
        background: #fef3c7;
        border: 1px solid #f59e0b;
        border-radius: 8px;
        padding: 15px;
        margin-bottom: 20px;
    }

    .warnings h2 {
        color: #92400e;
        margin-bottom: 10px;
        font-size: 1rem;
    }

    .warnings ul {
        list-style-type: disc;
        padding-left: 15px;
    }

    .warnings li {
        color: #92400e;
        margin-bottom: 6px;
        font-size: 0.85rem;
    }

    .footer {
        text-align: center;
        padding: 20px 0;
        border-top: 1px solid #e9ecef;
        color: #6b7280;
        font-size: 0.8rem;
    }

    .footer p {
        margin-bottom: 6px;
    }

    .affiliation {
        font-size: 0.75rem;
    }

    .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }

    .disclaimer {
        font-weight: 600;
        color: #dc2626 !important;
        margin-top: 10px !important;
    }

    /* Print Styles */
    @media print {
        body {
            background: white;
            font-size: 12px;
            line-height: 1.3;
        }

        .print-controls {
            display: none;
        }

        .container {
            max-width: none;
            padding: 0;
            margin: 0;
        }

        .header {
            margin-bottom: 15px;
            padding-bottom: 10px;
        }

        .header h1 {
            font-size: 1.5rem;
            margin-bottom: 6px;
        }

        .date, .source {
            font-size: 0.75rem;
        }

        .summary-grid {
            margin-bottom: 20px;
            gap: 12px;
            grid-template-columns: repeat(4, 1fr) !important;
        }

        .summary-card {
            padding: 12px;
            border-radius: 4px;
        }

        .summary-card h2 {
            font-size: 0.9rem;
            margin-bottom: 8px;
        }

        .summary-card .amount {
            font-size: 1.2rem;
        }

        /* Override main content grid for print - use breakdown section directly */
        .main-content-grid {
            display: block;
            margin-bottom: 20px;
        }

        .breakdown-section {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            break-inside: avoid;
        }

        .breakdown-grid {
            gap: 15px;
            margin-bottom: 20px;
            break-inside: avoid;
        }

        .breakdown-card {
            padding: 12px;
            border-radius: 4px;
            break-inside: avoid;
        }

        .breakdown-card h2 {
            font-size: 1rem;
            margin-bottom: 10px;
        }

        .breakdown-item {
            font-size: 0.8rem;
            padding: 2px 0;
        }

        .breakdown-total {
            font-size: 0.9rem;
            padding: 8px 0 4px;
        }

        .deposits, .calendar {
            margin-bottom: 10px;
        }

        .calendar-scroll {
            overflow: visible;
        }

        .calendar table {
            font-size: 0.8rem;
        }

        .calendar th, .calendar td {
            padding-top: 2px;
            padding-bottom: 2px;
        }

        .input-summary {
            display: none;
        }

        .footer {
            padding: 15px 0;
            font-size: 0.7rem;
            break-before: avoid;
        }

        .footer p {
            margin-bottom: 4px;
        }

        @page {
            margin: 0.5in;
            size: A4;
        }

        * {
            -webkit-print-color-adjust: exact !important;
            color-adjust: exact !important;
        }

        /* Force page breaks */
        .breakdown-section {
            page-break-inside: avoid;
        }
    }

    /* Responsive */
    @media (max-width: 768px) {
        .main-content-grid {
            grid-template-columns: 1fr;
        }

        .breakdown-grid {
            grid-template-columns: 1fr;
        }

        .summary-grid {
            grid-template-columns: 1fr;
        }
    }

    @media screen and (max-width: 480px) {
        .container {
            padding: 16px 12px;
        }

        .breakdown-card, .input-summary {
            padding: 12px;
        }

        .calendar table {
            font-size: 0.75rem;
        }

        .calendar th:not(:first-child), .calendar td {
            padding-left: 5px;
        }

        .calendar thead th {
            white-space: normal;
        }
    }
  `
}
