import * as fs from "fs";
import * as path from "path";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  TableLayoutType,
} from "docx";

export type CoverPageType =
  | "lab-report"
  | "assignment"
  | "project-proposal"
  | "project-report"
  | "index-page";

export interface TeacherInput {
  name: string;
  designation: string;
}

export interface StudentInput {
  name: string;
  id: string;
}

export interface ExperimentInput {
  no: string;
  name: string;
  experimentDate?: string;
  submissionDate?: string;
  mark?: string;
}

export interface CoverPageInput {
  type: CoverPageType;
  department?: string;
  courseTitle?: string;
  courseNo?: string;
  experimentNo?: string;
  experimentName?: string;
  experimentDate?: string;
  assignmentNo?: string;
  assignmentTopic?: string;
  projectTitle?: string;
  semester?: string;
  submissionDate?: string;
  level?: string;
  term?: string;
  section?: string;
  studentName?: string;
  studentId?: string;
  students?: StudentInput[];
  teachers?: TeacherInput[];
  experiments?: ExperimentInput[];
}

const NO_BORDER = {
  top: { style: BorderStyle.NONE, size: 0 },
  bottom: { style: BorderStyle.NONE, size: 0 },
  left: { style: BorderStyle.NONE, size: 0 },
  right: { style: BorderStyle.NONE, size: 0 },
};

const THIN_BORDER = {
  top: { style: BorderStyle.SINGLE, size: 1 },
  bottom: { style: BorderStyle.SINGLE, size: 1 },
  left: { style: BorderStyle.SINGLE, size: 1 },
  right: { style: BorderStyle.SINGLE, size: 1 },
};

