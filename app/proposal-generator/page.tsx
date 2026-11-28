"use client";

import ProjectCoverGenerator from "@/components/ProjectCoverGenerator";
import { PROPOSAL_CONFIG } from "@/lib/projectCoverConfig";

export default function ProposalGeneratorPage() {
  return <ProjectCoverGenerator config={PROPOSAL_CONFIG} />;
}
