"use client"

import { Markdown } from "@/features/smlee/components/markdown"

export default function Example({ sample }: { sample: string }) {
  const code =
    "```ts\nconst visit = {\n  title: '한강을 따라 걷는 오후 산책',\n  route: ['공원', '선착장', '전망대', '정원', '작은 도서관'],\n}\n```"
  return (
    <Markdown
      source={
        sample === "code-block"
          ? code
          : "# 산책 실습\n> 준비물은 물과 운동화예요.\n1. 이동 경로를 짜요.\n  - 가까운 쉼터를 찾아요.\n2. 예상 시간을 적어요.\n|구간|시간|\n|---|---|\n|공원에서 선착장까지|15분|\n|선착장에서 정원까지|20분|\n" +
            code
      }
      summary="산책할 장소를 순서대로 기록해요."
    />
  )
}
