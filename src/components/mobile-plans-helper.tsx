export function MobilePlansHelper() {
  return (
    <div className="space-y-3">
      <h3 className="font-medium">
        <span aria-hidden="true">📱</span> Mobile Plans
      </h3>
      <ul className="space-y-2 text-sm">
        <li className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-2">
          <span className="text-muted-foreground">Etisalat:</span>
          <span className="font-medium">AED 100–400/month</span>
        </li>
        <li className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-2">
          <span className="text-muted-foreground">du:</span>
          <span className="font-medium">AED 90–350/month</span>
        </li>
        <li className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-2">
          <span className="text-muted-foreground">Virgin Mobile:</span>
          <span className="font-medium">AED 80–250/month</span>
        </li>
        <li className="text-muted-foreground mt-2 text-xs">Include generous data + international minutes</li>
      </ul>
    </div>
  )
}
