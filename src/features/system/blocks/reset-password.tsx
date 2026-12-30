"use client"

import Flow, { type RecoveryProps } from "@/components/sml/login-flow"

export default function Example(props: RecoveryProps = {}) {
  return <Flow {...props} entry="reset-password" />
}
