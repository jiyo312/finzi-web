type PageHeaderProps = {
  // Small label above the title, for example "Your money"
  eyebrow: string
  title: string
  description: string
  // Optional button or link on the right
  action?: React.ReactNode
}

// The heading block that starts each page in the mockup
export function PageHeader({ eyebrow, title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-[27px] flex flex-col items-start justify-between gap-5 sm:flex-row">
      <div>
        <p className="text-xs font-bold tracking-wider text-blue-600 uppercase">{eyebrow}</p>
        <h1 className="mt-1 mb-1.5 text-[25px] font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  )
}
