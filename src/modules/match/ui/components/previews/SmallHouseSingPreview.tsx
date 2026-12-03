import type { PreviewLayoutProps } from "@/components";

import { SingStudyPreview } from "./sings/SingStudyPreview";

export function SmallHouseSingPreview(props: PreviewLayoutProps = {}) {
  return <SingStudyPreview {...props} family="small-house" />;
}
