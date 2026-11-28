import * as path from "path";
import * as vscode from "vscode";
import {
  DEFAULT_DEPARTMENTS,
  DEFAULT_TEACHERS,
  DEFAULT_COURSES,
  DEFAULT_STUDENTS,
} from "./presets";
import {
  buildCoverHtml,
  loadLogoDataUri,
  saveCoverPageFiles,
  type CoverPageInput,
} from "./coverGenerator";

let activePanel: vscode.WebviewPanel | undefined;

function getLogoPath(context: vscode.ExtensionContext): string {
  return path.join(context.extensionPath, "media", "baust-logo.png");
}

function getWorkspaceRoot(): string {
  return (
    vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ||
    process.env.USERPROFILE ||
    process.env.HOME ||
    process.cwd()
  );
}

/** Opens (or reveals) the interactive BAUST Cover Page Generator webview inside VS Code. */
export function openCoverPageWebview(
  context: vscode.ExtensionContext,
  initialInput?: Partial<CoverPageInput>
) {
  if (activePanel) {
    activePanel.reveal(vscode.ViewColumn.One);
    if (initialInput) {
      activePanel.webview.postMessage({ type: "loadState", payload: initialInput });
    }
    return;
  }

  activePanel = vscode.window.createWebviewPanel(
    "baustCoverPageGenerator",
    "BAUST Cover Page Generator",
    vscode.ViewColumn.One,
    { enableScripts: true, retainContextWhenHidden: true }
  );

  const logoUri = loadLogoDataUri(getLogoPath(context));

  activePanel.onDidDispose(() => {
    activePanel = undefined;
  });

  activePanel.webview.onDidReceiveMessage(async (msg) => {
    if (!activePanel) return;

    if (msg.type === "renderPreview") {
      const { html } = buildCoverHtml(msg.payload as CoverPageInput, logoUri);
      activePanel.webview.postMessage({ type: "previewHtml", html });
      return;
    }

    if (msg.type === "save") {
      try {
        const format = msg.format as "docx" | "html" | "both";
        const defaultDir = getWorkspaceRoot();
        const picked = await vscode.window.showOpenDialog({
          canSelectFiles: false,
          canSelectFolders: true,
          canSelectMany: false,
          defaultUri: vscode.Uri.file(defaultDir),
          openLabel: "Select Output Folder",
        });
        if (!picked || picked.length === 0) return;

        const outDir = picked[0].fsPath;
        const saved = await saveCoverPageFiles(
          msg.payload as CoverPageInput,
          outDir,
          format,
          getLogoPath(context)
        );
        const choice = await vscode.window.showInformationMessage(
          `Saved: ${saved.files.map((f) => path.basename(f)).join(", ")}`,
          ...(saved.htmlPath ? ["Open Printable HTML"] : []),
          "Open Folder"
        );
        if (choice === "Open Printable HTML" && saved.htmlPath) {
          await vscode.env.openExternal(vscode.Uri.file(saved.htmlPath));
        } else if (choice === "Open Folder") {
          await vscode.env.openExternal(vscode.Uri.file(outDir));
        }
      } catch (err) {
        vscode.window.showErrorMessage(
          `Failed to save cover page: ${err instanceof Error ? err.message : String(err)}`
        );
      }
    }
  });

  const presetsPayload = JSON.stringify({
    departments: DEFAULT_DEPARTMENTS,
    teachers: DEFAULT_TEACHERS,
    courses: DEFAULT_COURSES,
    students: DEFAULT_STUDENTS,
    initial: initialInput || null,
  });

  activePanel.webview.html = getWebviewHtml(presetsPayload);
}

