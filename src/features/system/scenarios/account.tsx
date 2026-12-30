"use client"

import { useId, useState } from "react"
import { Check, Eye, EyeOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function Example() {
  const [mode, setMode] = useState("login")
  const [show, toggle] = useState(false)
  const [error, setError] = useState("")
  const [done, setDone] = useState(false)
  const id = useId()
  const signup = mode === "signup"
  return (
    <div className="@container/account grid w-full max-w-2xl gap-x-10 gap-y-5 text-sm sm:grid-cols-[2fr_3fr]">
      <header className="grid content-start gap-2">
        <h3 className="text-[24px] font-semibold tracking-tight">
          {done ? "입력을 확인했어요" : signup ? "처음 오셨나요?" : "내 작업실"}
        </h3>
        <p className="text-sm text-muted-foreground">
          예시 정보로 실습해 보세요. 입력값은 저장하거나 보내지 않아요.
        </p>
      </header>
      <div className="min-w-0">
        {done ? (
          <div role="status" className="grid gap-4">
            <Check className="size-7 text-emerald-600" />
            <Button onClick={() => setDone(false)}>다시 입력하기</Button>
          </div>
        ) : (
          <>
            <Tabs
              value={mode}
              onValueChange={(next) => {
                setMode(next)
                toggle(false)
                setError("")
              }}
            >
              <TabsList className="w-full" aria-label="계정 작업">
                <TabsTrigger className="flex-1" value="login">
                  로그인
                </TabsTrigger>
                <TabsTrigger className="flex-1" value="signup">
                  회원가입
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <form
              key={mode}
              className="mt-5 grid gap-4"
              autoComplete="off"
              onKeyDown={(e) => {
                if (e.key === "Enter" && e.nativeEvent.isComposing)
                  e.preventDefault()
              }}
              onSubmit={(e) => {
                e.preventDefault()
                const field = e.currentTarget.elements.namedItem(
                  "password"
                ) as HTMLInputElement
                if (field.value.length < 8) {
                  setError("비밀번호를 8자 이상 입력해 주세요.")
                  field.focus()
                  return
                }
                e.currentTarget.reset()
                setDone(true)
                toggle(false)
              }}
            >
              {signup && (
                <label className="grid gap-1.5 font-medium">
                  이름
                  <Input
                    required
                    name="name"
                    maxLength={40}
                    pattern=".*\S.*"
                    placeholder="이름을 입력해 주세요"
                  />
                </label>
              )}
              <label className="grid gap-1.5 font-medium">
                이메일
                <Input
                  required
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                />
              </label>
              <div className="space-y-1.5">
                <label htmlFor={id} className="font-medium">
                  비밀번호
                </label>
                <div className="relative">
                  <Input
                    type={show ? "text" : "password"}
                    id={id}
                    required
                    name="password"
                    autoComplete="new-password"
                    placeholder="8자 이상"
                    className="pe-12"
                    aria-invalid={!!error}
                    aria-describedby={error ? id + "-error" : undefined}
                    onInput={() => setError("")}
                  />
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    className="absolute end-1 top-0.5"
                    aria-label={show ? "비밀번호 숨기기" : "비밀번호 보기"}
                    onClick={() => toggle((v) => !v)}
                  >
                    {show ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
                {error && (
                  <p
                    role="alert"
                    id={id + "-error"}
                    className="text-sm text-destructive"
                  >
                    {error}
                  </p>
                )}
              </div>
              {signup && (
                <label className="flex items-center gap-2">
                  <Checkbox name="terms" required />
                  예제 이용약관에 동의해요
                </label>
              )}
              <Button type="submit" className="mt-1 w-full">
                {signup ? "가입하기" : "로그인하기"}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
