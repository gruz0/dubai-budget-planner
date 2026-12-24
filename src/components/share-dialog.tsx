import { Check, Copy, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { BudgetData } from '../lib/budget-calculator'
import { createShareLink } from '../lib/budget-share'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Input } from './ui/input'
import { Label } from './ui/label'

export function ShareDialog({ budgetData }: { budgetData: BudgetData }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="cursor-pointer">
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share your budget</DialogTitle>
          <DialogDescription>
            The link holds a copy of your figures as they are now. Anyone who has it can read them. Changes made to the
            copy do not reach your budget.
          </DialogDescription>
        </DialogHeader>
        <ShareLink budgetData={budgetData} />
      </DialogContent>
    </Dialog>
  )
}

type CopyState = 'idle' | 'copied' | 'failed'

const COPY_MESSAGES: Record<CopyState, string> = {
  idle: '',
  copied: 'Link copied',
  failed: 'The browser blocked copying. The link is selected, so copy it yourself.',
}

// Rendered only while the dialog is open, so every opening starts with the income left out
function ShareLink({ budgetData }: { budgetData: BudgetData }) {
  const [includeIncome, setIncludeIncome] = useState(false)
  const [link, setLink] = useState('')
  const [unsupported, setUnsupported] = useState(false)
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const input = useRef<HTMLInputElement>(null)

  // Prepared before the click: Safari refuses to copy once a click handler has waited for something
  useEffect(() => {
    let current = true
    setLink('')
    setCopyState('idle')
    createShareLink(budgetData, { includeIncome }).then(
      (created) => current && setLink(created),
      () => current && setUnsupported(true),
    )
    return () => {
      current = false
    }
  }, [budgetData, includeIncome])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link)
      setCopyState('copied')
    } catch {
      input.current?.select()
      setCopyState('failed')
    }
  }

  if (unsupported) {
    return <p className="text-sm">This browser is too old to create a link. Update it and try again.</p>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <Checkbox
          id="share-income"
          className="mt-0.5"
          checked={includeIncome}
          onCheckedChange={(checked) => setIncludeIncome(checked === true)}
          aria-describedby="share-income-hint"
        />
        <div className="space-y-1">
          <Label htmlFor="share-income" className="cursor-pointer">
            Include my income
          </Label>
          <p id="share-income-hint" className="text-muted-foreground text-xs">
            Without it, the link shows your costs but not your savings or rent share.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="share-link">Link</Label>
        <div className="flex gap-2">
          <Input
            ref={input}
            id="share-link"
            readOnly
            value={link}
            onFocus={(event) => event.target.select()}
            className="flex-1"
          />
          <Button onClick={copyLink} disabled={!link} className="cursor-pointer">
            {copyState === 'copied' ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            Copy link
          </Button>
        </div>
        <p role="status" className="text-muted-foreground min-h-4 text-xs">
          {COPY_MESSAGES[copyState]}
        </p>
      </div>
    </div>
  )
}
