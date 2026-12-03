import type { PreviewLayoutProps } from "@/components";

import { SingStudyPreview } from "./sings/SingStudyPreview";

export function PatrolSingPreview(props: PreviewLayoutProps = {}) {
  return <SingStudyPreview {...props} family="patrol" />;
}