function formatDate(dateStr?: string): string {
  if (!dateStr) return "";
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`;
}

function sanitizePart(val: string, fallback: string): string {
  const cleaned = (val || fallback).replace(/[^a-zA-Z0-9 ]/g, "").replace(/\s+/g, "_");
  return cleaned || fallback;
}

export function getOutputBasename(input: CoverPageInput): string {
  switch (input.type) {
    case "lab-report": {
      const base = sanitizePart(input.studentName || "", "LabReport");
      const suffix = input.experimentNo ? `_Exp${sanitizePart(input.experimentNo, "")}` : "";
      return `${base}${suffix}_LabReport`;
    }
    case "assignment": {
      const base = sanitizePart(input.studentName || "", "Assignment");
      const suffix = input.assignmentNo ? `_Assgn${sanitizePart(input.assignmentNo, "")}` : "";
      return `${base}${suffix}_Assignment`;
    }
    case "project-proposal":
      return `${sanitizePart(input.projectTitle || "", "Project_Proposal")}_Proposal`;
    case "project-report":
      return `${sanitizePart(input.projectTitle || "", "Project_Report")}_Report`;
    case "index-page":
      return `${sanitizePart(input.studentName || "", "IndexPage")}_IndexPage`;
  }
}

function escapeHtml(text?: string): string {
  return (text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function makeInfoRow(label: string, value: string): TableRow {
  return new TableRow({
    children: [
      new TableCell({
        borders: NO_BORDER,
        width: { size: 3200, type: WidthType.DXA },
        children: [
          new Paragraph({
            children: [
              new TextRun({ text: label, bold: true, italics: true, size: 24, font: "Times New Roman" }),
            ],
          }),
        ],
      }),
      new TableCell({
        borders: NO_BORDER,
        width: { size: 400, type: WidthType.DXA },
        children: [
          new Paragraph({
            children: [
              new TextRun({ text: ":", bold: true, size: 24, font: "Times New Roman" }),
            ],
          }),
        ],
      }),
      new TableCell({
        borders: NO_BORDER,
        width: { size: 5300, type: WidthType.DXA },
        children: [
          new Paragraph({
            children: [
              new TextRun({ text: value || "", size: 24, font: "Times New Roman" }),
            ],
          }),
        ],
      }),
    ],
  });
}

function buildTeacherParagraphs(teachers: TeacherInput[], isSupervisor: boolean): Paragraph[] {
  const list = teachers.length > 0 ? teachers : [{ name: "", designation: "" }];
  const paragraphs: Paragraph[] = [];
  list.forEach((teacher, i) => {
    if (i > 0) {
      paragraphs.push(new Paragraph({ spacing: { before: 100 }, children: [] }));
    }
    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: isSupervisor ? "Name of the Supervisor:" : "Name of the Teacher:",
            bold: true,
            italics: true,
            size: 22,
            font: "Times New Roman",
          }),
        ],
      }),
      new Paragraph({
        indent: { left: 200 },
        children: [new TextRun({ text: teacher.name || "", size: 22, font: "Times New Roman" })],
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Designation:", bold: true, italics: true, size: 22, font: "Times New Roman" }),
        ],
      }),
      new Paragraph({
        indent: { left: 200 },
        children: [new TextRun({ text: teacher.designation || "", size: 22, font: "Times New Roman" })],
      })
    );
  });

  paragraphs.push(
    new Paragraph({ spacing: { before: 200 }, children: [] }),
    new Paragraph({
      children: [
        new TextRun({
          text: "Signature: .............................................",
          bold: true,
          italics: true,
          size: 22,
          font: "Times New Roman",
        }),
      ],
    })
  );
  return paragraphs;
}

function buildStudentParagraphs(input: CoverPageInput): Paragraph[] {
  const isGroup = input.type === "project-proposal" || input.type === "project-report";
  const paragraphs: Paragraph[] = [];

  if (isGroup) {
    const students =
      input.students && input.students.length > 0
        ? input.students
        : [{ name: input.studentName || "", id: input.studentId || "" }];
    students.forEach((s, i) => {
      if (i > 0) paragraphs.push(new Paragraph({ spacing: { before: 80 }, children: [] }));
      paragraphs.push(
        new Paragraph({
          spacing: { after: 20 },
          children: [
            new TextRun({ text: "Name: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
            new TextRun({ text: s.name || "", size: 22, font: "Times New Roman" }),
          ],
        }),
        new Paragraph({
          spacing: { after: 20 },
          children: [
            new TextRun({ text: "Id: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
            new TextRun({ text: s.id || "", size: 22, font: "Times New Roman" }),
          ],
        })
      );
    });
  } else {
    paragraphs.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({ text: "Name: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
          new TextRun({ text: input.studentName || "", size: 22, font: "Times New Roman" }),
        ],
      }),
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({ text: "Id: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
          new TextRun({ text: input.studentId || "", size: 22, font: "Times New Roman" }),
        ],
      })
    );
  }

  paragraphs.push(
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({ text: "Level: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
        new TextRun({ text: input.level || "", size: 22, font: "Times New Roman" }),
        new TextRun({ text: "        Term: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
        new TextRun({ text: input.term || "", size: 22, font: "Times New Roman" }),
      ],
    })
  );

  if (input.type === "lab-report") {
    paragraphs.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({ text: "Date of Experiment: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
          new TextRun({ text: formatDate(input.experimentDate), size: 22, font: "Times New Roman" }),
        ],
      })
    );
  }

  paragraphs.push(
    new Paragraph({
      children: [
        new TextRun({ text: "Date of submission: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
        new TextRun({ text: formatDate(input.submissionDate), size: 22, font: "Times New Roman" }),
      ],
    })
  );

  return paragraphs;
}

function buildIndexDocx(input: CoverPageInput): Document {
  const rows: TableRow[] = [
    new TableRow({
      children: ["Ex. No", "Experiment Name", "Date of Exp.", "Date of Sub.", "Mark / Sign"].map(
        (header, idx) =>
          new TableCell({
            borders: THIN_BORDER,
            width: { size: [900, 3800, 1400, 1400, 1400][idx], type: WidthType.DXA },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: header, bold: true, size: 20, font: "Times New Roman" })],
              }),
            ],
          })
      ),
    }),
  ];

  const experiments =
    input.experiments && input.experiments.length > 0
      ? input.experiments
      : [{ no: "01", name: "", experimentDate: "", submissionDate: "", mark: "" }];

  for (const exp of experiments) {
    rows.push(
      new TableRow({
        children: [
          exp.no || "",
          exp.name || "",
          formatDate(exp.experimentDate),
          formatDate(exp.submissionDate),
          exp.mark || "",
        ].map(
          (val, idx) =>
            new TableCell({
              borders: THIN_BORDER,
              width: { size: [900, 3800, 1400, 1400, 1400][idx], type: WidthType.DXA },
              children: [
                new Paragraph({
                  alignment: idx === 1 ? AlignmentType.LEFT : AlignmentType.CENTER,
                  children: [new TextRun({ text: val, size: 20, font: "Times New Roman" })],
                }),
              ],
            })
        ),
      })
    );
  }

  const indexTable = new Table({
    layout: TableLayoutType.FIXED,
    width: { size: 8900, type: WidthType.DXA },
    rows,
  });

  const teacherParagraphs = buildTeacherParagraphs(input.teachers || [], false);
  const studentParagraphs = [
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({ text: "Name: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
        new TextRun({ text: input.studentName || "", size: 22, font: "Times New Roman" }),
      ],
    }),
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({ text: "Id: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
        new TextRun({ text: input.studentId || "", size: 22, font: "Times New Roman" }),
      ],
    }),
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({ text: "Level: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
        new TextRun({ text: input.level || "", size: 22, font: "Times New Roman" }),
        new TextRun({ text: "   Term: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
        new TextRun({ text: input.term || "", size: 22, font: "Times New Roman" }),
        new TextRun({ text: "   Section: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
        new TextRun({ text: input.section || "", size: 22, font: "Times New Roman" }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "Date of submission: ", bold: true, italics: true, size: 22, font: "Times New Roman" }),
        new TextRun({ text: formatDate(input.submissionDate), size: 22, font: "Times New Roman" }),
      ],
    }),
  ];

  const submissionTable = new Table({
    layout: TableLayoutType.FIXED,
    width: { size: 8900, type: WidthType.DXA },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders: THIN_BORDER,
            width: { size: 4450, type: WidthType.DXA },
            children: studentParagraphs,
          }),
          new TableCell({
            borders: THIN_BORDER,
            width: { size: 4450, type: WidthType.DXA },
            children: teacherParagraphs,
          }),
        ],
      }),
    ],
  });

  return new Document({
    sections: [
      {
        properties: { page: { margin: { top: 800, right: 1000, bottom: 800, left: 1000 } } },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 120 },
            children: [
              new TextRun({
                text: "Bangladesh Army University of Science and Technology (BAUST), Saidpur",
                bold: true,
                size: 32,
                font: "Times New Roman",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
            children: [
              new TextRun({ text: "INDEX", bold: true, underline: {}, size: 34, font: "Times New Roman" }),
            ],
          }),
          indexTable,
          new Paragraph({ spacing: { before: 240 }, children: [] }),
          submissionTable,
        ],
      },
    ],
  });
}

/** Builds an in-memory .docx buffer for any BAUST cover page type. */
export async function buildCoverDocxBuffer(
  input: CoverPageInput
): Promise<{ buffer: Buffer; filename: string }> {
  const filename = `${getOutputBasename(input)}.docx`;

  if (input.type === "index-page") {
    const doc = buildIndexDocx(input);
    const buffer = await Packer.toBuffer(doc);
    return { buffer, filename };
  }

  const isProject = input.type === "project-proposal" || input.type === "project-report";
  const headingMap: Record<Exclude<CoverPageType, "index-page">, string> = {
    "lab-report": "Lab Report",
    assignment: "Assignment",
    "project-proposal": "Project Proposal",
    "project-report": "Project Report",
  };
  const heading = headingMap[input.type];

  const infoRows: TableRow[] = [
    makeInfoRow("Department", input.department || ""),
    makeInfoRow("Course Title", input.courseTitle || ""),
    makeInfoRow("Course No", input.courseNo || ""),
  ];

  if (input.type === "lab-report") {
    infoRows.push(
      makeInfoRow("Experiment No", input.experimentNo || ""),
      makeInfoRow("Experiment Name", input.experimentName || "")
    );
  } else if (input.type === "assignment") {
    infoRows.push(
      makeInfoRow("Assignment No", input.assignmentNo || ""),
      makeInfoRow("Assignment Topic", input.assignmentTopic || "")
    );
  } else {
    infoRows.push(makeInfoRow("Semester", input.semester || ""));
  }

  const courseInfoTable = new Table({
    layout: TableLayoutType.FIXED,
    width: { size: 8900, type: WidthType.DXA },
    rows: infoRows,
  });

  const rightLabel = isProject ? "Supervised By" : "Submitted To";
  const submissionTable = new Table({
    layout: TableLayoutType.FIXED,
    width: { size: 8900, type: WidthType.DXA },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders: NO_BORDER,
            width: { size: 4450, type: WidthType.DXA },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 100 },
                children: [
                  new TextRun({ text: "Submitted By", bold: true, italics: true, size: 26, font: "Times New Roman" }),
                ],
              }),
            ],
          }),
          new TableCell({
            borders: NO_BORDER,
            width: { size: 4450, type: WidthType.DXA },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 100 },
                children: [
                  new TextRun({ text: rightLabel, bold: true, italics: true, size: 26, font: "Times New Roman" }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            borders: THIN_BORDER,
            width: { size: 4450, type: WidthType.DXA },
            children: buildStudentParagraphs(input),
          }),
          new TableCell({
            borders: THIN_BORDER,
            width: { size: 4450, type: WidthType.DXA },
            children: buildTeacherParagraphs(input.teachers || [], isProject),
          }),
        ],
      }),
    ],
  });

  const commentsLabel = new Paragraph({
    spacing: { after: 80 },
    children: [
      new TextRun({ text: "Comments:", bold: true, italics: true, size: 24, font: "Times New Roman" }),
    ],
  });

  const commentsBox = new Table({
    layout: TableLayoutType.FIXED,
    width: { size: 8900, type: WidthType.DXA },
    rows: [
      new TableRow({
        height: { value: 1200, rule: "atLeast" },
        children: [
          new TableCell({
            borders: THIN_BORDER,
            width: { size: 8900, type: WidthType.DXA },
            children: [new Paragraph({ children: [] })],
          }),
        ],
      }),
    ],
  });

  const children: (Paragraph | Table)[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 100 },
      children: [
        new TextRun({
          text: "Bangladesh Army University of Science",
          bold: true,
          size: 36,
          font: "Times New Roman",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: "and Technology (BAUST), Saidpur",
          bold: true,
          size: 36,
          font: "Times New Roman",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: isProject && input.projectTitle ? 200 : 300 },
      children: [
        new TextRun({ text: heading, bold: true, size: 40, font: "Times New Roman" }),
      ],
    }),
  ];

  if (isProject && input.projectTitle) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 300 },
        children: [
          new TextRun({
            text: `"${input.projectTitle}"`,
            bold: true,
            italics: true,
            size: 28,
            font: "Times New Roman",
          }),
        ],
      })
    );
  }

  children.push(
    courseInfoTable,
    new Paragraph({ spacing: { before: 200 }, children: [] }),
    commentsLabel,
    commentsBox,
    new Paragraph({ spacing: { before: 200 }, children: [] }),
    submissionTable
  );

  const doc = new Document({
    sections: [
      {
        properties: { page: { margin: { top: 800, right: 1000, bottom: 800, left: 1000 } } },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return { buffer, filename };
}

/** Builds a self-contained A4 printable HTML cover page. */
export function buildCoverHtml(
  input: CoverPageInput,
  logoDataUri: string
): { html: string; filename: string } {
  const filename = `${getOutputBasename(input)}.html`;
  const isProject = input.type === "project-proposal" || input.type === "project-report";
  const teachers = input.teachers && input.teachers.length > 0 ? input.teachers : [{ name: "", designation: "" }];
  const teacherHeading = isProject ? "Name of the Supervisor:" : "Name of the Teacher:";

  const teacherHtml = teachers
    .map(
      (t) => `
      <div class="teacher-entry">
        <p><b><i>${teacherHeading}</i></b></p>
        <p class="teacher-val">${escapeHtml(t.name)}</p>
        <p><b><i>Designation:</i></b></p>
        <p class="teacher-val">${escapeHtml(t.designation)}</p>
      </div>`
    )
    .join("");

  let bodyInner = "";
  if (input.type === "index-page") {
    const exps =
      input.experiments && input.experiments.length > 0
        ? input.experiments
        : [{ no: "01", name: "", experimentDate: "", submissionDate: "", mark: "" }];
    const rowsHtml = exps
      .map(
        (ex) => `
        <tr>
          <td style="text-align:center">${escapeHtml(ex.no)}</td>
          <td>${escapeHtml(ex.name)}</td>
          <td style="text-align:center">${escapeHtml(formatDate(ex.experimentDate))}</td>
          <td style="text-align:center">${escapeHtml(formatDate(ex.submissionDate))}</td>
          <td style="text-align:center">${escapeHtml(ex.mark)}</td>
        </tr>`
      )
      .join("");

    bodyInner = `
      <h1 class="uni">Bangladesh Army University of Science and Technology (BAUST), Saidpur</h1>
      <div class="logo-wrap"><img src="${logoDataUri}" width="90" height="90" alt="BAUST Logo"/></div>
      <h2 class="doc-title" style="text-decoration:underline;margin-bottom:16px">INDEX</h2>
      <table class="index-table">
        <thead>
          <tr><th>Ex. No</th><th>Experiment Name</th><th>Date of Exp.</th><th>Date of Sub.</th><th>Mark / Sign</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="sub-grid" style="margin-top:auto">
        <div class="sub-box">
          <p><b><i>Name:</i></b> ${escapeHtml(input.studentName)}</p>
          <p><b><i>Id:</i></b> ${escapeHtml(input.studentId)}</p>
          <p><b><i>Level:</i></b> ${escapeHtml(input.level)} &nbsp;&nbsp; <b><i>Term:</i></b> ${escapeHtml(input.term)} &nbsp;&nbsp; <b><i>Section:</i></b> ${escapeHtml(input.section)}</p>
          <p><b><i>Date of submission:</i></b> ${escapeHtml(formatDate(input.submissionDate))}</p>
        </div>
        <div class="sub-box flex-col">
          <div style="flex:1">${teacherHtml}</div>
          <p class="sig"><b><i>Signature:</i></b> .............................................</p>
        </div>
      </div>`;
  } else {
    const headingMap: Record<Exclude<CoverPageType, "index-page">, string> = {
      "lab-report": "Lab Report",
      assignment: "Assignment",
      "project-proposal": "Project Proposal",
      "project-report": "Project Report",
    };

    const infoRows: [string, string][] = [
      ["Department", input.department || ""],
      ["Course Title", input.courseTitle || ""],
      ["Course No", input.courseNo || ""],
    ];
    if (input.type === "lab-report") {
      infoRows.push(["Experiment No", input.experimentNo || ""], ["Experiment Name", input.experimentName || ""]);
    } else if (input.type === "assignment") {
      infoRows.push(["Assignment No", input.assignmentNo || ""], ["Assignment Topic", input.assignmentTopic || ""]);
    } else {
      infoRows.push(["Semester", input.semester || ""]);
    }

    const students = isGroupStudents(input);
    const studentsHtml = students
      .map(
        (s, idx) => `
        <div style="margin-bottom:${idx < students.length - 1 ? "6px" : "0"}">
          <p><b><i>Name:</i></b> ${escapeHtml(s.name)}</p>
          <p><b><i>Id:</i></b> ${escapeHtml(s.id)}</p>
        </div>`
      )
      .join("");

    bodyInner = `
      <h1 class="uni">Bangladesh Army University of Science and Technology (BAUST), Saidpur</h1>
      <div class="logo-wrap"><img src="${logoDataUri}" width="110" height="110" alt="BAUST Logo"/></div>
      <h2 class="doc-title">${headingMap[input.type]}</h2>
      ${
        isProject && input.projectTitle
          ? `<p class="proj-title">&ldquo;${escapeHtml(input.projectTitle)}&rdquo;</p>`
          : ""
      }
      <table class="info-table">
        ${infoRows
          .map(
            ([k, v]) => `
          <tr>
            <td class="lbl"><b><i>${escapeHtml(k)}</i></b></td>
            <td class="sep"><b>:</b></td>
            <td class="val">${escapeHtml(v)}</td>
          </tr>`
          )
          .join("")}
      </table>
      <div class="comments-wrap">
        <p class="comments-lbl"><b><i>Comments:</i></b></p>
        <div class="comments-box"></div>
      </div>
      <div class="sub-labels">
        <span><b><i>Submitted By</i></b></span>
        <span><b><i>${isProject ? "Supervised By" : "Submitted To"}</i></b></span>
      </div>
      <div class="sub-grid">
        <div class="sub-box">
          ${studentsHtml}
          <p><b><i>Level:</i></b> ${escapeHtml(input.level)} &nbsp;&nbsp;&nbsp; <b><i>Term:</i></b> ${escapeHtml(input.term)}</p>
          ${
            input.type === "lab-report"
              ? `<p><b><i>Date of Experiment:</i></b> ${escapeHtml(formatDate(input.experimentDate))}</p>`
              : ""
          }
          <p><b><i>Date of submission:</i></b> ${escapeHtml(formatDate(input.submissionDate))}</p>
        </div>
        <div class="sub-box flex-col">
          <div style="flex:1">${teacherHtml}</div>
          <p class="sig"><b><i>Signature:</i></b> .............................................</p>
        </div>
      </div>`;
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(getOutputBasename(input))}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #f1f5f9; display: flex; justify-content: center; padding: 24px; font-family: 'Times New Roman', Georgia, serif; }
  .a4 { width: 595px; min-height: 842px; background: #fff; color: #111; padding: 30px 50px; position: relative; display: flex; flex-direction: column; border: 1px solid #cbd5e1; }
  .wm { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; opacity: 0.08; }
  .wm img { width: 320px; height: 320px; object-fit: contain; }
  .content { position: relative; z-index: 1; display: flex; flex-direction: column; flex: 1; }
  .uni { text-align: center; font-size: 20px; line-height: 1.35; margin-bottom: 10px; }
  .logo-wrap { text-align: center; margin-bottom: 12px; }
  .doc-title { text-align: center; font-size: 22px; margin-bottom: 14px; }
  .proj-title { text-align: center; font-size: 14px; font-weight: bold; font-style: italic; margin: 0 20px 14px; }
  .info-table { width: 100%; border-collapse: collapse; margin: 0 10px 14px; }
  .info-table td { padding: 4px 6px; font-size: 14px; vertical-align: top; }
  .lbl { width: 36%; }
  .sep { width: 4%; }
  .val { width: 60%; }
  .comments-wrap { margin: 10px 8px; flex: 1; display: flex; flex-direction: column; }
  .comments-lbl { font-size: 14px; margin-bottom: 6px; }
  .comments-box { border: 1.5px solid #111; min-height: 80px; flex: 1; }
  .sub-labels { display: flex; gap: 12px; margin: 10px 8px 6px; text-align: center; font-size: 15px; }
  .sub-labels span { flex: 1; }
  .sub-grid { display: flex; gap: 12px; margin: 0 8px; }
  .sub-box { flex: 1; border: 1.5px solid #111; padding: 10px 12px; font-size: 12px; line-height: 1.65; }
  .flex-col { display: flex; flex-direction: column; }
  .teacher-entry { margin-bottom: 10px; }
  .teacher-val { padding-left: 10px; min-height: 16px; }
  .sig { margin-top: auto; padding-top: 8px; }
  .index-table { width: 100%; border-collapse: collapse; font-size: 12px; }
  .index-table th, .index-table td { border: 1px solid #111; padding: 6px; }
  @page { size: A4 portrait; margin: 0; }
  @media print { body { background: #fff; padding: 0; } .a4 { border: none; width: 210mm; min-height: 297mm; padding: 15mm 20mm; } }
</style>
</head>
<body>
  <div class="a4">
    <div class="wm"><img src="${logoDataUri}" alt="" /></div>
    <div class="content">${bodyInner}</div>
  </div>
</body>
</html>`;

  return { html, filename };
}

