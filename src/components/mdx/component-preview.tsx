"use client"

import React, { useMemo, useState } from "react"
import { Repeat, Settings2 } from "lucide-react"
import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"
import { Button } from "@/components/base/ui/button"
import {
  Tabs,
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsTrigger,
} from "@/components/base/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/base/ui/tooltip"
import { Code as CodeInline } from "@/components/base/ui/typography"
import { CodeCollapsibleWrapper } from "@/components/mdx/code-collapsible-wrapper"
import { OpenInV0Button } from "@/components/mdx/v0-open-button"
import { Index } from "@/registry/__index__"

export function ComponentPreview({
  playground,
  className,
  name,
  openInV0Url,
  customizeUrl,
  canReplay = false,
  prose = false,
  codeCollapsible = false,
  remountOnThemeChange = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  name: string
  playground?: React.ReactNode
  openInV0Url?: string
  customizeUrl?: string
  canReplay?: boolean
  prose?: boolean
  codeCollapsible?: boolean
  remountOnThemeChange?: boolean
}) {
  const { resolvedTheme } = useTheme()

  const [replay, setReplay] = useState(0)

  const Codes = React.Children.toArray(children) as React.ReactElement[]
  const Code = Codes[0]

  const Preview = useMemo(() => {
    const Component = Index[name]?.component

    if (!Component) {
      return (
        <p className="text-sm text-muted-foreground">
          <CodeInline>{name}</CodeInline> 미리보기를 찾지 못했어요.
        </p>
      )
    }

    return <Component />
  }, [name])

  return (
    <div
      className={cn(
        "my-[1.25em] rounded-xl bg-surface inset-ring-1 inset-ring-border/64",
        prose === false && "not-prose",
        className
      )}
      {...props}
    >
      <Tabs
        defaultValue={playground ? "playground" : "preview"}
        className="gap-0"
      >
        <div className="z-1 px-4">
          <TabsList className="h-10 rounded-none bg-transparent p-0 inset-ring-0 dark:bg-transparent [&_svg]:me-2 [&_svg]:size-4 [&_svg]:text-muted-foreground">
            {playground && (
              <TabsTrigger
                className="h-7 rounded-lg p-0 px-2"
                value="playground"
              >
                직접 써 보기
              </TabsTrigger>
            )}
            <TabsTrigger className="h-7 rounded-lg p-0 px-2" value="preview">
              {playground ? "기본 예제" : "미리보기"}
            </TabsTrigger>
            <TabsTrigger className="h-7 rounded-lg p-0 px-2" value="code">
              {playground ? "기본 코드" : "코드"}
            </TabsTrigger>

            <TabsIndicator className="h-0.5 translate-y-px rounded-none bg-foreground ring-0 dark:bg-foreground" />
          </TabsList>
        </div>

        {playground && (
          <TabsContent className="min-w-0 px-1 pb-1" value="playground">
            {playground}
          </TabsContent>
        )}
        <TabsContent className="px-1 pb-1" value="preview">
          <div
            data-slot="preview"
            data-show-buttons={canReplay || !!customizeUrl || !!openInV0Url}
            className="relative rounded-[9px] border bg-background p-2 data-[show-buttons=true]:py-8.75"
          >
            {(canReplay || customizeUrl || openInV0Url) && (
              <div
                data-slot="buttons"
                className="absolute top-0.75 right-0.75 flex items-center"
              >
                {canReplay && (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          className="size-7 rounded-[5px] border-none"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="동작 다시 보기"
                          onClick={() => setReplay((v) => v + 1)}
                        >
                          <Repeat />
                        </Button>
                      }
                    />
                    <TooltipContent>동작 다시 보기</TooltipContent>
                  </Tooltip>
                )}

                {customizeUrl && (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          className="size-7 rounded-[5px] border-none"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="설정 바꿔 보기"
                          nativeButton={false}
                          render={
                            <a
                              href={customizeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Settings2 />
                            </a>
                          }
                        />
                      }
                    />
                    <TooltipContent>설정 바꿔 보기</TooltipContent>
                  </Tooltip>
                )}

                {openInV0Url && (
                  <OpenInV0Button
                    className="h-7 rounded-[5px]"
                    url={openInV0Url}
                  />
                )}
              </div>
            )}

            <div
              key={`${replay}-${remountOnThemeChange ? (resolvedTheme ?? "system") : "static"}`}
              data-slot="component-preview"
              className="flex min-h-72 items-center justify-center font-sans"
            >
              <React.Suspense
                fallback={
                  <div className="flex items-center justify-center text-sm text-muted-foreground">
                    미리보기를 불러오고 있어요
                  </div>
                }
              >
                {Preview}
              </React.Suspense>
            </div>
          </div>
        </TabsContent>

        <TabsContent
          value="code"
          className={cn(
            "**:data-rehype-pretty-code-figure:m-0 **:data-rehype-pretty-code-figure:bg-transparent **:data-rehype-pretty-code-figure:pt-0 **:data-rehype-pretty-code-figure:inset-ring-0",
            "**:data-[slot=copy-button]:top-1 **:data-[slot=copy-button]:opacity-100",
            "**:data-fade-overlay:top-px"
          )}
        >
          {codeCollapsible ? (
            <CodeCollapsibleWrapper className="my-0">
              {Code}
            </CodeCollapsibleWrapper>
          ) : (
            Code
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
