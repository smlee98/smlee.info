"use client"

import Flow, { type PhotoProps } from "@/components/sml/profile-flow"

export type { ProfilePhoto } from "@/components/sml/profile-flow"
export default function Example({ onSave }: PhotoProps = {}) {
  return <Flow entry="profile-photo" onPhotoSave={onSave} />
}
