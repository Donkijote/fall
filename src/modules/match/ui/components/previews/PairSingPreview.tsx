import type { PreviewLayoutProps } from "@/components";

import { SingStudyPreview } from "./sings/SingStudyPreview";

export function PairSingPreview(props: PreviewLayoutProps = {}) {
  return <SingStudyPreview {...props} family="pair" />;
}
