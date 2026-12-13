import type { DocSummary } from "@/features/doc/types/document"

import { PostItem } from "./post-item"

export function PostList({
  posts,
  filtered = false,
}: {
  posts: DocSummary[]
  filtered?: boolean
}) {
  return (
    <div className="relative pt-4">
      <ul className="grid grid-cols-1 gap-4">
        {posts.map((post, index) => (
          <li key={post.slug} className="screen-line-top screen-line-bottom">
            <PostItem
              post={post}
              imageLoading={index <= 3 ? "eager" : "lazy"}
            />
          </li>
        ))}

        {posts.length === 0 && (
          <li className="screen-line-top screen-line-bottom p-4">
            <div role="status" className="space-y-1 text-sm">
              <p className="font-medium">
                {filtered
                  ? "조건에 맞는 글이 없어요"
                  : "아직 올라온 글이 없어요"}
              </p>
              {filtered && (
                <p className="text-muted-foreground">
                  검색어를 바꾸거나 전체 글을 살펴보세요.
                </p>
              )}
            </div>
          </li>
        )}
      </ul>
    </div>
  )
}
