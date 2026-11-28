export interface ProjectCoverFormData {
  department: string;
  courseTitle: string;
  courseNo: string;
  projectTitle: string;
  semester: string;
  submissionDate: string;
  students: { name: string; id: string }[];
  level: string;
  term: string;
  teachers: { name: string; designation: string }[];
}

export interface ProjectCoverConfig {
  navbarTitle: string;
  subtitle: string;
  documentHeading: string;
  titleLabel: string;
  printButtonLabel: string;
  previewId: string;
  defaultFilename: string;
  fileSuffix: string;
}

export const PROPOSAL_CONFIG: ProjectCoverConfig = {
  navbarTitle: "Project Proposal Generator",
  subtitle: "Enter your project proposal information below",
  documentHeading: "Project Proposal",
  titleLabel: "Project / Proposal Title",
  printButtonLabel: "Print Proposal",
  previewId: "proposalPreview",
  defaultFilename: "Project_Proposal",
  fileSuffix: "Proposal",
};

export const PROJECT_REPORT_CONFIG: ProjectCoverConfig = {
  navbarTitle: "Project Report Generator",
  subtitle: "Enter your project report information below",
  documentHeading: "Project Report",
  titleLabel: "Project / Report Title",
  printButtonLabel: "Print Report",
  previewId: "projectReportPreview",
  defaultFilename: "Project_Report",
  fileSuffix: "Report",
};
