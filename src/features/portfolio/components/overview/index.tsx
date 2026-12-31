import { decodePhoneNumber } from "@/utils/string"
import { urlToName } from "@/utils/url"
import { LinkIcon, MapPinIcon } from "lucide-react"

import { formatPhoneNumber } from "@/lib/libphonenumber"
import { USER } from "@/features/portfolio/data/user"

import { Panel, PanelContent } from "../panel"
import { CurrentLocalTimeItem } from "./current-local-time-item"
import { EmailItem } from "./email-item"
import {
  IntroItem,
  IntroItemContent,
  IntroItemIcon,
  IntroItemLink,
} from "./intro-item"
import { JobItem } from "./job-item"
import { PhoneItem } from "./phone-item"

export function Overview() {
  return (
    <Panel className="screen-line-bottom-none">
      <h2 className="sr-only">기본 정보</h2>

      <PanelContent className="grid grid-cols-1 gap-x-4 gap-y-2.5 @min-[40rem]/site:grid-cols-2">
        {USER.jobs.length > 0 ? (
          USER.jobs.map((job, index) => <JobItem key={index} {...job} />)
        ) : (
          <JobItem title={USER.jobTitle} />
        )}

        <IntroItem>
          <IntroItemIcon>
            <MapPinIcon />
          </IntroItemIcon>
          <IntroItemContent>
            <IntroItemLink
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(USER.address)}`}
              aria-label={`지역: ${USER.address}`}
            >
              {USER.address}
            </IntroItemLink>
          </IntroItemContent>
        </IntroItem>

        <CurrentLocalTimeItem timeZone={USER.timeZone} />

        <PhoneItem
          phoneNumberB64={USER.phoneNumberB64}
          formattedB64={btoa(
            formatPhoneNumber(decodePhoneNumber(USER.phoneNumberB64))
          )}
        />

        <EmailItem emailB64={USER.emailB64} />

        <IntroItem>
          <IntroItemIcon>
            <LinkIcon />
          </IntroItemIcon>
          <IntroItemContent>
            <IntroItemLink
              href={USER.website}
              aria-label={`개인 사이트: ${urlToName(USER.website)}`}
            >
              {urlToName(USER.website)}
            </IntroItemLink>
          </IntroItemContent>
        </IntroItem>
      </PanelContent>

      <div className="pointer-events-none absolute top-px bottom-0 left-1/2 -z-1 w-px -translate-x-2.25 bg-[linear-gradient(to_bottom,var(--line)_4px,transparent_2px)] bg-size-[1px_6px] bg-repeat-y @max-[40rem]/site:hidden" />
    </Panel>
  )
}
