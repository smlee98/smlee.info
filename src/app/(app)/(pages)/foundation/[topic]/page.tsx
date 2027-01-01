import { notFound } from "next/navigation"

import { ColorArticle } from "@/features/smlee-comparison/guide/color"
import { DataVisualizationArticle } from "@/features/smlee-comparison/guide/data-visualization"
import {
  AccessibilityArticle,
  ThemeArticle,
  WritingArticle,
} from "@/features/smlee-comparison/guide/experience"
import { Guide } from "@/features/smlee-comparison/guide/guide"
import {
  FeedbackArticle,
  GlassArticle,
  MotionArticle,
  StateArticle,
} from "@/features/smlee-comparison/guide/interaction"
import { TokensArticle } from "@/features/smlee-comparison/guide/tokens"
import {
  documents,
  isTopicId,
  topics,
} from "@/features/smlee-comparison/guide/topics"
import { ValidationArticle } from "@/features/smlee-comparison/guide/validation"
import {
  IconsArticle,
  LayoutArticle,
  RadiusArticle,
  SpacingArticle,
  SurfaceArticle,
  TypographyArticle,
} from "@/features/smlee-comparison/guide/visual"
import { section } from "@/features/smlee/docs/metadata"

const articles = {
  tokens: TokensArticle,
  color: ColorArticle,
  typography: TypographyArticle,
  icons: IconsArticle,
  spacing: SpacingArticle,
  layout: LayoutArticle,
  radius: RadiusArticle,
  surface: SurfaceArticle,
  "data-visualization": DataVisualizationArticle,
  motion: MotionArticle,
  state: StateArticle,
  glass: GlassArticle,
  feedback: FeedbackArticle,
  validation: ValidationArticle,
  accessibility: AccessibilityArticle,
  theme: ThemeArticle,
  writing: WritingArticle,
}

type Props = { params: Promise<{ topic: string }> }

export function generateStaticParams() {
  return topics.map((topic) => ({ topic }))
}

async function getTopic({ params }: Props) {
  const { topic } = await params
  if (!isTopicId(topic)) notFound()
  return topic
}

export async function generateMetadata(props: Props) {
  const topic = await getTopic(props)
  const { title, href, lead } = documents[topic]
  return section(title + " · 디자인 기준", href, lead)
}

export default async function Page(props: Props) {
  const topic = await getTopic(props)
  const Article = articles[topic]
  return (
    <Guide page={topic}>
      <Article />
    </Guide>
  )
}
