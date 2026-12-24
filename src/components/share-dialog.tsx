import { Check, Copy, Download, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { BudgetData } from '../lib/budget-calculator'
import { createBudgetFile, createShareLink } from '../lib/budget-share'
import { OpenFileButton } from './open-file-button'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Input } from './ui/input'
import { Label } from './ui/label'

interface ShareDialogProps {
  budgetData: BudgetData
  onOpenFile: (file: File) => void
}

export function ShareDialog({ budgetData, onOpenFile }: ShareDialogProps) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="cursor-pointer">
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share or save your budget</DialogTitle>
          <DialogDescription>
            Both hold a copy of your figures as they are now. Changes made to the copy do not reach your budget.
          </DialogDescription>
        </DialogHeader>
        <section className="space-y-3">
          <div className="space-y-1">
            <h3 className="font-medium">Link</h3>
            <p className="text-muted-foreground text-sm">For someone else. Anyone who has it can read the figures.</p>
          </div>
          <ShareLink budgetData={budgetData} />
        </section>
        <section className="space-y-3 border-t pt-4">
          <div className="space-y-1">
            <h3 className="font-medium">File</h3>
            <p className="text-muted-foreground text-sm">
              For you, as a backup or to move to another device. It includes your income.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => downloadBudget(budgetData)} className="cursor-pointer">
              <Download className="h-4 w-4" aria-hidden="true" />
              Download file
            </Button>
            <OpenFileButton
              variant="outline"
              onFile={(file) => {
                setOpen(false)
                onOpenFile(file)
              }}
            >
              Open a file
            </OpenFileButton>
          </div>
        </section>
      </DialogContent>
    </Dialog>
  )
}

function downloadBudget(budgetData: BudgetData) {
  const url = URL.createObjectURL(createBudgetFile(budgetData))
  const anchor = document.createElement('a')
  anchor.href = url
  // The Swedish locale writes dates as YYYY-MM-DD, in the visitor's own time zone
  anchor.download = `dubai-budget-${new Date().toLocaleDateString('sv-SE')}.json`
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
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
        <div className="flex gap-2">
          <Input
            ref={input}
            id="share-link"
            aria-label="Link to your budget"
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
