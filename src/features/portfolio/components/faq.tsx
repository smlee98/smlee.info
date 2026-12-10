import { ArrowRightIcon } from "lucide-react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Message, MessageContent, MessageHeader } from "@/components/ui/message"
import {
  getFaqDocumentHref,
  PORTFOLIO_FAQ,
  PORTFOLIO_FAQ_TITLE,
} from "@/features/portfolio/data/faq"
import { USER } from "@/features/portfolio/data/user"

import { Panel, PanelContent, PanelHeader, PanelTitle } from "./panel"
import { PanelTitleCopy } from "./panel-title-copy"

const ID = "faq"
const TITLE_ID = `${ID}-title`

export function PortfolioFaq() {
  return (
    <Panel id={ID} aria-labelledby={TITLE_ID}>
      <PanelHeader>
        <PanelTitle id={TITLE_ID}>
          <a href={`#${ID}`}>{PORTFOLIO_FAQ_TITLE}</a>
          <PanelTitleCopy id={ID} />
        </PanelTitle>
      </PanelHeader>

      <PanelContent className="py-6">
        <PortfolioFaqThread />
      </PanelContent>
    </Panel>
  )
}

export function PortfolioFaqThread({
  absoluteLinks = false,
}: {
  absoluteLinks?: boolean
}) {
  return (
    <ol role="list" className="space-y-8">
      {PORTFOLIO_FAQ.map(({ id, question, answer, related }) => (
        <li key={id} className="space-y-3 print:break-inside-avoid">
          <Message align="end">
            <MessageContent>
              <Bubble className="max-w-[90%] sm:max-w-[80%]">
                <BubbleContent asChild>
                  <h3 className="font-medium text-pretty">{question}</h3>
                </BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>

          <Message>
            <MessageContent className="gap-1">
              <MessageHeader>{USER.displayName}</MessageHeader>
              <Bubble variant="outline" className="max-w-[93%]">
                <BubbleContent className="space-y-2 px-4 py-3 text-pretty">
                  {answer.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  <a
                    href={
                      absoluteLinks
                        ? getFaqDocumentHref(related.href)
                        : related.href
                    }
                    className="inline-flex items-center gap-1.5 text-xs link-underline"
                  >
                    {related.label}
                    <ArrowRightIcon
                      aria-hidden
                      className="size-3.5 shrink-0 text-muted-foreground"
                    />
                  </a>
                </BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
        </li>
      ))}
    </ol>
  )
}
