export type CommentsFlowProps = {
  comments: { id: string; parentId?: string; author: string; body: string }[]
  onReply: (id: string, body: string) => Promise<void>
  onEdit: (id: string, body: string) => Promise<void>
  onReact: (id: string, reaction: string) => void
}
