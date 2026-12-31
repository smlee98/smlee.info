export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <div className="mx-auto h-12 max-w-6xl border-x border-line" />
      {children}
    </>
  )
}
