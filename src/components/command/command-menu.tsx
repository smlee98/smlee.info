"use client"

import React, { useCallback, useMemo, useState } from "react"
import { useRouter } from "@bprogress/next/app"
import {
  BoxIcon,
  BriefcaseBusinessIcon,
  BuildingIcon,
  CircleCheckBigIcon,
  CornerDownLeftIcon,
  FileTextIcon,
  GraduationCapIcon,
  LayersIcon,
  MonitorIcon,
  MoonStarIcon,
  RssIcon,
  SunMediumIcon,
  SwatchBookIcon,
  TextInitialIcon,
} from "lucide-react"
import { useTheme } from "next-themes"

import { documentName } from "@/lib/component-name"
import { trackEvent } from "@/lib/events"
import { useClickSound } from "@/hooks/soundcn/use-click-sound"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"
import { NewsIcon, ReactIcon } from "@/components/icons"
import { SmLeeMark } from "@/components/icons/smlee-mark"
import { ComponentIcon } from "@/features/doc/components/component-icon"
import type { DocPreview } from "@/features/doc/types/document"
import { SOCIAL_ICONS } from "@/features/portfolio/components/social-link-icons"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import catalog from "@/features/system/data/catalog.json"
import { normalize } from "@/features/system/search/search"

type CommandKind = "command" | "page" | "link" | "component"

type CommandLinkItem = {
  title: string
  href: string
  kind: CommandKind
  icon?: React.ReactElement
  iconImage?: string
  shortcut?: string
  keywords?: string[]
  openInNewTab?: boolean
}

const MENU_LINKS: CommandLinkItem[] = [
  {
    title: "홈",
    keywords: ["home"],
    href: "/",
    kind: "page",
    icon: <SmLeeMark />,
    shortcut: "GH",
  },
  {
    title: "컴포넌트",
    keywords: ["components"],
    href: "/components",
    kind: "page",
    icon: <ReactIcon />,
    shortcut: "GC",
  },
  {
    title: "블록",
    keywords: ["blocks", "컴포넌트"],
    href: "/components/blocks",
    kind: "page",
    icon: <LayersIcon />,
  },
  {
    title: "디자인 기준",
    keywords: ["foundations", "스타일"],
    href: "/foundations",
    kind: "page",
    icon: <SwatchBookIcon />,
  },
  {
    title: "블로그",
    keywords: ["blog"],
    href: "/blog",
    kind: "page",
    icon: <NewsIcon />,
    shortcut: "GL",
  },
]

const PORTFOLIO_LINKS: CommandLinkItem[] = [
  {
    title: "안녕하세요",
    keywords: ["hello"],
    href: "/#hello",
    kind: "page",
    icon: <TextInitialIcon />,
  },
  {
    title: "기술 스택",
    keywords: ["stack"],
    href: "/#stack",
    kind: "page",
    icon: <LayersIcon />,
  },
  {
    title: "경력",
    keywords: ["experience"],
    href: "/#experience",
    kind: "page",
    icon: <BriefcaseBusinessIcon />,
  },
  {
    title: "학력",
    keywords: ["education"],
    href: "/#education",
    kind: "page",
    icon: <GraduationCapIcon />,
  },
  {
    title: "프로젝트",
    keywords: ["projects"],
    href: "/#projects",
    kind: "page",
    icon: <BoxIcon />,
  },
  {
    title: "사내 프로젝트",
    keywords: ["work projects"],
    href: "/#work-projects",
    kind: "page",
    icon: <BuildingIcon />,
  },
  {
    title: "자격증",
    keywords: ["certifications"],
    href: "/#certs",
    kind: "page",
    icon: <CircleCheckBigIcon />,
  },
]

const SOCIAL_LINK_ITEMS: CommandLinkItem[] = SOCIAL_LINKS.map((item) => ({
  title: item.title,
  href: item.href,
  kind: "link",
  keywords: [item.name],
  icon: SOCIAL_ICONS[item.name],
  openInNewTab: true,
}))

