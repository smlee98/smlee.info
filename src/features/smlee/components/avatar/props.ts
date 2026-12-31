export type AvatarProps = {
  people: { name: string; src?: string }[]
  max?: number
  onOpen?: () => void
}
