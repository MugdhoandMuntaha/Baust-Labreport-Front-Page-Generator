"use client";

import { useState, useRef, useCallback } from "react";
import type { ProposalFormData } from "./download";

const DEPARTMENTS = [
  "Computer Science and Engineering (CSE)",
  "Electrical and Electronic Engineering (EEE)",
  "Civil Engineering (CE)",
  "Mechanical Engineering (ME)",
  "Textile Engineering (TE)",
  "Industrial and Production Engineering (IPE)",
  "Architecture",
];

const COURSE_PRESETS = [
  { courseNo: "CSE 2201", courseTitle: "Data Structures and Algorithm II" },
  { courseNo: "CSE 2202", courseTitle: "Data Structures and Algorithm II Sessional" },
  { courseNo: "CSE 2203", courseTitle: "Theory of Computation" },
  { courseNo: "CSE 2205", courseTitle: "Database Management Systems" },
  { courseNo: "CSE 2206", courseTitle: "Database Management Systems Sessional" },
  { courseNo: "EEE 2269", courseTitle: "Electrical Drives and Instrumentation" },
  { courseNo: "EEE 2270", courseTitle: "Electrical Drives and Instrumentation Sessional" },
  { courseNo: "HUM 2221", courseTitle: "History of the Emergence of Bangladesh" },
  { courseNo: "MATH 2247", courseTitle: "Laplace Transformation and Fourier Analysis" },
];

const TEACHER_PRESETS = [
  { name: "Md Atiq Shariar", designation: "Lecturer, Dept. of EEE, BAUST" },
  { name: "Roman Raihan", designation: "Lecturer, Dept. of CSE, BAUST" },
  { name: "Shifa Tasmiah Tisha", designation: "Lecturer, Dept. of CSE, BAUST" },
  { name: "AKZ Rasel Rahman", designation: "Lecturer, Dept. of CSE, BAUST" },
  { name: "Md. Osama", designation: "Lecturer, Dept. of CSE, BAUST" },
  { name: "S. M Golam Rifat", designation: "Lecturer, Dept. of CSE, BAUST" },
];

const STUDENT_PRESETS = [
  { name: "Shah Md Al Junaid", id: "0802420205101112", level: "2", term: "II" },
  { name: "Shidratul Muntaha", id: "0802420105101113", level: "2", term: "II" },
];

const INITIAL_FORM: ProposalFormData = {
  department: "",
  courseTitle: "",
  courseNo: "",
  proposalTitle: "",
  semester: "",
  submissionDate: "",
  students: [{ name: "", id: "" }],
  level: "",
  term: "",
  teachers: [{ name: "", designation: "" }],
};

