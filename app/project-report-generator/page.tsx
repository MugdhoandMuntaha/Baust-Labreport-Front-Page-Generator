"use client";

import ProjectCoverGenerator from "@/components/ProjectCoverGenerator";
import { PROJECT_REPORT_CONFIG } from "@/lib/projectCoverConfig";

export default function ProjectReportGeneratorPage() {
  return <ProjectCoverGenerator config={PROJECT_REPORT_CONFIG} />;
}
