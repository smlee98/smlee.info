import type { Registry } from "shadcn/schema"

export const components: Registry["items"] = [
  {
    name: "contribution-graph",
    type: "registry:component",
    title: "Contribution Graph",
    description:
      "A GitHub-style contribution graph component that displays activity levels over time.",
    dependencies: ["date-fns"],
    files: [
      {
        path: "components/contribution-graph/contribution-graph.tsx",
        type: "registry:component",
        target: "@components/contribution-graph.tsx",
      },
    ],
    categories: ["data-display"],
    docs: "https://www.kibo-ui.com/components/contribution-graph",
  },
]
