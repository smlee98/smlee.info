import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

export default function Example() {
  return (
    <label className="grid gap-1.5 text-sm">
      배포 환경
      <NativeSelect defaultValue="preview" name="env">
        <NativeSelectOption value="preview">미리보기</NativeSelectOption>
        <NativeSelectOption value="production">운영</NativeSelectOption>
      </NativeSelect>
    </label>
  )
}
