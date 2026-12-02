import { ChoiceButton, ChoicePanel } from "@/components";
import { Badge } from "@/components/ui/badge";
import { TabsList } from "@/components/ui/tabs";

import { Tabs } from "@base-ui/react/tabs";

import { lessonsByStudy, studies } from "../../../application/catalog";

export function StudyTabs({ study }: { study: string }) {
  const choices = [
    ...studies.map((item) => ({ ...item, count: lessonsByStudy[item.value].length })),
    { value: "sings", label: "Sings", count: undefined },
  ];
  return (
    <TabsList
      render={<ChoicePanel />}
      aria-label="Animation studies"
      variant="line"
      className="max-w-full flex-wrap justify-start gap-1 p-1.5 group-data-horizontal/tabs:h-auto data-[variant=line]:rounded-md"
    >
      {choices.map(({ value, label, count }) => (
        <Tabs.Tab
          key={value}
          value={value}
          render={
            <ChoiceButton
              value={value}
              pressed={study === value}
              className="title-type font-normal text-artwork-foreground"
            />
          }
        >
          {label}
          {count !== undefined && (
            <Badge
              variant="outline"
              className="border-artwork-foreground/30 text-artwork-foreground"
            >
              {count}
            </Badge>
          )}
        </Tabs.Tab>
      ))}
    </TabsList>
  );
}
