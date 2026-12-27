"use client"

import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

export default function Example() {
  const [profile, setProfile] = useState({ name: "이승민", visible: true })
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="grid justify-items-center gap-3">
        <div
          className="grid size-12 place-items-center rounded-full bg-[color-mix(in_srgb,var(--ui-action,var(--primary))_10%,transparent)] text-lg font-semibold text-[var(--ui-secondary-fg,var(--foreground))]"
          aria-hidden
        >
          {Array.from(profile.name)[0]}
        </div>
        <output className="max-w-56 text-center text-sm font-medium wrap-anywhere">
          {profile.name} · {profile.visible ? "전체 공개" : "나만 보기"}
        </output>
        <DialogTrigger asChild>
          <Button size="sm" variant="outline">
            프로필 수정
          </Button>
        </DialogTrigger>
      </div>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>프로필 수정</DialogTitle>
          <DialogDescription>
            이름과 공개 범위를 바꿀 수 있어요.
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            setProfile({
              name: String(data.get("name")).trim(),
              visible: data.has("visible"),
            })
            setOpen(false)
            toast.success("프로필을 저장했어요.")
          }}
        >
          <label className="grid gap-2 text-sm font-medium">
            이름
            <Input
              autoComplete="name"
              name="name"
              defaultValue={profile.name}
              required
              maxLength={40}
              pattern=".*\S.*"
              title="공백이 아닌 글자를 입력해 주세요"
              onKeyDown={(e) => {
                if (e.key === "Enter" && e.nativeEvent.isComposing)
                  e.preventDefault()
              }}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox name="visible" defaultChecked={profile.visible} />
            모두에게 공개
          </label>
          <DialogFooter>
            <Button type="reset" variant="ghost" className="sm:mr-auto">
              초기화
            </Button>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                취소
              </Button>
            </DialogClose>
            <Button type="submit">저장</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
