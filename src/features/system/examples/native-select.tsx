import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

export default function Example() {
  return (
    <form className="w-full max-w-60 min-w-0">
      <label className="grid gap-1.5 text-sm font-medium">
        배포 환경
        <NativeSelect
          className="w-full font-normal"
          defaultValue="preview"
          name="env"
        >
          <NativeSelectOption value="preview">미리보기</NativeSelectOption>
          <NativeSelectOption value="staging">
            출시 전 검토 · 팀 전용
          </NativeSelectOption>
          <NativeSelectOption value="production">운영</NativeSelectOption>
        </NativeSelect>
      </label>
    </form>
  )
}
