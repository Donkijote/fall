import type { PreviewLayoutProps } from "@/components";

import { SingStudyPreview } from "./sings/SingStudyPreview";

export function BigHouseSingPreview(props: PreviewLayoutProps = {}) {
  return <SingStudyPreview {...props} family="big-house" />;
}
