import type { TopicId } from "./topics"

const art = {
  tokens: (
    <>
      <rect width="320" height="180" fill="#C0E4FF" />
      <path d="M0 60H320M0 120H320" stroke="#70B8F9" strokeWidth="1.5" />
      <g fontSize="34" fontWeight="750" letterSpacing="-1.3">
        <text x="20" y="42" fill="#337EC4">
          --text
        </text>
        <text x="20" y="102" fill="#0049AA">
          --primary
        </text>
        <text x="20" y="162" fill="#337EC4">
          --on-primary
        </text>
      </g>
    </>
  ),
  color: (
    <>
      <rect width="320" height="180" fill="#1C222B" />
      <g transform="rotate(-12 160 90)">
        <rect x="68" y="36" width="104" height="108" rx="22" fill="#F1F3F7" />
        <rect x="109" y="36" width="104" height="108" rx="22" fill="#56ADFF" />
        <rect x="150" y="36" width="104" height="108" rx="22" fill="#0084FF" />
        <circle cx="175" cy="119" r="7" fill="#1C222B" />
      </g>
    </>
  ),
  typography: (
    <>
      <rect width="320" height="180" fill="#005648" />
      <path
        d="M0 44H320M0 148H320M55 0V180M265 0V180"
        stroke="#A8F6C7"
        strokeOpacity=".6"
      />
      <text
        x="160"
        y="138"
        textAnchor="middle"
        fontSize="117"
        fontWeight="750"
        letterSpacing="-6"
        fill="#BAFFCD"
      >
        한글
      </text>
      <path d="M0 157H320" stroke="#A8F6C7" strokeDasharray="5 5" />
      <g fill="#D9FFE2">
        <circle cx="55" cy="44" r="3.5" />
        <circle cx="265" cy="44" r="3.5" />
        <circle cx="55" cy="148" r="3.5" />
        <circle cx="265" cy="148" r="3.5" />
      </g>
    </>
  ),
  icons: (
    <>
      <rect width="320" height="180" fill="#FF7424" />
      <g fill="none" stroke="#FFCE8B">
        <path d="M0 30H320M0 150H320M100 0V180M220 0V180" />
        <path d="M100 30L220 150M100 150L220 30" strokeDasharray="4 4" />
        <circle cx="160" cy="90" r="60" />
      </g>
      <path
        d="M120 56Q120 42 134 42H186Q200 42 200 56V135L160 111L120 135Z"
        fill="#FF7424"
        stroke="#FFF3BC"
        strokeWidth="10"
        strokeLinejoin="round"
      />
    </>
  ),
  spacing: (
    <>
      <rect width="320" height="180" fill="#E5D6FF" />
      <path d="M0 36H320M0 144H320" stroke="#B89CE2" />
      <rect x="42" y="36" width="84" height="108" rx="14" fill="#7644D5" />
      <rect x="194" y="36" width="84" height="108" rx="14" fill="#7644D5" />
      <g stroke="#5423AA" strokeWidth="3" fill="none">
        <path
          d="M126 16V164M194 16V164"
          strokeDasharray="4 4"
          strokeWidth="1.5"
        />
        <path
          d="M134 98H186M143 90L134 98L143 106M177 90L186 98L177 106"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </g>
      <text
        x="160"
        y="77"
        textAnchor="middle"
        fontWeight="700"
        fontSize="22"
        letterSpacing="-1"
        fill="#5423AA"
      >
        12px
      </text>
    </>
  ),
  layout: (
    <>
      <rect width="320" height="180" fill="#2867E8" />
      <g fill="#D8EDFF">
        <rect x="49" y="25" width="222" height="28" rx="6" />
        <rect x="49" y="61" width="58" height="94" rx="6" />
        <rect x="115" y="61" width="156" height="55" rx="6" fill="#8EC9FF" />
        <rect x="115" y="124" width="74" height="31" rx="6" />
        <rect x="197" y="124" width="74" height="31" rx="6" />
      </g>
    </>
  ),
  radius: (
    <>
      <rect width="320" height="180" fill="#FFED9D" />
      <path d="M115 180V88A50 50 0 0 1 165 38H320V180Z" fill="#FFA943" />
      <path
        d="M115 180V38H320M165 38V88H115"
        stroke="#B35602"
        strokeWidth="1.5"
        fill="none"
        strokeDasharray="5 5"
      />
      <path
        d="M115 88A50 50 0 0 1 165 38"
        fill="none"
        stroke="#8C4100"
        strokeWidth="3"
      />
      <circle cx="115" cy="88" r="5" fill="#8C4100" />
      <circle cx="165" cy="38" r="5" fill="#8C4100" />
      <text
        x="46"
        y="70"
        fill="#8C4100"
        fontSize="24"
        fontWeight="720"
        letterSpacing="-1"
      >
        14px
      </text>
    </>
  ),
  surface: (
    <>
      <rect width="320" height="180" fill="#FFC7E5" />
      <rect x="62" y="27" width="196" height="104" rx="16" fill="#EF71AD" />
      <rect
        x="62"
        y="40"
        width="196"
        height="104"
        rx="16"
        fill="#FF98C9"
        stroke="#FFDFEE"
        strokeWidth="2"
      />
      <rect x="62" y="53" width="196" height="104" rx="16" fill="#FFF8FC" />
      <rect x="91" y="81" width="106" height="14" rx="7" fill="#EE75AE" />
      <rect x="91" y="106" width="138" height="10" rx="5" fill="#F6C9DD" />
      <rect x="91" y="124" width="66" height="10" rx="5" fill="#F6C9DD" />
    </>
  ),
  "data-visualization": (
    <>
      <rect width="320" height="180" fill="#C0F1F1" />
      <path d="M0 46H320M0 90H320M0 134H320" stroke="#7DD5D9" />
      <g fill="#34AEBC">
        <rect x="39" y="92" width="34" height="42" rx="5" />
        <rect x="91" y="66" width="34" height="68" rx="5" />
        <rect x="195" y="100" width="34" height="34" rx="5" />
        <rect x="247" y="42" width="34" height="92" rx="5" />
      </g>
      <path
        d="M56 92L108 66L160 134L212 100L264 42"
        stroke="#005960"
        strokeWidth="5"
        strokeLinejoin="round"
        fill="none"
      />
      <g fill="#005960">
        <circle cx="56" cy="92" r="6" />
        <circle cx="108" cy="66" r="6" />
        <circle cx="212" cy="100" r="6" />
        <circle cx="264" cy="42" r="6" />
      </g>
      <circle
        cx="160"
        cy="134"
        r="10"
        fill="#C0F1F1"
        stroke="#005960"
        strokeWidth="5"
      />
    </>
  ),
  motion: (
    <>
      <rect width="320" height="180" fill="#0D3842" />
      <path d="M0 130H320" stroke="#60929F" strokeDasharray="4 4" />
      <path
        d="M44 130C136 130 128 38 214 38S258 57 276 57"
        fill="none"
        stroke="#76FFCE"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <g fill="#76FFCE">
        <circle cx="44" cy="130" r="10" />
        <circle cx="214" cy="38" r="7" />
        <circle cx="276" cy="57" r="17" />
      </g>
      <path
        d="M214 38V130M276 57V130"
        stroke="#76FFCE"
        strokeOpacity=".6"
        strokeDasharray="4 4"
      />
    </>
  ),
  state: (
    <>
      <rect width="320" height="180" fill="#D0F2E8" />
      <rect x="39" y="69" width="108" height="48" rx="24" fill="#A8B4C1" />
      <rect x="42.5" y="72.5" width="63" height="41" rx="20.5" fill="white" />
      <rect x="173" y="69" width="108" height="48" rx="24" fill="#0084FF" />
      <rect x="214.5" y="72.5" width="63" height="41" rx="20.5" fill="white" />
      <path
        d="M148 45H172M165 38L172 45L165 52"
        fill="none"
        stroke="#336F71"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  glass: (
    <>
      <rect width="320" height="180" fill="#94D6FF" />
      <rect x="32" y="79" width="256" height="22" rx="11" fill="#DAF3FF" />
      <path d="M43 79H160V101H43A11 11 0 0 1 43 79Z" fill="#0084FF" />
      <rect
        x="96"
        y="51"
        width="128"
        height="81"
        rx="40.5"
        fill="#125AC2"
        opacity=".19"
      />
      <rect
        x="96"
        y="47"
        width="128"
        height="80"
        rx="40"
        fill="#D4F4FF"
        fillOpacity=".55"
        stroke="white"
        strokeWidth="2"
      />
      <path d="M109 74H160V100H109Q101 87 109 74Z" fill="#279AFF" />
      <path d="M160 74H211Q219 87 211 100H160Z" fill="#EFFCFF" />
      <path
        d="M104 83Q109 54 138 54H183Q210 54 216 83M110 110Q118 120 139 120H183Q202 120 210 110"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  feedback: (
    <>
      <rect width="320" height="180" fill="#FF603F" />
      <path
        d="M117 26H203Q225 26 225 48V107Q225 129 203 129H166L133 153V129H117Q95 129 95 107V48Q95 26 117 26Z"
        fill="#FFF3D8"
      />
      <path
        d="M134 76L152 94L186 60"
        stroke="#ED4529"
        strokeWidth="12"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  validation: (
    <>
      <rect width="320" height="180" fill="#FFDFCA" />
      <rect
        x="48"
        y="42"
        width="224"
        height="72"
        rx="15"
        fill="#FFF7F1"
        stroke="#BD4038"
        strokeWidth="3"
      />
      <text
        x="70"
        y="91"
        fill="#8F3028"
        fontSize="36"
        fontWeight="650"
        letterSpacing="-1"
      >
        5명
      </text>
      <path d="M132 61V95" stroke="#BD4038" strokeWidth="3" />
      <circle cx="235" cy="78" r="18" fill="#BD4038" />
      <path
        d="M235 69V80M235 87V87.5"
        stroke="#FFF7F1"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <text
        x="49"
        y="143"
        fill="#982D27"
        fontSize="21"
        fontWeight="630"
        letterSpacing="-.6"
      >
        최대 4명까지 가능해요.
      </text>
    </>
  ),
  accessibility: (
    <>
      <rect width="320" height="180" fill="#4F42AC" />
      <circle
        cx="160"
        cy="90"
        r="67"
        fill="none"
        stroke="#B5AFFF"
        strokeWidth="2"
      />
      <circle cx="160" cy="50" r="13" fill="#EEE9FF" />
      <path
        d="M120 75Q160 88 200 75M160 83V102M160 102L140 130M160 102L180 130"
        stroke="#EEE9FF"
        strokeWidth="13"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  theme: (
    <>
      <rect width="320" height="180" fill="#FCE38A" />
      <path d="M160 0H320V180H160Z" fill="#1C222B" />
      <circle cx="80" cy="90" r="28" fill="#FF8B19" />
      <path
        d="M80 36V48M80 132V144M26 90H38M122 90H134M42 52L50 60M110 120L118 128M42 128L50 120M110 60L118 52"
        stroke="#FF8B19"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M234 48A43 43 0 1 0 282 104A44 44 0 0 1 234 48Z"
        fill="#C4DAFF"
      />
    </>
  ),
  writing: (
    <>
      <rect width="320" height="180" fill="#FFC8BD" />
      <path d="M0 124H320" stroke="#DF8171" strokeWidth="1.5" />
      <text
        x="148"
        y="111"
        textAnchor="middle"
        fill="#902C26"
        fontSize="58"
        letterSpacing="-3.5"
        fontWeight="700"
      >
        저장했어요
      </text>
      <path d="M275 56V124" stroke="#C83729" strokeWidth="5" />
    </>
  ),
} satisfies Record<TopicId, React.ReactNode>

export function TopicArt({ topic }: { topic: TopicId }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 320 180"
      width="100%"
      height="100%"
      style={{
        display: "block",
        fontFamily: "var(--font-wanted-sans)",
        letterSpacing: "normal",
      }}
    >
      {art[topic]}
    </svg>
  )
}
