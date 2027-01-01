"use client"

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { X } from "lucide-react"
import { createPortal } from "react-dom"
import { Toaster as Sonner, toast, type ToasterProps } from "sonner"

import { siteColorStyle } from "../color-tokens"
import { noticeIcons, type NoticeTone } from "./alert"
import { Button } from "./button"
import styles from "./notices.module.css"

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      className={styles.toaster}
      containerAriaLabel="작업 알림"
      hotkey={["F24", "F23"]}
      visibleToasts={3}
      position="bottom-center"
      gap={10}
      swipeDirections={[]}
      toastOptions={{ unstyled: true }}
      {...props}
    />
  )
}

type ToastProps = {
  message: string
  origin: HTMLElement
  tone?: NoticeTone
  duration?: number
  onDismiss: () => void
  onUndo?: () => void
}

function Message({
  message,
  origin,
  tone = "info",
  duration = 4000,
  onDismiss,
  onUndo,
}: ToastProps) {
  const Icon = noticeIcons[tone]
  const paused = useContext(PauseContext)

  const remaining = useRef(duration)

  useEffect(() => {
    if (paused || duration === Infinity) return
    const start = performance.now()
    const timer = window.setTimeout(onDismiss, remaining.current)
    return () => {
      window.clearTimeout(timer)
      remaining.current -= performance.now() - start
    }
  }, [paused, duration, onDismiss])

  return (
    <div
      data-slot="toast"
      data-tone={tone}
      className={styles.toast}
      style={siteColorStyle}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault()
          event.stopPropagation()
          onDismiss()
        } else if (event.key === "Tab" && !event.defaultPrevented) {
          const buttons = event.currentTarget.querySelectorAll("button")
          const edge = event.shiftKey ? buttons[0] : buttons[buttons.length - 1]
          if (event.target !== edge || !origin.isConnected) return
          // Continue native Tab navigation from the trigger instead of the portal.
          origin.focus({ preventScroll: true })
          if (event.shiftKey) event.preventDefault()
        }
      }}
    >
      <div className={styles.message}>
        <Icon aria-hidden size={19} />
        <span>{message}</span>
      </div>
      <div className={styles.actions}>
        {onUndo && (
          <Button
            type="button"
            data-dismissible="false"
            variant="fill"
            color="light"
            size="sm"
            onClick={onUndo}
          >
            실행 취소
          </Button>
        )}
        <Button
          type="button"
          data-dismissible="false"
          aria-label="알림 닫기"
          onClick={onDismiss}
        >
          <span className={styles.close}>
            <X aria-hidden size={17} />
          </span>
        </Button>
      </div>
    </div>
  )
}

const PauseContext = createContext(false)

type Options = Omit<ToastProps, "onDismiss">
const ToastContext = createContext<((props: Options) => () => void) | null>(
  null
)
function subscribe() {
  return () => {}
}
export function useToast() {
  const show = useContext(ToastContext)
  if (!show) throw new Error("ToastProvider 안에서 알림을 표시해 주세요.")
  return show
}
export function ToastProvider({ children }: { children: ReactNode }) {
  const id = useId()
  const host = useSyncExternalStore(
    subscribe,
    () => document.body,
    () => null
  )
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const [touch, setTouch] = useState(false)
  const queue = useRef(
    new Map<string | number, { origin: HTMLElement; close: () => void }>()
  )
  const viewport = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!touch) return
    function outside(event: PointerEvent) {
      if (!viewport.current?.contains(event.target as Node)) setTouch(false)
    }
    document.addEventListener("pointerdown", outside)
    return () => document.removeEventListener("pointerdown", outside)
  }, [touch])
  useEffect(() => {
    const notices = queue.current
    return () => {
      for (const item of notices.values()) item.close()
    }
  }, [])
  function show(props: Options) {
    const { origin, onUndo } = props

    function close() {
      if (!queue.current.delete(item)) return
      origin.removeEventListener("keydown", handleKey)
      const current = viewport.current?.querySelector(
        '[data-toast-id="' + item + '"]'
      )
      if (current?.contains(document.activeElement))
        origin.focus({ preventScroll: true })
      toast.dismiss(item)
      if (!queue.current.size) {
        setHover(false)
        setFocus(false)
        setTouch(false)
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey
      )
        return
      const newest = [...queue.current.entries()]
        .reverse()
        .find(([, value]) => value.origin === origin)
      if (newest?.[0] !== item) return
      if (event.key === "Escape") {
        event.preventDefault()
        close()
      } else if (event.key === "Tab" && !event.shiftKey) {
        const button = viewport.current?.querySelector<HTMLButtonElement>(
          '[data-sonner-toast][data-visible="true"]:not([data-removed="true"]) [data-toast-id="' +
            item +
            '"] button'
        )
        if (button) {
          event.preventDefault()
          button.focus({ preventScroll: true })
        }
      }
    }

    const item = toast.custom(
      (toastId) => (
        <div data-toast-id={toastId}>
          <Message
            {...props}
            onDismiss={close}
            onUndo={
              onUndo
                ? () => {
                    close()
                    onUndo()
                  }
                : undefined
            }
          />
        </div>
      ),
      { toasterId: id, duration: Infinity, dismissible: false }
    )
    queue.current.set(item, { origin, close })
    origin.addEventListener("keydown", handleKey)
    return close
  }

  return (
    <ToastContext.Provider value={show}>
      {children}
      {host &&
        createPortal(
          <div
            className={styles.viewport}
            ref={viewport}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") setHover(true)
            }}
            onPointerLeave={() => setHover(false)}
            onPointerDown={(event) => {
              if (event.pointerType === "touch") setTouch(true)
            }}
            onFocus={() => setFocus(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                setFocus(false)
            }}
          >
            <PauseContext.Provider value={hover || focus || touch}>
              <Toaster id={id} expand={focus || touch} />
            </PauseContext.Provider>
          </div>,
          host
        )}
    </ToastContext.Provider>
  )
}
