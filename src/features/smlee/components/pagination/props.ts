export type PaginationProps = {
  page: number
  pageCount: number
  onChange: (page: number) => void
  pending?: boolean
  hrefFor?: (page: number) => string
  compact?: boolean
}
