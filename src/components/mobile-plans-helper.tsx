export function MobilePlansHelper() {
  return (
    <div className="space-y-3">
      <h3 className="font-medium">
        <span aria-hidden="true">📱</span> Mobile Plans
      </h3>
      <ul className="space-y-2 text-sm">
        <li className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-2">
          <span className="text-muted-foreground">Etisalat:</span>
          <span className="font-medium">from AED 125/month</span>
        </li>
        <li className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-2">
          <span className="text-muted-foreground">du:</span>
          <span className="font-medium">from AED 125/month</span>
        </li>
        <li className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-2">
          <span className="text-muted-foreground">Virgin Mobile:</span>
          <span className="font-medium">unlimited data from AED 191/month</span>
        </li>
        <li className="text-muted-foreground mt-2 text-xs">Postpaid plans. Etisalat and du prices exclude 5% VAT</li>
      </ul>
    </div>
  )
}