function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const d = new Date(dateStr);
  return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`;
}

import Link from "next/link";

export default function ProposalGeneratorPage() {
  const [form, setForm] = useState<ProposalFormData>(INITIAL_FORM);
  const [loading, setLoading] = useState({ pdf: false, png: false, docx: false });
  const previewRef = useRef<HTMLDivElement>(null);

  const update = useCallback(
    (field: keyof Omit<ProposalFormData, "teachers" | "students">, value: string) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const updateStudent = useCallback(
    (index: number, field: "name" | "id", value: string) => {
      setForm((prev) => {
        const students = [...prev.students];
        students[index] = { ...students[index], [field]: value };
        return { ...prev, students };
      });
    },
    []
  );

  const addStudent = useCallback(() => {
    setForm((prev) => ({
      ...prev,
      students: [...prev.students, { name: "", id: "" }],
    }));
  }, []);

  const removeStudent = useCallback((index: number) => {
    setForm((prev) => ({
      ...prev,
      students: prev.students.filter((_, i) => i !== index),
    }));
  }, []);

  const updateTeacher = useCallback(
    (index: number, field: "name" | "designation", value: string) => {
      setForm((prev) => {
        const teachers = [...prev.teachers];
        teachers[index] = { ...teachers[index], [field]: value };
        return { ...prev, teachers };
      });
    },
    []
  );

  const addTeacher = useCallback(() => {
    setForm((prev) => ({
      ...prev,
      teachers: [...prev.teachers, { name: "", designation: "" }],
    }));
  }, []);

  const removeTeacher = useCallback((index: number) => {
    setForm((prev) => ({
      ...prev,
      teachers: prev.teachers.filter((_, i) => i !== index),
    }));
  }, []);

  const handleDownloadPDF = async () => {
    if (!previewRef.current) return;
    setLoading((l) => ({ ...l, pdf: true }));
    try {
      const { downloadPDF } = await import("./download");
      await downloadPDF(previewRef.current, form);
    } catch (e) {
      console.error(e);
      alert("Error generating PDF.");
    }
    setLoading((l) => ({ ...l, pdf: false }));
  };

  const handleDownloadPNG = async () => {
    if (!previewRef.current) return;
    setLoading((l) => ({ ...l, png: true }));
    try {
      const { downloadPNG } = await import("./download");
      await downloadPNG(previewRef.current, form);
    } catch (e) {
      console.error(e);
      alert("Error generating PNG.");
    }
    setLoading((l) => ({ ...l, png: false }));
  };

  const handleDownloadDOCX = async () => {
    setLoading((l) => ({ ...l, docx: true }));
    try {
      const { downloadDOCX } = await import("./download");
      await downloadDOCX(form);
    } catch (e) {
      console.error(e);
      alert("Error generating DOCX.");
    }
    setLoading((l) => ({ ...l, docx: false }));
  };

  return (
    <>
      {/* Background Glows */}
      <div className="bg-glow glow-1" />
      <div className="bg-glow glow-2" />
      <div className="bg-glow glow-3" />

      <header className="app-header">
        <div className="header-content">
          <Link href="/" style={{ color: 'var(--accent-secondary)', textDecoration: 'none', marginBottom: '1rem', display: 'inline-block', fontWeight: 500 }}>
            &larr; Back to Home
          </Link>
          <h1 className="app-title">
            <span className="title-icon">📋</span>
            BAUST Project Proposal Generator
          </h1>
          <p className="app-subtitle">
            Generate professional project proposal cover pages instantly
          </p>
        </div>
      </header>

      <main className="app-container">
        {/* ===== FORM PANEL ===== */}
        <section className="form-panel">
          <div className="panel-header">
            <h2>Fill in Details</h2>
            <p>Enter your project proposal information below</p>
          </div>

          <form onSubmit={(e) => e.preventDefault()} autoComplete="off">
            {/* Course & Project */}
            <div className="form-section">
              <h3 className="section-title">
                <span className="section-icon">📚</span>
                Course &amp; Project
              </h3>
              <div className="form-group">
                <label htmlFor="department">Department</label>
                <select
                  id="department"
                  value={form.department}
                  onChange={(e) => update("department", e.target.value)}
                >
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="coursePreset">Quick Select Course</label>
                <select
                  id="coursePreset"
                  value=""
                  onChange={(e) => {
                    const preset = COURSE_PRESETS.find(c => c.courseNo === e.target.value);
                    if (preset) {
                      setForm(prev => ({ ...prev, courseTitle: preset.courseTitle, courseNo: preset.courseNo }));
                    }
                  }}
                >
                  <option value="">— Select a course —</option>
                  {COURSE_PRESETS.map((c) => (
                    <option key={c.courseNo} value={c.courseNo}>
                      {c.courseNo} — {c.courseTitle}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="courseTitle">Course Title</label>
                  <input
                    id="courseTitle"
                    value={form.courseTitle}
                    onChange={(e) => update("courseTitle", e.target.value)}
                    placeholder="e.g. Software Engineering"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="courseNo">Course No</label>
                  <input
                    id="courseNo"
                    value={form.courseNo}
                    onChange={(e) => update("courseNo", e.target.value)}
                    placeholder="e.g. CSE 3201"
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="proposalTitle">Project / Proposal Title</label>
                <input
                  id="proposalTitle"
                  value={form.proposalTitle}
                  onChange={(e) => update("proposalTitle", e.target.value)}
                  placeholder="e.g. Smart Attendance System using Face Recognition"
                />
              </div>
              <div className="form-group">
                <label htmlFor="semester">Semester</label>
                <input
                  id="semester"
                  value={form.semester}
                  onChange={(e) => update("semester", e.target.value)}
                  placeholder="e.g. Spring 2026"
                  style={{ maxWidth: "48%" }}
                />
              </div>
            </div>

            {/* Submitted By (Group Members) */}
            <div className="form-section">
              <h3 className="section-title">
                <span className="section-icon">🎓</span>
                Submitted By (Group Members)
              </h3>
              {form.students.map((student, i) => (
                <div key={i} className="teacher-entry">
                  <div className="teacher-entry-header">
                    <span className="teacher-number">Member {i + 1}</span>
                    {i > 0 && (
                      <button
                        type="button"
                        className="btn-remove-teacher"
                        onClick={() => removeStudent(i)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Quick Select Student</label>
                    <select
                      value=""
                      onChange={(e) => {
                        const preset = STUDENT_PRESETS.find(s => s.name === e.target.value);
                        if (preset) {
                          updateStudent(i, "name", preset.name);
                          updateStudent(i, "id", preset.id);
                          setForm(prev => ({
                            ...prev,
                            level: preset.level,
                            term: preset.term,
                          }));
                        }
                      }}
                    >
                      <option value="">— Select a student —</option>
                      {STUDENT_PRESETS.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name} — {s.id}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Name</label>
                      <input
                        value={student.name}
                        onChange={(e) => updateStudent(i, "name", e.target.value)}
                        placeholder="Member's full name"
                      />
                    </div>
                    <div className="form-group">
                      <label>ID</label>
                      <input
                        value={student.id}
                        onChange={(e) => updateStudent(i, "id", e.target.value)}
                        placeholder="e.g. 2021334001"
                      />
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="btn-add-teacher"
                onClick={addStudent}
              >
                <span>+</span> Add Another Member
              </button>
              <div className="form-row" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label htmlFor="level">Level</label>
                  <select
                    id="level"
                    value={form.level}
                    onChange={(e) => update("level", e.target.value)}
                  >
                    <option value="">Select Level</option>
                    <option value="1">Level - 1</option>
                    <option value="2">Level - 2</option>
                    <option value="3">Level - 3</option>
                    <option value="4">Level - 4</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="term">Term</label>
                  <select
                    id="term"
                    value={form.term}
                    onChange={(e) => update("term", e.target.value)}
                  >
                    <option value="">Select Term</option>
                    <option value="I">Term - I</option>
                    <option value="II">Term - II</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label htmlFor="submissionDate">Date of Submission</label>
                  <input
                    type="date"
                    id="submissionDate"
                    value={form.submissionDate}
                    onChange={(e) => update("submissionDate", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Supervised By */}
            <div className="form-section">
              <h3 className="section-title">
                <span className="section-icon">👨‍🏫</span>
                Supervised By
              </h3>
              {form.teachers.map((teacher, i) => (
                <div key={i} className="teacher-entry">
                  <div className="teacher-entry-header">
                    <span className="teacher-number">Supervisor {i + 1}</span>
                    {i > 0 && (
                      <button
                        type="button"
                        className="btn-remove-teacher"
                        onClick={() => removeTeacher(i)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Quick Select Supervisor</label>
                    <select
                      value=""
                      onChange={(e) => {
                        const preset = TEACHER_PRESETS.find(t => t.name === e.target.value);
                        if (preset) {
                          updateTeacher(i, "name", preset.name);
                          updateTeacher(i, "designation", preset.designation);
                        }
                      }}
                    >
                      <option value="">— Select a supervisor —</option>
                      {TEACHER_PRESETS.map((t) => (
                        <option key={t.name} value={t.name}>
                          {t.name} — {t.designation}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Name of the Supervisor</label>
                    <input
                      value={teacher.name}
                      onChange={(e) =>
                        updateTeacher(i, "name", e.target.value)
                      }
                      placeholder="Supervisor's full name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Designation</label>
                    <input
                      value={teacher.designation}
                      onChange={(e) =>
                        updateTeacher(i, "designation", e.target.value)
                      }
                      placeholder="e.g. Lecturer, Dept. of CSE, BAUST"
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="btn-add-teacher"
                onClick={addTeacher}
              >
                <span>+</span> Add Another Supervisor
              </button>
            </div>
          </form>

          {/* Download Buttons */}
          <div className="download-section">
            <h3 className="section-title">
              <span className="section-icon">⬇️</span>
              Download Options
            </h3>
            <div className="download-buttons">
              <button
                className={`btn btn-pdf${loading.pdf ? " loading" : ""}`}
                onClick={handleDownloadPDF}
              >
                <span className="btn-icon">📕</span>
                {loading.pdf ? "Generating..." : "Download PDF"}
              </button>
              <button
                className={`btn btn-docx${loading.docx ? " loading" : ""}`}
                onClick={handleDownloadDOCX}
              >
                <span className="btn-icon">📘</span>
                {loading.docx ? "Generating..." : "Download DOCX"}
              </button>
              <button
                className={`btn btn-png${loading.png ? " loading" : ""}`}
                onClick={handleDownloadPNG}
              >
                <span className="btn-icon">🖼️</span>
                {loading.png ? "Generating..." : "Download PNG"}
              </button>
              <button
                className="btn btn-print"
                onClick={() => window.print()}
              >
                <span className="btn-icon">🖨️</span>
                Print Proposal
              </button>
            </div>
          </div>
        </section>

        {/* ===== PREVIEW PANEL ===== */}
        <section className="preview-panel">
          <div className="panel-header preview-header">
            <h2>Live Preview</h2>
            <p>Your project proposal cover page</p>
          </div>
          <div className="preview-wrapper">
            <div className="a4-page" id="proposalPreview" ref={previewRef}>
              {/* University Name */}
              <div className="report-header">
                <h1 className="university-name">
                  Bangladesh Army University of Science and Technology (BAUST),
                  Saidpur
                </h1>
              </div>

              {/* Logo */}
              <div className="logo-section">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/baust-logo.png"
                  alt="BAUST Logo"
                  width={110}
                  height={110}
                  className="university-logo"
                />
              </div>

              {/* Proposal Title */}
              <div className="report-title-section">
                <h2 className="report-type">Project Proposal</h2>
              </div>

              {/* Proposal Name */}
              {form.proposalTitle && (
                <div style={{ textAlign: 'center', margin: '8px 20px 12px', fontFamily: 'Times New Roman, serif' }}>
                  <p style={{ fontSize: '14px', fontWeight: 'bold', fontStyle: 'italic', color: '#000' }}>
                    &ldquo;{form.proposalTitle}&rdquo;
                  </p>
                </div>
              )}

              {/* Course Info Table */}
              <div className="report-course-info">
                <table className="info-table">
                  <tbody>
                    <tr>
                      <td className="label-cell">
                        <b><i>Department</i></b>
                      </td>
                      <td className="separator-cell"><b>:</b></td>
                      <td className="value-cell">{form.department}</td>
                    </tr>
                    <tr>
                      <td className="label-cell">
                        <b><i>Course Title</i></b>
                      </td>
                      <td className="separator-cell"><b>:</b></td>
                      <td className="value-cell">{form.courseTitle}</td>
                    </tr>
                    <tr>
                      <td className="label-cell">
                        <b><i>Course No</i></b>
                      </td>
                      <td className="separator-cell"><b>:</b></td>
                      <td className="value-cell">{form.courseNo}</td>
                    </tr>
                    <tr>
                      <td className="label-cell">
                        <b><i>Semester</i></b>
                      </td>
                      <td className="separator-cell"><b>:</b></td>
                      <td className="value-cell">{form.semester}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Comments */}
              <div className="report-comments">
                <p className="comments-label">
                  <b><i>Comments:</i></b>
                </p>
                <div className="comments-box" />
              </div>

              {/* Submitted By / Supervised By */}
              <div className="report-submission">
                <div className="submission-label-row">
                  <span className="submission-label">
                    <b><i>Submitted By</i></b>
                  </span>
                  <span className="submission-label">
                    <b><i>Supervised By</i></b>
                  </span>
                </div>
                <div className="submission-boxes">
                  {/* Submitted By Box */}
                  <div className="submission-box">
                    {form.students.map((student, i) => (
                      <div key={i} style={{ marginBottom: i < form.students.length - 1 ? '6px' : '0' }}>
                        <p>
                          <b><i>Name:</i></b> {student.name}
                        </p>
                        <p>
                          <b><i>Id:</i></b> {student.id}
                        </p>
                      </div>
                    ))}
                    <p className="level-term-line">
                      <span>
                        <b><i>Level:</i></b> {form.level}
                      </span>
                      <span>
                        <b><i>Term:</i></b> {form.term}
                      </span>
                    </p>
                    <p>
                      <b><i>Date of submission:</i></b>{" "}
                      {formatDate(form.submissionDate)}
                    </p>
                  </div>

                  {/* Supervised By Box */}
                  <div className="submission-box submitted-to-box">
                    <div className="teachers-container">
                      {form.teachers.map((teacher, i) => (
                        <div key={i}>
                          <div className="teacher-preview-entry">
                            <p>
                              <b><i>Name of the Supervisor:</i></b>
                            </p>
                            <p className="teacher-value">{teacher.name}</p>
                            <p>
                              <b><i>Designation:</i></b>
                            </p>
                            <p className="teacher-value">
                              {teacher.designation}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="signature-line">
                      <b><i>Signature:</i></b>{" "}
                      .............................................
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <p>BAUST Project Proposal Generator &copy; 2026 &mdash; Made with ❤️</p>
      </footer>
    </>
  );
}
