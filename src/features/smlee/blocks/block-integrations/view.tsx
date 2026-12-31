"use client"

import { useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Dialog } from "@/features/smlee/components/modal"

import type { IntegrationsFlowProps } from "./props"

import "./style.css"

export function IntegrationsFlow({
  tools,
  onConnect,
  onDisconnect,
}: IntegrationsFlowProps) {
  const [active, setActive] = useState(tools[0]?.id ?? "")
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  const tool = tools.find((t) => t.id === active)
  async function change() {
    if (!tool) return
    setError("")
    try {
      await (tool.connected ? onDisconnect : onConnect)(tool.id)
      setOpen(false)
    } catch {
      setError("권한을 확인하고 다시 시도해 주세요.")
      throw Error()
    }
  }
  return (
    <section className="smlee-block-integrations">
      <h2>연결된 서비스</h2>
      <div className="smlee-block-integrations-layout">
        <div>
          {tools.map((t) => (
            <ActionButton
              variant="plain"
              aria-pressed={active === t.id}
              className="smlee-block-integrations-tool"
              key={t.id}
              onClick={() => {
                setActive(t.id)
                setError("")
              }}
            >
              <strong>{t.name}</strong>
              <span>{t.connected ? "연결됨" : "연결 전"}</span>
            </ActionButton>
          ))}
        </div>
        {tool && (
          <div className="smlee-block-integrations-details">
            <h3>{tool.name}의 권한</h3>
            <ul>
              {tool.scopes.map((scope) => (
                <li key={scope}>{scope}</li>
              ))}
            </ul>
            <p className="smlee-muted">{tool.impact}</p>
            <Button
              label={tool.connected ? "연결 해제" : "연결하기"}
              onPress={() => setOpen(true)}
            />
          </div>
        )}
      </div>
      {tool && open && (
        <Dialog
          open
          title={
            tool.connected ? "연결을 해제할까요?" : "이 권한을 허용할까요?"
          }
          onConfirm={change}
          onClose={() => setOpen(false)}
        >
          <p>{tool.connected ? tool.impact : tool.scopes.join(", ")}</p>
          {error && (
            <p className="smlee-error" role="alert">
              {error}
            </p>
          )}
        </Dialog>
      )}
    </section>
  )
}