function getWebviewHtml(presetsJson: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>BAUST Cover Page Generator</title>
<style>
  :root {
    --bg: #f8fafc; --card: #ffffff; --border: #e2e8f0;
    --text: #0f172a; --muted: #64748b; --accent: #059669;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: var(--bg); color: var(--text); }
  .layout { display: grid; grid-template-columns: 440px 1fr; gap: 20px; padding: 16px; min-height: 100vh; }
  .panel { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 16px; height: fit-content; }
  h1 { font-size: 16px; font-weight: 700; margin-bottom: 4px; }
  .sub { font-size: 12px; color: var(--muted); margin-bottom: 14px; }
  .group { margin-bottom: 10px; }
  label { display: block; font-size: 11px; font-weight: 600; color: var(--muted); margin-bottom: 4px; text-transform: uppercase; letter-spacing: .04em; }
  input, select { width: 100%; padding: 7px 9px; border: 1px solid var(--border); border-radius: 7px; font-size: 13px; background: #fff; color: var(--text); }
  input:focus, select:focus { outline: none; border-color: var(--accent); }
  .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .sec-title { font-size: 12px; font-weight: 700; color: var(--accent); margin: 14px 0 8px; border-top: 1px solid var(--border); padding-top: 10px; }
  .entry { border: 1px solid var(--border); border-radius: 8px; padding: 8px; margin-bottom: 8px; background: #f8fafc; }
  .btn-sm { background: #ecfdf5; color: #047857; border: 1px dashed #6ee7b7; border-radius: 7px; padding: 6px 10px; font-size: 12px; font-weight: 600; cursor: pointer; width: 100%; margin-bottom: 8px; }
  .btn-del { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; border-radius: 5px; padding: 2px 8px; font-size: 11px; cursor: pointer; float: right; }
  .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; }
  .btn-primary { background: #2563eb; color: #fff; border: none; border-radius: 8px; padding: 10px; font-weight: 600; cursor: pointer; font-size: 13px; }
  .btn-secondary { background: #059669; color: #fff; border: none; border-radius: 8px; padding: 10px; font-weight: 600; cursor: pointer; font-size: 13px; }
  .preview-wrap { background: #e2e8f0; border-radius: 12px; padding: 12px; display: flex; justify-content: center; overflow: auto; }
  iframe { width: 640px; height: 900px; border: none; background: transparent; }
  @media (max-width: 1050px) { .layout { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<div class="layout">
  <div class="panel">
    <h1>BAUST Cover Page Generator</h1>
    <p class="sub">Fill details or let your VS Code AI agent invoke this directly.</p>

    <div class="group">
      <label>Cover Page Type</label>
      <select id="typeSelect">
        <option value="lab-report">Lab Report</option>
        <option value="assignment">Assignment</option>
        <option value="project-proposal">Project Proposal</option>
        <option value="project-report">Project Report</option>
        <option value="index-page">Index Page</option>
      </select>
    </div>

    <div id="courseSection">
      <div class="group">
        <label>Department</label>
        <select id="department"></select>
      </div>
      <div class="group">
        <label>Quick Select Course</label>
        <select id="coursePreset"></select>
      </div>
      <div class="row2">
        <div class="group"><label>Course Title</label><input id="courseTitle" placeholder="e.g. Software Engineering" /></div>
        <div class="group"><label>Course No</label><input id="courseNo" placeholder="e.g. CSE 3201" /></div>
      </div>
    </div>

    <div id="labFields" class="row2">
      <div class="group"><label>Experiment No</label><input id="experimentNo" placeholder="01" /></div>
      <div class="group"><label>Experiment Name</label><input id="experimentName" placeholder="Experiment title" /></div>
    </div>

    <div id="assignFields" class="row2" style="display:none">
      <div class="group"><label>Assignment No</label><input id="assignmentNo" placeholder="01" /></div>
      <div class="group"><label>Assignment Topic</label><input id="assignmentTopic" placeholder="Topic" /></div>
    </div>

    <div id="projectFields" style="display:none">
      <div class="group"><label>Project Title</label><input id="projectTitle" placeholder="Project title" /></div>
      <div class="group"><label>Semester</label><input id="semester" placeholder="Spring 2026" /></div>
    </div>

    <div class="sec-title">Submitted By</div>
    <div id="studentsContainer"></div>
    <button id="addStudentBtn" class="btn-sm" style="display:none" type="button">+ Add Group Member</button>

    <div class="row2">
      <div class="group">
        <label>Level</label>
        <select id="level"><option value="">Select</option><option>1</option><option>2</option><option>3</option><option>4</option></select>
      </div>
      <div class="group">
        <label>Term</label>
        <select id="term"><option value="">Select</option><option>I</option><option>II</option></select>
      </div>
    </div>
    <div class="row2">
      <div class="group" id="expDateGroup"><label>Date of Experiment</label><input type="date" id="experimentDate" /></div>
      <div class="group"><label>Date of Submission</label><input type="date" id="submissionDate" /></div>
    </div>
    <div class="group" id="sectionGroup" style="display:none"><label>Section</label><input id="section" placeholder="C" /></div>

    <div class="sec-title" id="teacherHeading">Submitted To</div>
    <div id="teachersContainer"></div>
    <button id="addTeacherBtn" class="btn-sm" type="button">+ Add Another Teacher</button>

    <div class="actions">
      <button id="saveDocxBtn" class="btn-primary" type="button">Save DOCX</button>
      <button id="saveHtmlBtn" class="btn-secondary" type="button">Save Printable HTML</button>
    </div>
  </div>

  <div class="preview-wrap">
    <iframe id="previewFrame" title="Cover Page Preview"></iframe>
  </div>
</div>

<script>
const vscode = acquireVsCodeApi();
const PRESETS = ${presetsJson};

const state = Object.assign({
  type: "lab-report",
  department: "",
  courseTitle: "",
  courseNo: "",
  experimentNo: "",
  experimentName: "",
  experimentDate: "",
  assignmentNo: "",
  assignmentTopic: "",
  projectTitle: "",
  semester: "",
  submissionDate: "",
  level: "",
  term: "",
  section: "",
  studentName: "",
  studentId: "",
  students: [{ name: "", id: "" }],
  teachers: [{ name: "", designation: "" }],
  experiments: [{ no: "01", name: "", experimentDate: "", submissionDate: "", mark: "" }]
}, PRESETS.initial || {});

function initStaticSelects() {
  const deptSel = document.getElementById("department");
  deptSel.innerHTML = '<option value="">Select Department</option>' +
    PRESETS.departments.map(d => '<option value="' + d + '">' + d + '</option>').join("");
  deptSel.value = state.department || "";

  const courseSel = document.getElementById("coursePreset");
  courseSel.innerHTML = '<option value="">— Quick select course —</option>' +
    PRESETS.courses.map(c => '<option value="' + c.courseNo + '">' + c.courseNo + ' — ' + c.courseTitle + '</option>').join("");
}

function renderStudents() {
  const isGroup = state.type === "project-proposal" || state.type === "project-report";
  document.getElementById("addStudentBtn").style.display = isGroup ? "block" : "none";
  const list = isGroup ? state.students : [{ name: state.studentName, id: state.studentId }];
  const container = document.getElementById("studentsContainer");
  container.innerHTML = list.map((st, idx) => {
    const presetOpts = '<option value="">— Quick select student —</option>' +
      PRESETS.students.map((s, si) => '<option value="' + si + '">' + s.name + ' — ' + s.id + '</option>').join("");
    return '<div class="entry">' +
      (isGroup && idx > 0 ? '<button class="btn-del" onclick="removeStudent(' + idx + ')">Remove</button>' : '') +
      '<div class="group"><label>Student Preset</label><select onchange="pickStudent(' + idx + ', this.value)">' + presetOpts + '</select></div>' +
      '<div class="row2">' +
        '<div class="group"><label>Name</label><input value="' + (st.name || "").replace(/"/g, "&quot;") + '" oninput="setStudent(' + idx + ', \\'name\\', this.value)" /></div>' +
        '<div class="group"><label>ID</label><input value="' + (st.id || "").replace(/"/g, "&quot;") + '" oninput="setStudent(' + idx + ', \\'id\\', this.value)" /></div>' +
      '</div></div>';
  }).join("");
}

function renderTeachers() {
  const dept = state.department;
  const matching = dept ? PRESETS.teachers.map((t, i) => ({ t, i })).filter(x => x.t.department === dept) : [];
  const others = dept ? PRESETS.teachers.map((t, i) => ({ t, i })).filter(x => x.t.department !== dept) : PRESETS.teachers.map((t, i) => ({ t, i }));
  let optionsHtml = '<option value="">— Quick select teacher —</option>';
  if (dept && matching.length > 0) {
    optionsHtml += '<optgroup label="' + dept + '">' + matching.map(x => '<option value="' + x.i + '">' + x.t.name + ' — ' + x.t.designation + '</option>').join("") + '</optgroup>';
    optionsHtml += '<optgroup label="Other Departments">' + others.map(x => '<option value="' + x.i + '">' + x.t.name + ' — ' + x.t.designation + '</option>').join("") + '</optgroup>';
  } else {
    optionsHtml += others.map(x => '<option value="' + x.i + '">' + x.t.name + ' — ' + x.t.designation + '</option>').join("");
  }

  const container = document.getElementById("teachersContainer");
  container.innerHTML = state.teachers.map((tc, idx) =>
    '<div class="entry">' +
      (idx > 0 ? '<button class="btn-del" onclick="removeTeacher(' + idx + ')">Remove</button>' : '') +
      '<div class="group"><label>Teacher Preset</label><select onchange="pickTeacher(' + idx + ', this.value)">' + optionsHtml + '</select></div>' +
      '<div class="group"><label>Name</label><input value="' + (tc.name || "").replace(/"/g, "&quot;") + '" oninput="setTeacher(' + idx + ', \\'name\\', this.value)" /></div>' +
      '<div class="group"><label>Designation</label><input value="' + (tc.designation || "").replace(/"/g, "&quot;") + '" oninput="setTeacher(' + idx + ', \\'designation\\', this.value)" /></div>' +
    '</div>'
  ).join("");
}

function syncVisibility() {
  const t = state.type;
  const isProject = t === "project-proposal" || t === "project-report";
  document.getElementById("courseSection").style.display = t === "index-page" ? "none" : "block";
  document.getElementById("labFields").style.display = t === "lab-report" ? "grid" : "none";
  document.getElementById("assignFields").style.display = t === "assignment" ? "grid" : "none";
  document.getElementById("projectFields").style.display = isProject ? "block" : "none";
  document.getElementById("expDateGroup").style.display = t === "lab-report" ? "block" : "none";
  document.getElementById("sectionGroup").style.display = t === "index-page" ? "block" : "none";
  document.getElementById("teacherHeading").textContent = isProject ? "Supervised By" : "Submitted To";
}

function updatePreview() {
  vscode.postMessage({ type: "renderPreview", payload: state });
}

window.pickStudent = function(idx, presetIdx) {
  if (presetIdx === "") return;
  const s = PRESETS.students[Number(presetIdx)];
  if (!s) return;
  const isGroup = state.type === "project-proposal" || state.type === "project-report";
  if (isGroup) {
    state.students[idx] = { name: s.name, id: s.id };
  } else {
    state.studentName = s.name;
    state.studentId = s.id;
  }
  state.level = s.level;
  state.term = s.term;
  if (s.section) state.section = s.section;
  document.getElementById("level").value = state.level;
  document.getElementById("term").value = state.term;
  document.getElementById("section").value = state.section || "";
  renderStudents();
  updatePreview();
};
window.setStudent = function(idx, k, v) {
  const isGroup = state.type === "project-proposal" || state.type === "project-report";
  if (isGroup) state.students[idx][k] = v;
  else state[k === "name" ? "studentName" : "studentId"] = v;
  updatePreview();
};
window.removeStudent = function(idx) { state.students.splice(idx, 1); renderStudents(); updatePreview(); };
window.pickTeacher = function(idx, presetIdx) {
  if (presetIdx === "") return;
  const t = PRESETS.teachers[Number(presetIdx)];
  if (!t) return;
  state.teachers[idx] = { name: t.name, designation: t.designation };
  renderTeachers();
  updatePreview();
};
window.setTeacher = function(idx, k, v) { state.teachers[idx][k] = v; updatePreview(); };
window.removeTeacher = function(idx) { state.teachers.splice(idx, 1); renderTeachers(); updatePreview(); };

document.getElementById("typeSelect").addEventListener("change", (e) => {
  state.type = e.target.value;
  syncVisibility(); renderStudents(); updatePreview();
});
document.getElementById("department").addEventListener("change", (e) => {
  state.department = e.target.value;
  renderTeachers(); updatePreview();
});
document.getElementById("coursePreset").addEventListener("change", (e) => {
  const c = PRESETS.courses.find(x => x.courseNo === e.target.value);
  if (c) {
    state.courseNo = c.courseNo; state.courseTitle = c.courseTitle;
    document.getElementById("courseNo").value = c.courseNo;
    document.getElementById("courseTitle").value = c.courseTitle;
    updatePreview();
  }
});
["courseTitle","courseNo","experimentNo","experimentName","experimentDate","assignmentNo","assignmentTopic","projectTitle","semester","submissionDate","level","term","section"].forEach(id => {
  const el = document.getElementById(id);
  el.value = state[id] || "";
  el.addEventListener("input", (e) => { state[id] = e.target.value; updatePreview(); });
  el.addEventListener("change", (e) => { state[id] = e.target.value; updatePreview(); });
});
document.getElementById("addStudentBtn").addEventListener("click", () => { state.students.push({ name: "", id: "" }); renderStudents(); });
document.getElementById("addTeacherBtn").addEventListener("click", () => { state.teachers.push({ name: "", designation: "" }); renderTeachers(); });
document.getElementById("saveDocxBtn").addEventListener("click", () => vscode.postMessage({ type: "save", format: "docx", payload: state }));
document.getElementById("saveHtmlBtn").addEventListener("click", () => vscode.postMessage({ type: "save", format: "html", payload: state }));

window.addEventListener("message", (event) => {
  const msg = event.data;
  if (msg.type === "previewHtml") {
    document.getElementById("previewFrame").srcdoc = msg.html;
  } else if (msg.type === "loadState") {
    Object.assign(state, msg.payload || {});
    document.getElementById("typeSelect").value = state.type;
    initStaticSelects(); syncVisibility(); renderStudents(); renderTeachers(); updatePreview();
  }
});

document.getElementById("typeSelect").value = state.type;
initStaticSelects();
syncVisibility();
renderStudents();
renderTeachers();
updatePreview();
</script>
</body>
</html>`;
}
