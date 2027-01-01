"use client"

import { useId, useState } from "react"

import { PasswordField } from "../controls/password-field"
import { Field } from "./field-examples"
import styles from "./field-examples.module.css"
import { Specimen } from "./specimen"

const sample = "smlee2027"

function source(name: string, body: string) {
  const hooks = body.includes("useState") ? "useId, useState" : "useId"
  return `"use client"

import { ${hooks} } from "react"
import { PasswordField } from "@/features/smlee-comparison/controls/password-field"
import { Field } from "@/features/smlee-comparison/components/field-examples"
import styles from "@/features/smlee-comparison/components/field-examples.module.css"
import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"

export function ${name}() {
  const id = useId()
${body}
}`
}

export function PasswordFieldPreview() {
  const id = useId()
  return (
    <div className={styles.fields}>
      <Field id={id} label="현재 비밀번호">
        <PasswordField id={id} defaultValue={sample} />
      </Field>
    </div>
  )
}

function NewPassword() {
  const id = useId()
  const [value, setValue] = useState("")
  const [checked, setChecked] = useState(false)
  const error =
    checked && value.length < 8
      ? "비밀번호를 8자 이상 입력해 주세요."
      : undefined
  const code = source(
    "NewPassword",
    `  const [value, setValue] = useState("")
  const [checked, setChecked] = useState(false)
  const error = checked && value.length < 8
    ? "비밀번호를 8자 이상 입력해 주세요."
    : undefined
  return (
    <PreviewSurface>
      <div className={styles.fields}>
        <Field id={id} label="새 비밀번호">
          <PasswordField
            id={id}
            autoComplete="new-password"
            placeholder="8자 이상 입력"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onBlur={() => setChecked(true)}
            error={error}
          />
        </Field>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.fields}>
        <Field id={id} label="새 비밀번호">
          <PasswordField
            id={id}
            autoComplete="new-password"
            placeholder="8자 이상 입력"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onBlur={() => setChecked(true)}
            error={error}
          />
        </Field>
      </div>
    </Specimen>
  )
}

function RestrictedPasswords() {
  const id = useId()
  const code = source(
    "RestrictedPasswords",
    `  return (
    <PreviewSurface>
      <div className={styles.fields}>
        <Field id={id} label="읽기 전용">
          <PasswordField id={id} defaultValue="${sample}" readOnly />
        </Field>
        <Field id={id + "-disabled"} label="비활성">
          <PasswordField id={id + "-disabled"} defaultValue="${sample}" disabled />
        </Field>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.fields}>
        <Field id={id} label="읽기 전용">
          <PasswordField id={id} defaultValue={sample} readOnly />
        </Field>
        <Field id={id + "-disabled"} label="비활성">
          <PasswordField id={id + "-disabled"} defaultValue={sample} disabled />
        </Field>
      </div>
    </Specimen>
  )
}

export function PasswordFieldExamples() {
  return (
    <>
      <section>
        <h2 id="example">비밀번호 표시</h2>
        <p>입력 중에 눈 모양을 눌러도 커서 위치가 유지돼요.</p>
        <Specimen
          source={source(
            "CurrentPassword",
            `  return (
    <PreviewSurface>
      <div className={styles.fields}>
        <Field id={id} label="현재 비밀번호">
          <PasswordField id={id} defaultValue="${sample}" />
        </Field>
      </div>
    </PreviewSurface>
  )`
          )}
        >
          <PasswordFieldPreview />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">새 비밀번호 입력</h2>
        <p>
          짧게 입력한 뒤 다른 곳을 눌러 보세요. 8자 이상으로 고치면 오류가
          사라져요.
        </p>
        <NewPassword />
      </section>
      <section>
        <h2 id="navigation">읽기 전용과 비활성</h2>
        <p>
          읽기 전용에서는 값을 확인할 수 있어요. 비활성이면 보기 버튼도 사용할
          수 없어요.
        </p>
        <RestrictedPasswords />
      </section>
    </>
  )
}
