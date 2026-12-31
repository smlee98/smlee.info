export type PaymentMethodsFlowProps = {
  cards: { id: string; brand: string; lastFour: string; primary: boolean }[]
  onPrimary: (id: string) => Promise<void>
  onRemove: (id: string) => Promise<void>
}
