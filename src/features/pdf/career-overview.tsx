import { Circle, G, Line, Path, Svg, Text, View } from "@react-pdf/renderer"

import {
  CareerOverviewDrawing,
  type CareerOverviewPrimitives,
} from "@/features/portfolio/components/experiences/career-overview-drawing"
import {
  CAREER_OVERVIEW_CHART as chart,
  type PortfolioCareerOverview,
} from "@/features/portfolio/components/experiences/portfolio-career-overview-layout"

import { COLORS } from "./styles"

const primitives: CareerOverviewPrimitives = {
  Line: (props) => <Line {...props} />,
  Circle: (props) => <Circle {...props} />,
  Path: (props) => <Path {...props} />,
  Group: (props) => <G {...props} />,
}

export function PdfCareerOverview({
  overview,
}: {
  overview: PortfolioCareerOverview
}) {
  return (
    <View
      wrap={false}
      style={{
        marginTop: 9,
        padding: 9,
        borderWidth: 1,
        borderColor: COLORS.line,
        borderRadius: 5,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: 6,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            lineHeight: 1.25,
            fontWeight: 600,
            color: COLORS.ink,
          }}
        >
          경력 노선도
        </Text>
        <Text style={{ fontSize: 8, lineHeight: 1.25, color: COLORS.muted }}>
          {overview.employment.label} · {overview.employment.period}
        </Text>
      </View>

      <View style={{ height: chart.height }}>
        <Svg
          width="100%"
          height={chart.height}
          viewBox={chart.viewBox}
          preserveAspectRatio="none"
        >
          <CareerOverviewDrawing overview={overview} primitives={primitives} />
        </Svg>
        {overview.years.map(({ year, x }) => (
          <Text
            key={year}
            style={{
              position: "absolute",
              left: `${(x / chart.width) * 100}%`,
              top: 0,
              width: 24,
              marginLeft: -12,
              textAlign: "center",
              fontSize: 8,
              lineHeight: 1.25,
              color: chart.labelsColor,
            }}
          >
            {year}
          </Text>
        ))}
        {overview.routes.map(({ id, number, color, y }) => (
          <Text
            key={id}
            style={{
              position: "absolute",
              left: 0,
              top: y - 5,
              color,
              fontSize: 8,
              lineHeight: 1.25,
              fontWeight: 600,
            }}
          >
            {number}
          </Text>
        ))}
      </View>

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          borderTopWidth: 1,
          borderColor: COLORS.line,
          paddingTop: 4,
        }}
      >
        {overview.routes.map(({ id, number, title, color, projects }) => (
          <View
            key={id}
            style={{
              width: "50%",
              flexDirection: "row",
              paddingRight: 6,
              paddingTop: 4,
            }}
          >
            <Text
              style={{
                fontSize: 8,
                lineHeight: 1.25,
                color,
                width: 17,
                flexShrink: 0,
                fontWeight: 600,
              }}
            >
              {number}
            </Text>
            <View style={{ flexShrink: 1 }}>
              <Text
                style={{
                  fontSize: 8.5,
                  lineHeight: 1.25,
                  color: COLORS.ink,
                  fontWeight: 600,
                }}
              >
                {title}
              </Text>
              <Text
                style={{
                  fontSize: 8,
                  lineHeight: 1.25,
                  color: COLORS.body,
                  marginTop: 1,
                }}
              >
                {projects.join(" · ")}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  )
}
