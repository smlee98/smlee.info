"use client"

import { useRef, useState } from "react"
import { Bell, ChevronRight } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/sml/switch"

const periods = ["바로 받기", "하루에 한 번", "일주일에 한 번"]
export default function Example() {
  const [saved, save] = useState({ enabled: true, period: periods[1] })
  const [draft, edit] = useState(saved)
  const [open, setOpen] = useState(false)
  const [pending, select] = useState(saved.period)
  const committed = useRef(false)
  return (
    <Drawer
      open={open}
      onOpenChange={(v) => {
        if (v) {
          committed.current = false
          edit(saved)
        }
        setOpen(v)
      }}
    >
      <DrawerTrigger asChild>
        <Button variant="secondary">
          <Bell />
          알림 설정
          <span className="text-xs text-muted-foreground">
            {saved.enabled ? saved.period : "꺼짐"}
          </span>
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>알림 설정</DrawerTitle>
          <DrawerDescription>작업 소식을 언제 받을지 정해요.</DrawerDescription>
        </DrawerHeader>
        <label className="flex items-center justify-between rounded-2xl bg-muted/70 px-4 py-4 text-sm font-medium">
          작업 알림
          <Switch
            checked={draft.enabled}
            onCheckedChange={(enabled) => edit({ ...draft, enabled })}
          />
        </label>
        <Dialog
          onOpenChange={(v) => {
            if (v) select(draft.period)
          }}
        >
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              disabled={!draft.enabled}
              className="h-12 w-full justify-between rounded-xl"
            >
              <span>알림 주기</span>
              <span className="ms-auto text-muted-foreground">
                {draft.period}
              </span>
              <ChevronRight />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogTitle>알림 주기</DialogTitle>
            <DialogDescription>
              여러 소식을 모아서 받을 수도 있어요.
            </DialogDescription>
            <RadioGroup
              aria-label="알림 주기"
              value={pending}
              onValueChange={select}
            >
              {periods.map((value) => (
                <label key={value} className="flex items-center gap-2 py-2">
                  <RadioGroupItem value={value} />
                  {value}
                </label>
              ))}
            </RadioGroup>
            <DialogFooter>
              <DialogClose asChild>
                <Button onClick={() => edit({ ...draft, period: pending })}>
                  적용
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <DrawerFooter>
          <Button
            onClick={() => {
              if (committed.current) return
              committed.current = true
              save(draft)
              setOpen(false)
              toast.success(
                draft.enabled
                  ? "알림 설정을 저장했어요."
                  : "작업 알림을 껐어요."
              )
            }}
          >
            저장
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