function isGroupStudents(input: CoverPageInput): StudentInput[] {
  const isGroup = input.type === "project-proposal" || input.type === "project-report";
  if (isGroup && input.students && input.students.length > 0) {
    return input.students;
  }
  return [{ name: input.studentName || "", id: input.studentId || "" }];
}

export function loadLogoDataUri(logoPath: string): string {
  if (!fs.existsSync(logoPath)) return "";
  const b64 = fs.readFileSync(logoPath).toString("base64");
  return `data:image/png;base64,${b64}`;
}

/** Saves .docx and/or .html cover page files into outputDir and returns written paths. */
export async function saveCoverPageFiles(
  input: CoverPageInput,
  outputDir: string,
  format: "docx" | "html" | "both",
  logoPath: string
): Promise<{ files: string[]; htmlPath?: string; docxPath?: string }> {
  fs.mkdirSync(outputDir, { recursive: true });
  const files: string[] = [];
  let docxPath: string | undefined;
  let htmlPath: string | undefined;

  if (format === "docx" || format === "both") {
    const { buffer, filename } = await buildCoverDocxBuffer(input);
    docxPath = path.join(outputDir, filename);
    fs.writeFileSync(docxPath, buffer);
    files.push(docxPath);
  }

  if (format === "html" || format === "both") {
    const logoUri = loadLogoDataUri(logoPath);
    const { html, filename } = buildCoverHtml(input, logoUri);
    htmlPath = path.join(outputDir, filename);
    fs.writeFileSync(htmlPath, html, "utf8");
    files.push(htmlPath);
  }

  return { files, docxPath, htmlPath };
}
