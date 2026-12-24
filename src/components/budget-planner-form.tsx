import {
  Calendar,
  Car,
  ClipboardList,
  DollarSign,
  Home,
  Info,
  type LucideIcon,
  Package,
  Plane,
  Smartphone,
  Users,
  UtensilsCrossed,
  Zap,
} from 'lucide-react'
import { type ReactNode, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { trackEvent } from '../analytics'
import {
  BUDGET_TEMPLATES,
  type BudgetData,
  type BudgetTemplate,
  calculateBudget,
  type SponsorshipConfig,
} from '../lib/budget-calculator'
import { decodeBudget, readBudgetFile, takeSharedCode } from '../lib/budget-share'
import { clearSavedBudget, DEFAULT_OPEN_SECTIONS, loadSavedBudget, saveBudget } from '../lib/budget-storage'
import { formatMoney, formatNumber } from '../lib/format'
import { initialBudgetData } from '../lib/initial-budget-data'
import { AdPlacementSection } from './ad-placement-section'
import { AppliancesSection } from './appliances-section'
import { AssumptionsSection } from './assumptions-section'
import { BrokerSection } from './broker-section'
import { CtaSection } from './cta-section'
import { DownloadPdfButton } from './download-pdf-button'
import { ExtrasSection } from './extras-section'
import { FoodSection } from './food-section'
import { HouseholdSection } from './household-section'
import { ImportantTasksWidget } from './important-tasks-widget'
import { IncomeSection } from './income-section'
import { MonthOneCash } from './month-one-cash'
import { MonthlyBudgetWidget } from './monthly-budget-widget'
import { MovingServicesSection } from './moving-services-section'
import { OpenFileButton } from './open-file-button'
import { PreferencesDialog } from './preferences-dialog'
import { QuickStartTemplatesDialog } from './quick-start-templates-dialog'
import { RefundableDepositsWidget } from './refundable-deposits-widget'
import { RelocationServicesSection } from './relocation-services-section'
import { RentSection } from './rent-section'
import { ReplaceBudgetDialog } from './replace-budget-dialog'
import { ReportBugButton } from './report-bug-button'
import { ShareDialog } from './share-dialog'
import { StartOverButton } from './start-over-button'
import { TotalsBar } from './totals-bar'
import { TransportSection } from './transport-section'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { UpfrontPaymentsWidget } from './upfront-payments-widget'
import { UtilitiesSection } from './utilities-section'
import { YearlyCalendar } from './yearly-calendar'

interface SectionHeaderProps {
  icon: LucideIcon
  title: string
  hint?: string
  iconColor?: string
}

function SectionHeader({ icon: Icon, title, hint, iconColor = 'text-muted-foreground' }: SectionHeaderProps) {
  return (
    <span className="flex w-full cursor-pointer flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <span className="flex items-center text-base font-semibold lg:text-lg">
        <Icon className={`h-5 w-5 shrink-0 ${iconColor}`} aria-hidden="true" />
        <span className="ml-2">{title}</span>
      </span>
      {hint && (
        <span className="text-muted-foreground ml-7 text-xs tabular-nums sm:mr-2 sm:ml-0 lg:mr-4 lg:text-sm">
          {hint}
        </span>
      )}
    </span>
  )
}

// Keeps single-column blocks readable; only the yearly calendar uses the full page width
const COLUMN = 'mx-auto w-full max-w-[75rem]'
const TEMPLATE_TOAST = 'template-applied'
const INCOMING_TOAST = 'incoming-budget'

function templateIdFromUrl() {
  return new URLSearchParams(window.location.search).get('template')
}

interface BudgetPlannerFormProps {
  /** The budget from a shared link the page was opened with */
  sharedCode: string | null
  themeToggle: ReactNode
}

export function BudgetPlannerForm({ sharedCode, themeToggle }: BudgetPlannerFormProps) {
  // A ?template= link starts from that template, not from the visitor's saved budget
  const [saved] = useState(() => (templateIdFromUrl() ? null : loadSavedBudget()))
  const [budgetData, setBudgetData] = useState<BudgetData>(saved?.budgetData ?? initialBudgetData)
  const [openSections, setOpenSections] = useState<string[]>(saved?.openSections ?? DEFAULT_OPEN_SECTIONS)
  const [calculationTracked, setCalculationTracked] = useState(saved?.calculationTracked ?? false)
  const [showQuickStart, setShowQuickStart] = useState(!saved)
  // A budget from outside that waits for permission to replace the one on screen
  const [incomingBudget, setIncomingBudget] = useState<BudgetData | null>(null)

  // Keep the budget across reloads; nothing is stored until the visitor leaves the starting screen
  useEffect(() => {
    if (showQuickStart) return
    saveBudget({ budgetData, openSections, calculationTracked })
  }, [budgetData, openSections, calculationTracked, showQuickStart])

  // The control that switched screens is gone, so hand focus to the start of the new one.
  // Only after a click or key press: a ?template= link must not move focus on page load.
  const focusAfterSwitch = useRef<string | null>(null)
  useEffect(() => {
    if (!focusAfterSwitch.current) return
    document.getElementById(focusAfterSwitch.current)?.focus()
    focusAfterSwitch.current = null
  })

  function leaveStartScreen() {
    focusAfterSwitch.current = 'income-trigger'
    setShowQuickStart(false)
  }

  function handleReset() {
    toast.dismiss(TEMPLATE_TOAST)
    clearSavedBudget()
    setBudgetData(initialBudgetData)
    setOpenSections(DEFAULT_OPEN_SECTIONS)
    setCalculationTracked(false)
    focusAfterSwitch.current = 'first-starting-point'
    setShowQuickStart(true)
  }

  const results = useMemo(() => calculateBudget(budgetData), [budgetData])

  // Counts the first figure the visitor changes themselves
  function handleEdit() {
    toast.dismiss(TEMPLATE_TOAST)
    if (calculationTracked) return
    trackEvent('budget_calculated')
    setCalculationTracked(true)
  }

  function updateBudgetData<K extends keyof BudgetData>(section: K, data: Partial<BudgetData[K]>) {
    // Undo restores the whole budget, so it must not outlive a later change of any kind
    if (section === 'preferences') toast.dismiss(TEMPLATE_TOAST)
    else handleEdit()
    setBudgetData((prev) => ({
      ...prev,
      [section]: { ...prev[section], ...data },
    }))
  }

  function updateSponsorship(updates: Partial<SponsorshipConfig>) {
    handleEdit()
    setBudgetData((prev) => ({
      ...prev,
      sponsorship: {
        enabled: prev.sponsorship?.enabled || false,
        ...prev.sponsorship,
        ...updates,
      },
    }))
  }

  function applyTemplate(template: BudgetTemplate) {
    // Merge template data with current data, auto-enabling relevant sections
    setBudgetData((prev) => {
      const newData: BudgetData = {
        ...prev,
        ...template.data,
        preferences: {
          ...prev.preferences,
          visibleSections: {
            ...prev.preferences.visibleSections,
            household:
              prev.preferences.visibleSections.household ||
              (template.data.household?.children ?? 0) > 0 ||
              (template.data.household?.adults ?? 0) > 1,
            food: prev.preferences.visibleSections.food || (template.data.food?.monthlyAmount ?? 0) > 0,
            extras:
              prev.preferences.visibleSections.extras ||
              !!(template.data.extras?.mobilePhone || template.data.extras?.gym || template.data.extras?.streaming),
            moving: prev.preferences.visibleSections.moving || !!template.data.movingServices,
          },
        },
      }

      // Calculate appliances total based on enabled items from the template
      if (newData.appliances?.items) {
        const totalAmount = newData.appliances.items
          .filter((item) => item.enabled)
          .reduce((sum, item) => sum + item.price, 0)

        newData.appliances.totalAmount = totalAmount
      }

      return newData
    })

    setOpenSections(DEFAULT_OPEN_SECTIONS)
    setShowQuickStart(false)
  }

  // Picked from the toolbar, a template overwrites entered figures, so it has to be reversible
  function replaceWithTemplate(template: BudgetTemplate) {
    const previous = { budgetData, openSections }
    applyTemplate(template)
    toast(`${template.name} template applied`, {
      id: TEMPLATE_TOAST,
      duration: Number.POSITIVE_INFINITY,
      closeButton: true,
      action: {
        label: 'Undo',
        onClick: () => {
          setBudgetData(previous.budgetData)
          setOpenSections(previous.openSections)
        },
      },
    })
  }

  // Auto-apply template from ?template=<id> query parameter
  const templateApplied = useRef(false)
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once on mount; applyTemplate is recreated every render
  useEffect(() => {
    if (templateApplied.current) return
    const templateId = templateIdFromUrl()
    if (!templateId) return
    const template = BUDGET_TEMPLATES.find((t) => t.id === templateId)
    if (!template) return
    templateApplied.current = true
    applyTemplate(template)
  }, [])

  function openBudget(budget: BudgetData) {
    toast.dismiss(TEMPLATE_TOAST)
    setBudgetData(budget)
    setOpenSections(DEFAULT_OPEN_SECTIONS)
    setShowQuickStart(false)
    setIncomingBudget(null)
    toast.success('Budget opened', {
      id: INCOMING_TOAST,
      description:
        budget.income.monthlyAmount > 0
          ? undefined
          : 'It came without an income. Add yours to see what is left each month.',
    })
  }

  function receiveBudget(budget: BudgetData) {
    toast.dismiss(INCOMING_TOAST)
    if (showQuickStart) openBudget(budget)
    else setIncomingBudget(budget)
  }

  function reportUnreadable(title: string, description: string) {
    toast.error(title, {
      id: INCOMING_TOAST,
      description,
      duration: Number.POSITIVE_INFINITY,
      closeButton: true,
    })
  }

  async function openSharedCode(code: string) {
    const budget = await decodeBudget(code)
    if (budget) receiveSharedBudget(budget)
    else
      reportUnreadable(
        'The shared link did not open',
        'It is incomplete or damaged. Ask for the link again and copy all of it.',
      )
  }

  async function openFile(file: File) {
    const budget = await readBudgetFile(file)
    if (!budget) {
      reportUnreadable('The file did not open', 'Choose a budget file that was downloaded from this planner.')
      return
    }
    if (showQuickStart) focusAfterSwitch.current = 'income-trigger'
    receiveBudget(budget)
  }

  // Decoding takes a moment, so whether there is a budget to protect is checked when it is done
  const receiveSharedBudget = useEffectEvent(receiveBudget)
  const handleSharedCode = useEffectEvent(openSharedCode)

  const sharedCodeOpened = useRef(false)
  useEffect(() => {
    if (sharedCode && !sharedCodeOpened.current) {
      sharedCodeOpened.current = true
      handleSharedCode(sharedCode)
    }

    // A link pasted into a tab with the planner already open changes the hash without loading the page
    function handleHashChange() {
      const code = takeSharedCode()
      if (code) handleSharedCode(code)
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [sharedCode])

  return (
    <div className="w-full space-y-6">
      <ReplaceBudgetDialog
        open={incomingBudget !== null}
        onKeep={() => setIncomingBudget(null)}
        onReplace={() => incomingBudget && openBudget(incomingBudget)}
      />

      {!showQuickStart && (
        <div className={`${COLUMN} mb-4 flex flex-wrap items-center justify-end gap-2`}>
          <DownloadPdfButton budgetData={budgetData} />
          <ShareDialog budgetData={budgetData} onOpenFile={openFile} />
          <ReportBugButton />
          <QuickStartTemplatesDialog onTemplateSelect={replaceWithTemplate} />
          <PreferencesDialog
            data={budgetData.preferences}
            onChange={(data) => updateBudgetData('preferences', data)}
            sponsored={budgetData.sponsorship?.enabled ?? false}
            onSponsoredChange={(enabled) => updateSponsorship({ enabled })}
            themeToggle={themeToggle}
          />
          <StartOverButton onConfirm={handleReset} />
        </div>
      )}

      {/* Quick Start Onboarding */}
      {showQuickStart && (
        <Card className="mx-auto max-w-6xl gap-4 py-6">
          <CardHeader className="px-4 lg:px-6">
            <CardTitle className="text-base lg:text-lg">
              <h2>Pick a Starting Point</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 px-4 lg:px-6">
            {/* Template cards */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {BUDGET_TEMPLATES.map((template, index) => {
                const iconColor: Record<string, string> = {
                  'solo-unfurnished': 'text-blue-600 dark:text-blue-400',
                  'couple-unfurnished': 'text-rose-600 dark:text-rose-400',
                  'family-2children': 'text-emerald-600 dark:text-emerald-400',
                  'family-young-children': 'text-amber-600 dark:text-amber-400',
                }
                return (
                  <button
                    key={template.id}
                    id={index === 0 ? 'first-starting-point' : undefined}
                    type="button"
                    onClick={() => {
                      applyTemplate(template)
                      leaveStartScreen()
                    }}
                    className="hover:border-primary/50 hover:bg-accent flex cursor-pointer items-center gap-4 rounded-lg border p-4 text-left transition-colors"
                  >
                    <div className="flex-shrink-0">
                      <template.icon
                        className={`h-8 w-8 ${iconColor[template.id] ?? 'text-primary'}`}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{template.name}</p>
                      <p className="text-muted-foreground text-sm">{template.description}</p>
                    </div>
                    <span className="bg-primary text-primary-foreground flex-shrink-0 rounded-md px-3 py-1.5 text-sm font-medium">
                      Select
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Start from scratch */}
            <div className="text-center">
              <button
                type="button"
                onClick={leaveStartScreen}
                className="text-muted-foreground hover:text-foreground min-h-6 cursor-pointer text-sm underline underline-offset-4 transition-colors"
              >
                Or start from scratch
              </button>
            </div>
            <div className="text-center">
              <OpenFileButton variant="outline" onFile={openFile}>
                Open a budget file
              </OpenFileButton>
            </div>
          </CardContent>
        </Card>
      )}

      {!showQuickStart && (
        <>
          {/* Section 1: Budget Calculator (Default Open) */}
          <div className={`${COLUMN} grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8`}>
            {/* Form Section */}
            <div className="space-y-4 lg:col-span-2 lg:space-y-6">
              <Accordion
                type="multiple"
                value={openSections}
                onValueChange={setOpenSections}
                className="space-y-3 lg:space-y-4"
              >
                <AccordionItem value="income" className="rounded-lg border">
                  <AccordionTrigger id="income-trigger" className="px-4 py-4 hover:no-underline lg:px-6">
                    <SectionHeader
                      icon={DollarSign}
                      title="Income & Currency"
                      hint={`${budgetData.income.currency} ${formatNumber(budgetData.income.monthlyAmount)}/month`}
                      iconColor="text-emerald-600 dark:text-emerald-400"
                    />
                  </AccordionTrigger>
                  {/* The trigger has its own id, which Radix does not pass on to the panel it labels */}
                  <AccordionContent aria-labelledby="income-trigger" className="px-4 pb-4 lg:px-6 lg:pb-6">
                    <IncomeSection data={budgetData.income} onChange={(data) => updateBudgetData('income', data)} />
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="rent" className="rounded-lg border">
                  <AccordionTrigger className="px-4 py-4 hover:no-underline lg:px-6">
                    <SectionHeader
                      icon={Home}
                      title="Rent & Cheques"
                      hint={`${formatMoney(budgetData.rent.annualRent, budgetData.preferences)}/year`}
                      iconColor="text-blue-600 dark:text-blue-400"
                    />
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 lg:px-6 lg:pb-6">
                    <RentSection
                      data={budgetData.rent}
                      onChange={(data) => updateBudgetData('rent', data)}
                      sponsorship={budgetData.sponsorship}
                      onSponsorshipChange={updateSponsorship}
                    />
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="broker" className="rounded-lg border">
                  <AccordionTrigger className="px-4 py-4 hover:no-underline lg:px-6">
                    <SectionHeader
                      icon={ClipboardList}
                      title="Broker Commission"
                      hint={formatMoney(results.upfront.brokerFee, budgetData.preferences)}
                      iconColor="text-purple-600 dark:text-purple-400"
                    />
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 lg:px-6 lg:pb-6">
                    <BrokerSection
                      data={budgetData.broker}
                      annualRent={budgetData.rent.annualRent}
                      onChange={(data) => updateBudgetData('broker', data)}
                      sponsorship={budgetData.sponsorship}
                      onSponsorshipChange={updateSponsorship}
                    />
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="appliances" className="rounded-lg border">
                  <AccordionTrigger className="px-4 py-4 hover:no-underline lg:px-6">
                    <SectionHeader
                      icon={Home}
                      title="Appliances & Furniture"
                      hint={`${formatMoney(results.upfront.appliances, budgetData.preferences)} one-time`}
                      iconColor="text-orange-600 dark:text-orange-400"
                    />
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 lg:px-6 lg:pb-6">
                    <AppliancesSection
                      data={budgetData.appliances}
                      onChange={(data) => updateBudgetData('appliances', data)}
                    />
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="utilities" className="rounded-lg border">
                  <AccordionTrigger className="px-4 py-4 hover:no-underline lg:px-6">
                    <SectionHeader
                      icon={Zap}
                      title="Utilities & Services"
                      hint={`${formatMoney(results.monthly.utilities, budgetData.preferences)}/month`}
                      iconColor="text-yellow-600 dark:text-yellow-400"
                    />
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 lg:px-6 lg:pb-6">
                    <UtilitiesSection
                      data={budgetData.utilities}
                      onChange={(data) => updateBudgetData('utilities', data)}
                      sponsorship={budgetData.sponsorship}
                      onSponsorshipChange={updateSponsorship}
                    />
                  </AccordionContent>
                </AccordionItem>

                {budgetData.preferences.visibleSections.household && (
                  <AccordionItem value="household" className="rounded-lg border">
                    <AccordionTrigger className="px-4 py-4 hover:no-underline lg:px-6">
                      <SectionHeader
                        icon={Users}
                        title="Household & Schooling"
                        hint={`${budgetData.household.adults} adult${budgetData.household.adults !== 1 ? 's' : ''}, ${budgetData.household.children} child${budgetData.household.children !== 1 ? 'ren' : ''}`}
                        iconColor="text-pink-600 dark:text-pink-400"
                      />
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4 lg:px-6 lg:pb-6">
                      <HouseholdSection
                        data={budgetData.household}
                        onChange={(data) => updateBudgetData('household', data)}
                      />
                    </AccordionContent>
                  </AccordionItem>
                )}

                <AccordionItem value="transport" className="rounded-lg border">
                  <AccordionTrigger className="px-4 py-4 hover:no-underline lg:px-6">
                    <SectionHeader
                      icon={Car}
                      title="Transport"
                      hint={`${formatMoney(results.monthly.transport, budgetData.preferences)}/month`}
                      iconColor="text-indigo-600 dark:text-indigo-400"
                    />
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 lg:px-6 lg:pb-6">
                    <TransportSection
                      data={budgetData.transport}
                      onChange={(data) => updateBudgetData('transport', data)}
                    />
                  </AccordionContent>
                </AccordionItem>

                {budgetData.preferences.visibleSections.food && (
                  <AccordionItem value="food" className="rounded-lg border">
                    <AccordionTrigger className="px-4 py-4 hover:no-underline lg:px-6">
                      <SectionHeader
                        icon={UtensilsCrossed}
                        title="Food & Groceries"
                        hint={`${formatMoney(budgetData.food.monthlyAmount, budgetData.preferences)}/month`}
                        iconColor="text-red-600 dark:text-red-400"
                      />
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4 lg:px-6 lg:pb-6">
                      <FoodSection
                        data={budgetData.food}
                        household={budgetData.household}
                        onChange={(data) => updateBudgetData('food', data)}
                      />
                    </AccordionContent>
                  </AccordionItem>
                )}

                {budgetData.preferences.visibleSections.extras && (
                  <AccordionItem value="extras" className="rounded-lg border">
                    <AccordionTrigger className="px-4 py-4 hover:no-underline lg:px-6">
                      <SectionHeader
                        icon={Smartphone}
                        title="Extra Recurring Expenses"
                        hint={`${formatMoney(results.monthly.extras, budgetData.preferences)}/month`}
                        iconColor="text-cyan-600 dark:text-cyan-400"
                      />
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4 lg:px-6 lg:pb-6">
                      <ExtrasSection data={budgetData.extras} onChange={(data) => updateBudgetData('extras', data)} />
                    </AccordionContent>
                  </AccordionItem>
                )}

                {budgetData.preferences.visibleSections.moving && (
                  <AccordionItem value="moving" className="rounded-lg border">
                    <AccordionTrigger className="px-4 py-4 hover:no-underline lg:px-6">
                      <SectionHeader
                        icon={Package}
                        title="Moving Services"
                        hint={`${formatMoney(budgetData.movingServices.amount, budgetData.preferences)} one-time`}
                        iconColor="text-teal-600 dark:text-teal-400"
                      />
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4 lg:px-6 lg:pb-6">
                      <MovingServicesSection
                        data={budgetData.movingServices}
                        onChange={(data) => updateBudgetData('movingServices', data)}
                      />
                    </AccordionContent>
                  </AccordionItem>
                )}

                <AccordionItem value="relocation" className="rounded-lg border">
                  <AccordionTrigger className="px-4 py-4 hover:no-underline lg:px-6">
                    <SectionHeader
                      icon={Plane}
                      title="Relocation Services"
                      hint={`${formatMoney(results.upfront.relocationServices, budgetData.preferences)} one-time`}
                      iconColor="text-sky-600 dark:text-sky-400"
                    />
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 lg:px-6 lg:pb-6">
                    <RelocationServicesSection
                      data={budgetData.relocationServices}
                      onChange={(data) => updateBudgetData('relocationServices', data)}
                      sponsorship={budgetData.sponsorship}
                      onSponsorshipChange={updateSponsorship}
                    />
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="assumptions" className="rounded-lg border">
                  <AccordionTrigger className="px-4 py-4 hover:no-underline lg:px-6">
                    <SectionHeader
                      icon={Info}
                      title="Key Assumptions & Sources"
                      hint="Feb 2026"
                      iconColor="text-yellow-600 dark:text-yellow-400"
                    />
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 lg:px-6 lg:pb-6">
                    <AssumptionsSection />
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Results Panel */}
            <div className="lg:col-span-1">
              <div className="space-y-4 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto">
                <MonthOneCash results={results} preferences={budgetData.preferences} />
                <UpfrontPaymentsWidget
                  splitSummaryId="split-summary-sidebar"
                  results={results}
                  preferences={budgetData.preferences}
                  sponsorship={budgetData.sponsorship}
                />
                <MonthlyBudgetWidget budgetData={budgetData} results={results} preferences={budgetData.preferences} />
              </div>
            </div>
          </div>

          <Card id="yearly-calendar-section" className="gap-4 py-4 pb-2 lg:px-2">
            <CardHeader className="px-4">
              <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base lg:text-lg">
                  <Calendar className="h-5 w-5 text-green-600 dark:text-green-400" aria-hidden="true" />
                  Yearly Calendar
                </h2>
                <Input
                  id="rent-start-date-edit"
                  type="date"
                  aria-label="Rent start date"
                  value={budgetData.rent.rentStartDate}
                  onChange={(e) => updateBudgetData('rent', { rentStartDate: e.target.value })}
                  className="w-auto"
                />
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 px-4 pb-2">
              <YearlyCalendar budgetData={budgetData} results={results} rentStartDate={budgetData.rent.rentStartDate} />
            </CardContent>
          </Card>

          <div id="insights-section" className={`${COLUMN} grid grid-cols-1 gap-6 md:grid-cols-2`}>
            <ImportantTasksWidget
              results={results}
              budgetData={budgetData}
              preferences={budgetData.preferences}
              rentStartDate={budgetData.rent.rentStartDate}
            />
            <RefundableDepositsWidget
              results={results}
              preferences={budgetData.preferences}
              rentStartDate={budgetData.rent.rentStartDate}
            />
          </div>

          <div className={`${COLUMN} grid grid-cols-1 gap-6 md:grid-cols-2`}>
            <AdPlacementSection />
            <CtaSection />
          </div>

          <TotalsBar budgetData={budgetData} results={results} />
        </>
      )}
    </div>
  )
}
