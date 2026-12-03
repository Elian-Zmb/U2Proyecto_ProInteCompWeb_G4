interface TabItem<T extends string> {
  id: T
  label: string
  count?: number
  controls?: string
}

interface TabsProps<T extends string> {
  items: TabItem<T>[]
  activeId: T
  onChange: (id: T) => void
  ariaLabel: string
}

/** Pestañas controladas por el padre; el hijo solo emite el evento onChange. */
export function Tabs<T extends string>({
  items,
  activeId,
  onChange,
  ariaLabel,
}: TabsProps<T>) {
  return (
    <div className="tabs" role="tablist" aria-label={ariaLabel}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          id={`tab-${item.id}`}
          aria-selected={activeId === item.id}
          aria-controls={item.controls}
          className={`tab ${activeId === item.id ? 'tab--active' : ''}`}
          onClick={() => onChange(item.id)}
        >
          {item.label}
          {item.count !== undefined && (
            <span className="tab-count">{item.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}
