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
      <div role='tablist' aria-label={ariaLabel} className='flex flex-wrap gap-2 border-b border-ft-border dark:border-ft-border-dark'>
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
              className={`min-h-touch rounded-t-ft-lg px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-ft-primary ${selected ? 'border-b-2 border-ft-primary text-ft-primary dark:border-ft-primary-dark dark:text-ft-primary-dark' : 'text-ft-text-muted dark:text-ft-text-muted-dark'}`}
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
