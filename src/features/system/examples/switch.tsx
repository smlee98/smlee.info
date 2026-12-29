"use client"

import { Switch } from "@/components/sml/switch"

export default function Example({
  size = "default",
  comments = true,
  digest = false,
  disabled = false,
  onEdit,
}: {
  size?: "default" | "sm" | "lg"
  comments?: boolean
  digest?: boolean
  disabled?: boolean
  onEdit?: (next: { comments: boolean } | { digest: boolean }) => void
} = {}) {
  return (
    <div className="grid w-full max-w-56 gap-2">
      <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3 text-sm font-medium pointer-coarse:min-h-11">
        새 댓글 알림
        <Switch
          size={size}
          disabled={disabled}
          checked={onEdit ? comments : undefined}
          defaultChecked={comments}
          onCheckedChange={(comments) => onEdit?.({ comments })}
        />
      </label>
      <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3 text-sm font-medium pointer-coarse:min-h-11">
        이메일 요약
        <Switch
          size={size}
          disabled={disabled}
          checked={onEdit ? digest : undefined}
          defaultChecked={digest}
          onCheckedChange={(digest) => onEdit?.({ digest })}
        />
      </label>
    </div>
  )
}
