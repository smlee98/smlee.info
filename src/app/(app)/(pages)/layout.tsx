export default function PagesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto border-x border-line pt-12 has-data-[slot=layout-wide]:max-w-6xl md:max-w-3xl">
      {children}
    </div>
  )
}
