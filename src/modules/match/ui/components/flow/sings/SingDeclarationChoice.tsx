import { ActionButton } from "@/components/actions/ActionButton";
import { FramedCard } from "@/components/surfaces/FramedCard";

export function SingDeclarationChoice({
  disabled,
  declare,
}: {
  disabled: boolean;
  declare: (declared: boolean) => void;
}) {
  return (
    <FramedCard className="absolute inset-x-4 bottom-[22%] z-30 mx-auto w-fit max-w-[calc(100%-2rem)] gap-2 p-3">
      <fieldset disabled={disabled} className="grid justify-items-center gap-2">
        <legend className="mb-2 w-full text-center title-type text-sm">Declare your hand</legend>
        <div className="flex flex-wrap justify-center gap-2">
          <ActionButton tone="primary" onClick={() => declare(true)}>
            I have a Sing
          </ActionButton>
          <ActionButton tone="outline" onClick={() => declare(false)}>
            No Sing
          </ActionButton>
        </div>
      </fieldset>
    </FramedCard>
  );
}
