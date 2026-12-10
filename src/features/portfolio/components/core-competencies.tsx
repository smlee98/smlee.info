import { ArrowRightIcon } from "lucide-react"

import { CORE_COMPETENCIES } from "../data/core-competencies"
import { Panel, PanelContent, PanelHeader, PanelTitle } from "./panel"
import { PanelTitleCopy } from "./panel-title-copy"

const ID = "core-competencies"
const TITLE_ID = `${ID}-title`

export function CoreCompetencies() {
  return (
    <Panel id={ID} aria-labelledby={TITLE_ID}>
      <PanelHeader>
        <PanelTitle id={TITLE_ID}>
          <a href={`#${ID}`}>핵심 역량</a>
          <PanelTitleCopy id={ID} />
        </PanelTitle>
      </PanelHeader>

      <PanelContent>
        <ul role="list" className="grid gap-3 sm:grid-cols-2">
          {CORE_COMPETENCIES.map(
            ({ title, description, example, href, Icon }) => (
              <li
                key={title}
                className="flex flex-col gap-2 rounded-lg border border-line bg-muted/30 p-4"
              >
                <h3 className="flex items-center gap-2 font-medium">
                  <Icon
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  {title}
                </h3>
                <p className="text-sm/relaxed text-muted-foreground">
                  {description}
                </p>
                <a
                  href={href}
                  className="mt-auto inline-flex w-fit items-center gap-1.5 pt-1 text-sm link-underline"
                >
                  <span>{example}</span>
                  <ArrowRightIcon
                    className="size-3.5 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                </a>
              </li>
            )
          )}
        </ul>
      </PanelContent>
    </Panel>
  )
}
