import { Prose } from "@/components/base/ui/typography"
import { Markdown } from "@/components/mdx/markdown"
import { HelloTitle } from "@/features/portfolio/components/hello-title"
import {
  Panel,
  PanelContent,
  PanelHeader,
} from "@/features/portfolio/components/panel"
import { HOME_INTRO } from "@/features/portfolio/data/user"

const ID = "hello"

export function Hello() {
  return (
    <Panel id={ID}>
      <PanelHeader>
        <HelloTitle />
      </PanelHeader>

      <PanelContent className="pt-5 pb-6">
        <Prose className="prose-p:my-4 prose-p:first:mt-0 prose-p:first:text-lg prose-p:first:font-medium prose-p:first:text-foreground prose-p:last:mb-0">
          <Markdown>{HOME_INTRO}</Markdown>
        </Prose>
      </PanelContent>
    </Panel>
  )
}
