import { type ReactNode, useId, useState } from 'react'

export interface TabItem {
  id: string
  label: string
  panel: ReactNode
}

interface TabsProps {
  items: TabItem[]
  defaultTabId?: string
  ariaLabel: string
}

export function Tabs ({ items, defaultTabId, ariaLabel }: TabsProps) {
  const baseId = useId()
  const [activeId, setActiveId] = useState(defaultTabId ?? items[0]?.id)

  const activeItem = items.find((item) => item.id === activeId) ?? items[0]

  return (
    <div>
      <div
        role='tablist'
        aria-label={ariaLabel}
        className='flex flex-wrap gap-2 rounded-ft-lg bg-ft-surface-muted p-1 dark:bg-ft-surface-muted-dark'
      >
        {items.map((item) => {
          const selected = item.id === activeItem?.id
          return (
            <button
              key={item.id}
              type='button'
              role='tab'
              id={`${baseId}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              className={`min-h-touch flex-1 rounded-ft-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary sm:flex-none ${
                selected
                  ? 'bg-ft-surface text-ft-primary shadow-sm dark:bg-ft-surface-dark dark:text-ft-primary-dark'
                  : 'text-ft-text-muted hover:text-ft-text dark:text-ft-text-muted-dark dark:hover:text-ft-text-dark'
              }`}
              onClick={() => setActiveId(item.id)}
            >
              {item.label}
            </button>
          )
        })}
      </div>
      {activeItem && (
        <div
          role='tabpanel'
          id={`${baseId}-panel-${activeItem.id}`}
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          className='pt-4'
        >
          {activeItem.panel}
        </div>
      )}
    </div>
  )
}
