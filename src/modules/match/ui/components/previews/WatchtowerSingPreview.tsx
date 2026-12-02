import type { PreviewLayoutProps } from "@/components";

import { SingStudyPreview } from "./sings/SingStudyPreview";

export function WatchtowerSingPreview(props: PreviewLayoutProps = {}) {
  return <SingStudyPreview {...props} family="watchtower" />;
}