const OTHER_LINK_ITEMS: CommandLinkItem[] = [
  {
    title: "llms.txt",
    href: "/llms.txt",
    kind: "link",
    icon: <FileTextIcon />,
    openInNewTab: true,
  },
  {
    title: "RSS 피드",
    keywords: ["rss feed"],
    href: "/rss",
    kind: "link",
    icon: <RssIcon />,
    openInNewTab: true,
  },
]

export default function CommandMenu({
  docs,
  open,
  setOpen,
}: {
  docs: DocPreview[]
  open: boolean
  setOpen: (open: boolean) => void
}) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  if (!open && query) setQuery("")

  const { setTheme } = useTheme()

  const [click] = useClickSound()

  const handleOpenLink = useCallback(
    (href: string, openInNewTab = false) => {
      setOpen(false)

      trackEvent({
        name: "command_menu_action",
        properties: {
          action: "navigate",
          href: href.startsWith("/components?q=") ? "/components" : href,
          open_in_new_tab: openInNewTab,
        },
      })

      if (openInNewTab) {
        window.open(href, "_blank", "noopener")
      } else if (
        location.pathname === "/components" &&
        href.startsWith("/components?q=")
      ) {
        // The gallery stays mounted. Update its client-side filters and keep Back.
        window.history.pushState(null, "", href)
        window.scrollTo({ top: 0, behavior: "instant" })
      } else {
        router.push(href)
      }
    },
    [router, setOpen]
  )

  const createThemeHandler = useCallback(
    (theme: "light" | "dark" | "system") => () => {
      click()
      setOpen(false)

      trackEvent({
        name: "command_menu_action",
        properties: {
          action: "change_theme",
          theme: theme,
        },
      })

      setTheme(theme)
    },
    [click, setTheme, setOpen]
  )

  const components = useMemo(
    () =>
      docs
        .filter((doc) => doc.category === "components")
        .sort((a, b) =>
          a.title.localeCompare(b.title, "en", {
            sensitivity: "base",
          })
        ),
    [docs]
  )

  const componentsGroup = useMemo(() => {
    if (!components || components.length === 0) {
      return null
    }

    return (
      <CommandGroup heading="컴포넌트">
        {components.map((component) => {
          return (
            <CommandItem
              key={component.slug}
              keywords={["component", "컴포넌트", component.title]}
              data-kind="component"
              onSelect={() => {
                handleOpenLink(`/components/${component.slug}`)
              }}
            >
              <ComponentIcon slug={component.slug} />
              <p className="line-clamp-1">{documentName(component.title)}</p>
            </CommandItem>
          )
        })}
      </CommandGroup>
    )
  }, [components, handleOpenLink])

  const blogLinks = useMemo(
    () =>
      docs
        .filter((doc) => doc.category !== "components")
        .map<CommandLinkItem>((doc) => ({
          title: doc.title,
          href: `/blog/${doc.slug}`,
          kind: "page",
          keywords: ["blog", "블로그"],
        })),
    [docs]
  )

  const term = query.trim()
  const componentMatch =
    term &&
    catalog.some(
      ({ name, slug }) =>
        normalize(name) === normalize(term) ||
        normalize(slug) === normalize(term)
    )
  const openResults = () =>
    handleOpenLink("/components?" + new URLSearchParams({ q: term }))
  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput
        value={query}
        onValueChange={setQuery}
        aria-label="사이트 검색어"
        placeholder="페이지, 글, 컴포넌트 찾기"
      />

      <div className="rounded-xl bg-background ring-1 ring-border">
        <CommandList className="min-h-80 scroll-fade">
          <CommandEmpty>
            <p className="font-sans font-medium">찾는 결과가 없어요</p>
            {term && (
              <button
                type="button"
                className="mt-2 text-sm underline underline-offset-4"
                onClick={openResults}
              >
                컴포넌트 목록에서 검색하기
              </button>
            )}
          </CommandEmpty>

          {componentMatch && (
            <CommandGroup heading="컴포넌트 목록">
              <CommandItem
                value={query}
                data-kind="component"
                onSelect={openResults}
              >
                <BoxIcon />
                <span className="truncate">‘{term}’ 검색 결과 보기</span>
              </CommandItem>
            </CommandGroup>
          )}
          <CommandLinkGroup
            heading="페이지"
            links={MENU_LINKS}
            onLinkSelect={handleOpenLink}
          />

          <CommandLinkGroup
            heading="포트폴리오"
            links={PORTFOLIO_LINKS}
            onLinkSelect={handleOpenLink}
          />

          {componentsGroup}

          <CommandLinkGroup
            heading="블로그 글"
            links={blogLinks}
            fallbackIcon={<NewsIcon />}
            onLinkSelect={handleOpenLink}
          />

          <CommandLinkGroup
            heading="연락처"
            links={SOCIAL_LINK_ITEMS}
            onLinkSelect={handleOpenLink}
          />

          <CommandGroup heading="화면 모드">
            <CommandItem
              keywords={["theme", "light", "테마"]}
              data-kind="command"
              onSelect={createThemeHandler("light")}
            >
              <SunMediumIcon />
              밝게 보기
            </CommandItem>
            <CommandItem
              keywords={["theme", "dark", "테마"]}
              data-kind="command"
              onSelect={createThemeHandler("dark")}
            >
              <MoonStarIcon />
              어둡게 보기
            </CommandItem>
            <CommandItem
              keywords={["theme", "system", "테마"]}
              data-kind="command"
              onSelect={createThemeHandler("system")}
            >
              <MonitorIcon />
              기기 설정 따르기
            </CommandItem>
          </CommandGroup>

          <CommandLinkGroup
            heading="다른 링크"
            links={OTHER_LINK_ITEMS}
            onLinkSelect={handleOpenLink}
          />
        </CommandList>
      </div>

      <CommandMenuFooter />
    </CommandDialog>
  )
}

