export default function PagesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto max-w-6xl border-x border-line pt-12">
      {children}
    </div>
  )
}
