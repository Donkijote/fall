import { ChoiceButton, ChoicePanel } from "@/components";
import { Badge } from "@/components/ui/badge";
import { TabsList } from "@/components/ui/tabs";

import { Tabs } from "@base-ui/react/tabs";

import { lessonsByStudy, studies, singStudyOrder } from "../../../application/catalog";

export function StudyTabs({ study }: { study: string }) {
  const choices = [
    ...studies.map((item) => ({ ...item, count: lessonsByStudy[item.value].length })),
    { value: "sings", label: "Sings", count: singStudyOrder.length },
  ];
  return (
    <TabsList
      render={<ChoicePanel />}
      aria-label="Animation studies"
      variant="line"
      className="grid w-full max-w-[40rem] grid-cols-4 gap-1 p-1.5 group-data-horizontal/tabs:h-auto data-[variant=line]:rounded-md"
    >
      {choices.map(({ value, label, count }) => (
        <ChoiceButton
          key={value}
          value={value}
          pressed={study === value}
          render={<Tabs.Tab value={value} />}
          className="flex min-w-0 items-center justify-center gap-2 px-2 text-center title-type text-xs font-normal text-artwork-foreground md:text-sm"
        >
          <span className="min-w-0 text-center whitespace-normal">{label}</span>
          <Badge
            variant="outline"
            className="shrink-0 items-center justify-center border-artwork-foreground/30 text-center leading-none text-artwork-foreground lining-nums tabular-nums"
          >
            {count}
          </Badge>
        </ChoiceButton>
      ))}
    </TabsList>
  );
}