function CommandLinkGroup({
  heading,
  links,
  fallbackIcon,
  onLinkSelect,
}: {
  heading: string
  links: CommandLinkItem[]
  fallbackIcon?: React.ReactElement
  onLinkSelect: (href: string, openInNewTab?: boolean) => void
}) {
  return (
    <CommandGroup heading={heading}>
      {links.map((link) => {
        const icon = link?.icon ?? fallbackIcon ?? <React.Fragment />

        return (
          <CommandItem
            key={link.href}
            keywords={link.keywords}
            data-kind={link.kind}
            onSelect={() => onLinkSelect(link.href, link.openInNewTab)}
          >
            {link?.iconImage ? (
              <img
                className="size-4 rounded-sm"
                src={link.iconImage}
                alt={link.title}
              />
            ) : (
              icon
            )}

            <p className="line-clamp-1">{link.title}</p>

            {link.shortcut && (
              <CommandShortcut className="font-mono tracking-[0.2em] max-sm:hidden">
                {link.shortcut}
              </CommandShortcut>
            )}
          </CommandItem>
        )
      })}
    </CommandGroup>
  )
}

function CommandMenuFooter() {
  return (
    <>
      <div className="flex h-10" />

      <div className="absolute inset-x-0 bottom-0 flex h-10 items-center justify-between gap-2 rounded-b-2xl px-4 text-xs font-medium">
        <SmLeeMark className="size-6 text-muted-foreground" />

        <div className="flex items-center gap-2 max-sm:hidden">
          <span className="hidden group-has-[[data-kind=page][aria-selected=true]]/commands:inline">
            페이지로 이동
          </span>
          <span className="hidden group-has-[[data-kind=link][aria-selected=true]]/commands:inline">
            링크 열기
          </span>
          <span className="hidden group-has-[[data-kind=command][aria-selected=true]]/commands:inline">
            적용
          </span>
          <span className="hidden group-has-[[data-kind=component][aria-selected=true]]/commands:inline">
            컴포넌트 보기
          </span>
          <Kbd>
            <CornerDownLeftIcon />
          </Kbd>
        </div>
      </div>
    </>
  )
}
