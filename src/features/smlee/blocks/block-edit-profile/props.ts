export type EditProfileFlowProps = {
  profile: { name: string; bio: string; photo: string; visible: string[] }
  onSave: (draft: {
    name: string
    bio: string
    photo: string
    crop?: Blob
    visible: string[]
  }) => Promise<void>
  onCancel: () => void
}
