import { addQueryParams } from "@/utils/url"
import { BriefcaseBusinessIcon, CodeXmlIcon, LightbulbIcon } from "lucide-react"

import { UTM_PARAMS } from "@/config/site"
import type { User } from "@/features/portfolio/types/user"

import {
  IntroItem,
  IntroItemContent,
  IntroItemIcon,
  IntroItemLink,
} from "./intro-item"

type JobItemProps = User["jobs"][number] | { title: string; company?: never }

export function JobItem(job: JobItemProps) {
  return (
    <IntroItem className="@min-[40rem]/site:col-span-2">
      <IntroItemIcon>{getJobIcon(job.title)}</IntroItemIcon>

      <IntroItemContent>
        {job.title}
        {job.company && (
          <>
            {" "}
            <span aria-label="at">@</span>
            <IntroItemLink
              className="ml-0.5 font-medium"
              {...(job.experienceId
                ? {
                    href: `#experience-${job.experienceId}`,
                    target: "_self",
                    rel: "",
                  }
                : {
                    href: addQueryParams(job.website, UTM_PARAMS),
                  })}
            >
              {job.company}
            </IntroItemLink>
          </>
        )}
      </IntroItemContent>
    </IntroItem>
  )
}

function getJobIcon(title: string) {
  if (/(developer|engineer)/i.test(title)) {
    return <CodeXmlIcon />
  }

  if (/(founder|co-founder)/i.test(title)) {
    return <LightbulbIcon />
  }

  return <BriefcaseBusinessIcon />
}
