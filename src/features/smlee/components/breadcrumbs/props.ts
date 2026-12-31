export type BreadcrumbsProps = {
  items: { label: string; href: string }[]
  current: string
  maxVisible?: number
}
