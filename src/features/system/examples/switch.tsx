"use client"

import { Switch } from "@/components/ui/switch"

export default function Example({
  size = "default",
  comments = true,
  digest = false,
  onEdit,
}: {
  size?: "default" | "sm" | "lg"
  comments?: boolean
  digest?: boolean
  onEdit?: (next: { comments: boolean } | { digest: boolean }) => void
} = {}) {
  return (
    <div className="grid w-full max-w-56 gap-1">
      <label className="flex cursor-pointer items-center justify-between gap-3 py-2 text-sm font-medium">
        새 댓글 알림
        <Switch
          size={size}
          defaultChecked={comments}
          onCheckedChange={(comments) => onEdit?.({ comments })}
        />
      </label>
      <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">
        이메일 요약
        <Switch
          size="sm"
          defaultChecked={digest}
          onCheckedChange={(digest) => onEdit?.({ digest })}
        />
      </label>
    </div>
  )
}
