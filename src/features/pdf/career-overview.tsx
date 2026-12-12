import { Circle, G, Line, Path, Svg, Text, View } from "@react-pdf/renderer"

import {
  CareerOverviewDrawing,
  type CareerOverviewPrimitives,
} from "@/features/portfolio/components/experiences/career-overview-drawing"
import {
  CAREER_OVERVIEW_CHART as chart,
  type PortfolioCareerOverview,
} from "@/features/portfolio/components/experiences/portfolio-career-overview-layout"
import {
  RAG_CAREER_STAGES,
  RPA_TO_WEB_STORY,
} from "@/features/portfolio/data/projects"

import { PdfMarkdown } from "./markdown"
import { COLORS, styles } from "./styles"

const careerStory = [
  RPA_TO_WEB_STORY,
  ...Object.values(RAG_CAREER_STAGES),
].join("\n\n")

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
    <View wrap={false} style={styles.section}>
      <Text style={styles.sectionTitle}>경력 노선도</Text>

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
        <Text
          style={{
            position: "absolute",
            left: 0,
            top: overview.employment.y - 5,
            color: chart.labelsColor,
            fontSize: 8,
            lineHeight: 1.25,
            fontWeight: 600,
          }}
        >
          재직
        </Text>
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

      <View style={{ marginTop: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "baseline" }}>
          <Text style={{ fontSize: 8.5, fontWeight: 600, color: COLORS.ink }}>
            {overview.employment.label} 재직
          </Text>
          <Text style={{ fontSize: 8, color: COLORS.muted, marginLeft: 8 }}>
            {overview.employment.period}
          </Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            marginTop: 6,
          }}
        >
          {overview.employmentRoutes.map((route) => (
            <View
              key={route.id}
              style={{ width: "50%", paddingRight: 12, marginBottom: 5 }}
            >
              <RouteLegend route={route} />
            </View>
          ))}
        </View>
      </View>
      {overview.personalRoutes.length > 0 && (
        <View
          style={{
            marginTop: 6,
            paddingTop: 6,
            borderTopWidth: 0.6,
            borderTopColor: COLORS.line,
          }}
        >
          {overview.personalRoutes.map((route) => (
            <RouteLegend key={route.id} route={route} />
          ))}
        </View>
      )}
      <View style={{ marginTop: 12 }}>
        <PdfMarkdown>{careerStory}</PdfMarkdown>
      </View>
    </View>
  )
}

function RouteLegend({
  route,
}: {
  route: PortfolioCareerOverview["routes"][number]
}) {
  const { number, title, color, projects } = route
  return (
    <View style={{ flexDirection: "row" }}>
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
  )
}
