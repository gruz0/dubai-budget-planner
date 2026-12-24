import { type BudgetData, type BudgetResults, FIGURES_CHECKED, getSavingsLevel } from './budget-calculator'
import { formatMoney } from './format'
import { getRefundableDeposits } from './refundable-deposits'
import { APP_HOST } from './site'
import { formatDate } from './utils'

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
                        <div class="breakdown-item">
                            <span>First rent cheque:</span>
                            <span>${money(results.upfront.rentFirstCheque)}</span>
                        </div>
                        <div class="breakdown-item">
                            <span>Security deposit:</span>
                            <span>${money(results.upfront.securityDeposit)}</span>
                        </div>
                        <div class="breakdown-item">
                            <span>Broker commission, incl. VAT:</span>
                            <span>${money(results.upfront.brokerFee)}</span>
                        </div>
                        <div class="breakdown-item">
                            <span>DEWA deposit:</span>
                            <span>${money(results.upfront.dewaDeposit)}</span>
                        </div>
                        <div class="breakdown-item">
                            <span>DEWA connection:</span>
                            <span>${money(results.upfront.dewaConnection)}</span>
                        </div>
                        <div class="breakdown-item">
                            <span>District cooling deposit:</span>
                            <span>${money(results.upfront.coolingDeposit)}</span>
                        </div>
                        ${
                          results.upfront.coolingActivation > 0
                            ? `
                        <div class="breakdown-item">
                            <span>Cooling activation:</span>
                            <span>${money(results.upfront.coolingActivation)}</span>
                        </div>
                        `
                            : ''
                        }
                        ${
                          results.upfront.gasDeposit > 0
                            ? `
                        <div class="breakdown-item">
                            <span>Gas deposit:</span>
                            <span>${money(results.upfront.gasDeposit)}</span>
                        </div>
                        `
                            : ''
                        }
                        <div class="breakdown-item">
                            <span>Ejari registration:</span>
                            <span>${money(results.upfront.ejari)}</span>
                        </div>
                        ${
                          results.upfront.appliances > 0
                            ? `
                        <div class="breakdown-item">
                            <span>Appliances & furniture:</span>
                            <span>${money(results.upfront.appliances)}</span>
                        </div>
                        `
                            : ''
                        }
                        ${
                          results.upfront.movingServices > 0
                            ? `
                        <div class="breakdown-item">
                            <span>Moving services:</span>
                            <span>${money(results.upfront.movingServices)}</span>
                        </div>
                        `
                            : ''
                        }
                        ${
                          results.upfront.relocationServices > 0
                            ? `
                        <div class="breakdown-item">
                            <span>Relocation services:</span>
                            <span>${money(results.upfront.relocationServices)}</span>
                        </div>
                        `
                            : ''
                        }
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
                        <div class="breakdown-item">
                            <span>Rent:</span>
                            <span>${money(results.monthly.rent)}</span>
                        </div>
                        ${
                          results.monthly.housingFee > 0
                            ? `
                        <div class="breakdown-item">
                            <span>Housing fee (5% of rent):</span>
                            <span>${money(results.monthly.housingFee)}</span>
                        </div>
                        `
                            : ''
                        }
                        <div class="breakdown-item">
                            <span>Utilities:</span>
                            <span>${money(results.monthly.utilities)}</span>
                        </div>
                        <div class="breakdown-item">
                            <span>Transport:</span>
                            <span>${money(results.monthly.transport)}</span>
                        </div>
                        <div class="breakdown-item">
                            <span>Food & groceries:</span>
                            <span>${money(results.monthly.food)}</span>
                        </div>
                        ${
                          results.monthly.schooling > 0
                            ? `
                        <div class="breakdown-item">
                            <span>Schooling:</span>
                            <span>${money(results.monthly.schooling)}</span>
                        </div>
                        `
                            : ''
                        }
                        <div class="breakdown-item">
                            <span>Extra expenses:</span>
                            <span>${money(results.monthly.extras)}</span>
                        </div>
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
            <p style="font-size: 10px; color: #666; margin-top: 4px;">Not affiliated with any UAE government entity. Visit ${APP_HOST} for updates and disclaimers.</p>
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

    .print-btn:hover {
        background: #1d4ed8;
    }

    .close-btn {
        background: #e5e7eb;
        color: #374151;
    }

    .close-btn:hover {
        background: #d1d5db;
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
        padding: 4px 0;
        border-bottom: 1px solid #f9fafb;
        font-size: 0.9rem;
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

    .deposits {
        margin-bottom: 25px;
    }

    .deposits-note, .deposit ol {
        color: #6b7280;
        font-size: 0.8rem;
    }

    .deposits-note {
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

    .input-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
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

        .deposits {
            margin-bottom: 10px;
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

        .input-grid {
            grid-template-columns: 1fr;
        }

        .summary-grid {
            grid-template-columns: 1fr;
        }
    }
  `
}
