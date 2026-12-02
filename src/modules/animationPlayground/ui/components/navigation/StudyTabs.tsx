import { ActionButton } from "@/components";
import { Badge } from "@/components/ui/badge";
import { TabsList } from "@/components/ui/tabs";

import { Tabs } from "@base-ui/react/tabs";

import { lessonsByStudy, studies } from "../../../application/catalog";

export function StudyTabs({ study }: { study: string }) {
  const choices = [
    ...studies.map((item) => ({ ...item, count: lessonsByStudy[item.value].length })),
    { value: "points", label: "Points", count: undefined },
    { value: "sings", label: "Sings", count: undefined },
  ];
  return (
    <TabsList
      aria-label="Animation studies"
      variant="line"
      className="max-w-full flex-wrap justify-start gap-2 rounded-md group-data-horizontal/tabs:h-auto"
    >
      {choices.map(({ value, label, count }) => (
        <Tabs.Tab
          key={value}
          value={value}
          render={<ActionButton tone={study === value ? "primary" : "quiet"} />}
        >
          {label}
          {count !== undefined && <Badge variant="outline">{count}</Badge>}
        </Tabs.Tab>
      ))}
    </TabsList>
  );
}
