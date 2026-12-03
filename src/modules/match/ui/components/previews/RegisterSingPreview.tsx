import type { PreviewLayoutProps } from "@/components";

import { SingStudyPreview } from "./sings/SingStudyPreview";

export function RegisterSingPreview(props: PreviewLayoutProps = {}) {
  return <SingStudyPreview {...props} family="register" />;
}
