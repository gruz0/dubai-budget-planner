import { FolderOpen } from 'lucide-react'
import { type ComponentProps, useRef } from 'react'
import { Button } from './ui/button'

interface OpenFileButtonProps extends Omit<ComponentProps<typeof Button>, 'onClick'> {
  onFile: (file: File) => void
}

export function OpenFileButton({ onFile, children, ...props }: OpenFileButtonProps) {
  const input = useRef<HTMLInputElement>(null)

  return (
    <>
      <Button {...props} type="button" onClick={() => input.current?.click()} className="cursor-pointer">
        <FolderOpen className="h-4 w-4" aria-hidden="true" />
        {children}
      </Button>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Lets the same file be picked again, for example after it was fixed
          event.target.value = ''
          if (file) onFile(file)
        }}
      />
    </>
  )
}
