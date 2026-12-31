import { Case, caseMetadata } from "../case";

export const metadata = caseMetadata("brainsafe");

export default function Page() {
  return <Case slug="brainsafe" />;
}
