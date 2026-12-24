import { Plus, Trash2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import type { CustomSpendingItem } from '../lib/budget-calculator'
import { formatNumber } from '../lib/format'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { NumberInput } from './ui/number-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

// Predefined categories with typical spending ranges
const PREDEFINED_CATEGORIES = [
  {
    value: 'haircut-salon',
    label: 'Haircut/Salon/Barbershop',
    typical: 'AED 100–500',
  },
  { value: 'house-cleaning', label: 'House Cleaning', typical: 'AED 400–650' },
  { value: 'car-wash', label: 'Car Wash', typical: 'AED 80–200' },
  { value: 'pet-care', label: 'Pet Care', typical: 'AED 500–900' },
  {
    value: 'personal-shopping',
    label: 'Personal Shopping',
    typical: 'Variable',
  },
  {
    value: 'weekend-activities',
    label: 'Weekend Activities',
    typical: 'AED 200–1,000+',
  },
  {
    value: 'travel-savings',
    label: 'Travel/Vacation Savings',
    typical: 'AED 500–2,000',
  },
  { value: 'other', label: 'Other (Custom)', typical: 'Variable' },
]

// In the order they appear, so a failed submit can focus the first one that needs a value
const FIELDS = ['category-select', 'custom-name', 'amount'] as const
type Field = (typeof FIELDS)[number]
type FieldErrors = Partial<Record<Field, string>>

interface CustomSpendingTableProps {
  items: CustomSpendingItem[]
  onChange: (items: CustomSpendingItem[]) => void
}

export function CustomSpendingTable({ items, onChange }: CustomSpendingTableProps) {
  const [newItemCategory, setNewItemCategory] = useState('')
  const [newItemAmount, setNewItemAmount] = useState('')
  const [customCategoryName, setCustomCategoryName] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})

  const clearError = (field: Field) => setErrors((prev) => ({ ...prev, [field]: undefined }))
  const errorProps = (field: Field) =>
    errors[field] ? { 'aria-invalid': true, 'aria-describedby': `${field}-error` } : {}
  const errorText = (field: Field) =>
    errors[field] && (
      <p id={`${field}-error`} className="text-xs text-red-700 dark:text-red-400">
        {errors[field]}
      </p>
    )

  function addItem(event: FormEvent) {
    event.preventDefault()

    const categoryLabel =
      newItemCategory === 'other'
        ? customCategoryName.trim()
        : PREDEFINED_CATEGORIES.find((cat) => cat.value === newItemCategory)?.label || newItemCategory

    const found: FieldErrors = {
      'category-select': newItemCategory ? undefined : 'Select a category',
      'custom-name': newItemCategory === 'other' && !categoryLabel ? 'Enter a name for the category' : undefined,
      amount: Number(newItemAmount) > 0 ? undefined : 'Enter an amount above 0',
    }
    setErrors(found)
    const firstInvalid = FIELDS.find((field) => found[field])
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus()
      return
    }

    const newItem: CustomSpendingItem = {
      id: Date.now().toString(),
      category: categoryLabel,
      monthlyAmount: Number(newItemAmount),
      isCustom: newItemCategory === 'other',
    }

    onChange([...items, newItem])
    setNewItemCategory('')
    setNewItemAmount('')
    setCustomCategoryName('')
  }

  function removeItem(id: string) {
    onChange(items.filter((item) => item.id !== id))
    // The pressed button goes away with its row
    document.getElementById('category-select')?.focus()
  }

  function updateItemAmount(id: string, amount: number) {
    onChange(items.map((item) => (item.id === id ? { ...item, monthlyAmount: amount } : item)))
  }

  const selectedCategory = PREDEFINED_CATEGORIES.find((cat) => cat.value === newItemCategory)

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <h3 className="text-sm font-medium lg:text-base">Add expenses not covered in other sections</h3>
      </div>

      {/* Add New Item Form */}
      <form noValidate onSubmit={addItem} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="category-select">Category</Label>
            <Select
              value={newItemCategory}
              onValueChange={(value) => {
                setNewItemCategory(value)
                clearError('category-select')
              }}
            >
              <SelectTrigger id="category-select" {...errorProps('category-select')}>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {PREDEFINED_CATEGORIES.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errorText('category-select')}
            {selectedCategory && <p className="text-muted-foreground text-xs">Typical: {selectedCategory.typical}</p>}
          </div>

          {newItemCategory === 'other' && (
            <div className="space-y-2">
              <Label htmlFor="custom-name">Custom Category Name</Label>
              <Input
                id="custom-name"
                placeholder="e.g., Massage therapy"
                value={customCategoryName}
                onChange={(e) => {
                  setCustomCategoryName(e.target.value)
                  clearError('custom-name')
                }}
                {...errorProps('custom-name')}
              />
              {errorText('custom-name')}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="amount">Monthly Amount (AED)</Label>
            <div className="flex gap-2">
              <Input
                id="amount"
                type="number"
                placeholder="0"
                value={newItemAmount}
                onChange={(e) => {
                  setNewItemAmount(e.target.value)
                  clearError('amount')
                }}
                {...errorProps('amount')}
              />
              <Button aria-label="Add expense" type="submit" size="sm">
                <Plus className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            {errorText('amount')}
          </div>
        </div>
      </form>

      {/* Items Table */}
      {items.length > 0 && (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>AED/month</TableHead>
                <TableHead className="text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium break-words">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="min-w-0">{item.category}</span>
                      {item.isCustom && (
                        <span className="bg-info text-info-foreground rounded px-2 py-1 text-xs">Custom</span>
                      )}
                    </span>
                  </TableCell>
                  <TableCell>
                    <NumberInput
                      aria-label={`Monthly amount for ${item.category}`}
                      value={item.monthlyAmount}
                      onValueChange={(value) => updateItemAmount(item.id, value)}
                      className="w-20 sm:w-24"
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete ${item.category}`}
                      onClick={() => removeItem(item.id)}
                      className="h-8 w-8 p-0 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Summary */}
      {items.length > 0 && (
        <div className="border-info-border bg-info rounded-lg border p-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-info-foreground font-medium">Total custom spending:</span>
            <span className="text-info-foreground font-semibold">
              AED {formatNumber(items.reduce((total, item) => total + item.monthlyAmount, 0))}
              /month
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
