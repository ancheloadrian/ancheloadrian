import { Case, caseMetadata } from "../case";

export const metadata = caseMetadata("vouch-sales");

export default function Page() {
  return <Case slug="vouch-sales" />;
}
