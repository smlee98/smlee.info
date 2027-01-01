"use client"

import { useState, type ComponentProps } from "react"
import { MapPin } from "lucide-react"
import { AspectRatio as AspectRatioPrimitive } from "radix-ui"

import { Button } from "./button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "./empty-state"
import styles from "./map.module.css"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select"

function AspectRatio({
  ...props
}: ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />
}

export type Place = { id: string; name: string; x: number; y: number }
export type Region = { name: string; places: Place[] }
type MapProps = {
  regions: Region[]
  showList?: boolean
  onSelect?: (place: Place) => void
}

function Park() {
  return (
    <svg
      className={styles.park}
      viewBox="0 0 400 240"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        fill="var(--green)"
        d="M0 0H134L113 52L69 67L0 40ZM0 125L87 104L131 124L150 188L99 240H0ZM236 0H400V98L332 76L274 78L244 50ZM305 151L400 132V240H288Z"
      />
      <path
        fill="var(--water)"
        d="M139 -8C184 38 161 77 214 107S287 159 252 251H294C338 151 300 115 244 83S223 25 179 -8Z"
      />
      <g fill="var(--block)" stroke="var(--edge)" strokeWidth="1.4">
        <path d="M5 58L42 73L33 95L0 90ZM54 76L86 83L80 99L45 95ZM111 83L142 77L149 98L124 105ZM153 148L181 141L191 165L161 174ZM185 190L201 187L207 213L191 218ZM145 206L167 193L176 216L150 230ZM311 94L336 89L350 109L320 117ZM354 90L400 102V114L364 115ZM322 126L347 122L349 139L328 144ZM361 126L390 119L394 135L365 139Z" />
      </g>
      <g
        fill="none"
        stroke="var(--path)"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          strokeWidth="9"
          d="M-5 111L96 95L132 113L216 93L278 115L312 120L405 112M83 -5L96 95L122 143L136 186L127 248M310 -5L287 59L278 115L309 179L343 246"
        />
        <path
          strokeWidth="5"
          d="M0 45L83 73L134 57L150 18M0 184L51 179L122 143L181 118L205 130L232 171L214 243M233 0L241 31L287 59L324 71L400 42M313 181L345 157L402 158M288 239L311 180"
        />
        <path
          strokeWidth="2"
          d="M15 0L21 29L45 40L54 22L79 16M18 146L50 160L70 148L77 122L99 128M77 237L70 214L39 210L20 222M259 11L261 32L291 39M328 13L321 40L356 57L396 49M354 207L383 205L401 189"
        />
      </g>
      <g fill="var(--tree)">
        {[
          [16, 11],
          [30, 15],
          [58, 24],
          [110, 13],
          [117, 24],
          [23, 169],
          [40, 139],
          [54, 143],
          [23, 204],
          [55, 201],
          [92, 199],
          [100, 209],
          [120, 224],
          [262, 15],
          [278, 19],
          [317, 21],
          [338, 36],
          [365, 15],
          [371, 28],
          [354, 168],
          [361, 181],
          [385, 169],
          [372, 226],
        ].map(([x, y]) => (
          <circle key={x + "-" + y} cx={x} cy={y} r={5} />
        ))}
      </g>
    </svg>
  )
}

export function Map({ regions, showList = false, onSelect }: MapProps) {
  const [region, setRegion] = useState(regions[0]?.name)
  const [selected, setSelected] = useState<string>()
  const places = regions.find((item) => item.name === region)?.places ?? []
  function choose(place: Place) {
    setSelected(place.id)
    onSelect?.(place)
  }
  return (
    <div data-slot="map" className={styles.map}>
      {regions.length > 1 && (
        <Select
          value={region}
          onValueChange={(value) => {
            setRegion(value)
            setSelected(undefined)
          }}
        >
          <SelectTrigger className={styles.select} aria-label="지역">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {regions.map((item) => (
              <SelectItem key={item.name} value={item.name}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {places.length ? (
        <>
          <AspectRatio ratio={5 / 3}>
            <div
              className={styles.land}
              role="group"
              aria-label="지도에서 장소 선택"
            >
              <Park />
              {places.map((place) => (
                <button
                  key={place.id}
                  type="button"
                  className={styles.pin}
                  style={{ left: place.x + "%", top: place.y + "%" }}
                  aria-pressed={place.id === selected}
                  onClick={() => choose(place)}
                >
                  <MapPin aria-hidden size={30} strokeWidth={1.75} />
                  <span>{place.name}</span>
                </button>
              ))}
            </div>
          </AspectRatio>
          {showList && (
            <div className={styles.list} role="group" aria-label="장소 목록">
              {places.map((place) => (
                <Button
                  key={place.id}
                  variant="weak"
                  size="sm"
                  color={place.id === selected ? "primary" : "dark"}
                  aria-pressed={place.id === selected}
                  onClick={() => choose(place)}
                >
                  {place.name}
                </Button>
              ))}
            </div>
          )}
        </>
      ) : (
        <Empty role="status">
          <EmptyHeader>
            <EmptyTitle>등록된 장소가 없어요</EmptyTitle>
            <EmptyDescription>다른 지역을 선택해 보세요.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
