"use client";

import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import type { ProjectCoverConfig, ProjectCoverFormData } from "@/lib/projectCoverConfig";
import { usePresets } from "@/lib/usePresets";
import TeacherPresetSelect from "@/components/TeacherPresetSelect";

const INITIAL_FORM: ProjectCoverFormData = {
  department: "",
  courseTitle: "",
  courseNo: "",
  projectTitle: "",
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
  if (Number.isNaN(d.getTime())) return dateStr;
  return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`;
}

interface ProjectCoverGeneratorProps {
  config: ProjectCoverConfig;
}

/** Shared BAUST cover page generator for Project Proposal and Project Report pages. */
export default function ProjectCoverGenerator({ config }: ProjectCoverGeneratorProps) {
  const {
    departments: DEPARTMENTS,
    courses: COURSE_PRESETS,
    teachers: TEACHER_PRESETS,
    students: STUDENT_PRESETS,
  } = usePresets();
  const [form, setForm] = useState<ProjectCoverFormData>(INITIAL_FORM);
  const [loading, setLoading] = useState({ pdf: false, png: false, docx: false });
  const [openSection, setOpenSection] = useState<string | null>("course");
  const previewRef = useRef<HTMLDivElement>(null);

  const toggleSection = (section: string) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  const update = useCallback(
    (field: keyof Omit<ProjectCoverFormData, "teachers" | "students">, value: string) => {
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
      const { downloadPDF } = await import("@/lib/projectCoverDownload");
      await downloadPDF(previewRef.current, form, config);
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
      const { downloadPNG } = await import("@/lib/projectCoverDownload");
      await downloadPNG(previewRef.current, form, config);
    } catch (e) {
      console.error(e);
      alert("Error generating PNG.");
    }
    setLoading((l) => ({ ...l, png: false }));
  };

  const handleDownloadDOCX = async () => {
    setLoading((l) => ({ ...l, docx: true }));
    try {
      const { downloadDOCX } = await import("@/lib/projectCoverDownload");
      await downloadDOCX(form, config);
    } catch (e) {
      console.error(e);
      alert("Error generating DOCX.");
    }
    setLoading((l) => ({ ...l, docx: false }));
  };

  return (
    <>
      <div className="bg-glow glow-1" />
      <div className="bg-glow glow-2" />
      <div className="bg-glow glow-3" />

      <header className="navbar">
        <div className="navbar-container">
          <Link href="/" className="navbar-back">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            <span>Back</span>
          </Link>
          <div className="navbar-divider" />
          <div className="navbar-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/baust-logo.png" alt="BAUST" width={26} height={26} className="navbar-logo" />
            <span className="navbar-title">{config.navbarTitle}</span>
            <span className="navbar-tag">BAUST</span>
          </div>
          <Link href="/manage" className="navbar-manage" title="Manage Presets / Database">
            ⚙️ Manage Presets
          </Link>
        </div>
      </header>

      <main className="app-container">
        {/* ===== FORM PANEL ===== */}
        <section className="form-panel">
          <div className="panel-header">
            <h2>Fill in Details</h2>
            <p>{config.subtitle}</p>
          </div>

          <form onSubmit={(e) => e.preventDefault()} autoComplete="off">
            {/* Course & Project */}
            <div className={`form-section ${openSection === "course" ? "" : "collapsed"}`}>
              <h3 className="section-title" onClick={() => toggleSection("course")}>
                <span className="section-icon">📚</span>
                Course &amp; Project
                <span className="section-chevron" />
              </h3>
              <div className="collapsible-content">
                <div className="form-group">
                  <label htmlFor="department">Department</label>
                  <select
                    id="department"
                    value={form.department}
                    onChange={(e) => update("department", e.target.value)}
                  >
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map((d) => {
                      const name = typeof d === "string" ? d : d.name;
                      return (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="coursePreset">Quick Select Course</label>
                  <select
                    id="coursePreset"
                    value=""
                    onChange={(e) => {
                      const preset = COURSE_PRESETS.find((c) => c.courseNo === e.target.value);
                      if (preset) {
                        setForm((prev) => ({
                          ...prev,
                          courseTitle: preset.courseTitle,
                          courseNo: preset.courseNo,
                        }));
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
                  <label htmlFor="projectTitle">{config.titleLabel}</label>
                  <input
                    id="projectTitle"
                    value={form.projectTitle}
                    onChange={(e) => update("projectTitle", e.target.value)}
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
            </div>

            {/* Submitted By (Group Members) */}
            <div className={`form-section ${openSection === "student" ? "" : "collapsed"}`}>
              <h3 className="section-title" onClick={() => toggleSection("student")}>
                <span className="section-icon">🎓</span>
                Submitted By (Group Members)
                <span className="section-chevron" />
              </h3>
              <div className="collapsible-content">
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
                          const preset = STUDENT_PRESETS.find((s) => s.name === e.target.value);
                          if (preset) {
                            updateStudent(i, "name", preset.name);
                            updateStudent(i, "id", preset.studentId || String(preset.id || ""));
                            setForm((prev) => ({
                              ...prev,
                              level: preset.level,
                              term: preset.term,
                            }));
                          }
                        }}
                      >
                        <option value="">— Select a student —</option>
                        {STUDENT_PRESETS.map((s, idx) => {
                          const studentCode = s.studentId || String(s.id || "");
                          return (
                            <option key={studentCode || idx} value={s.name}>
                              {s.name} — {studentCode}
                            </option>
                          );
                        })}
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
                <div className="form-row" style={{ marginTop: "1rem" }}>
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
                  <div className="form-group" style={{ gridColumn: "span 2" }}>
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
            </div>

            {/* Supervised By */}
            <div className={`form-section ${openSection === "teacher" ? "" : "collapsed"}`}>
              <h3 className="section-title" onClick={() => toggleSection("teacher")}>
                <span className="section-icon">👨‍🏫</span>
                Supervised By
                <span className="section-chevron" />
              </h3>
              <div className="collapsible-content">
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
                    <TeacherPresetSelect
                      teachers={TEACHER_PRESETS}
                      selectedDepartment={form.department}
                      label="Quick Select Supervisor"
                      placeholder="— Select a supervisor —"
                      onSelect={(preset) => {
                        updateTeacher(i, "name", preset.name);
                        updateTeacher(i, "designation", preset.designation);
                      }}
                    />
                    <div className="form-group">
                      <label>Name of the Supervisor</label>
                      <input
                        value={teacher.name}
                        onChange={(e) => updateTeacher(i, "name", e.target.value)}
                        placeholder="Supervisor's full name"
                      />
                    </div>
                    <div className="form-group">
                      <label>Designation</label>
                      <input
                        value={teacher.designation}
                        onChange={(e) => updateTeacher(i, "designation", e.target.value)}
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
            </div>
          </form>

          {/* Download Buttons */}
          <div className={`download-section ${openSection === "download" ? "" : "collapsed"}`}>
            <h3 className="section-title" onClick={() => toggleSection("download")}>
              <span className="section-icon">⬇️</span>
              Download Options
              <span className="section-chevron" />
            </h3>
            <div className="collapsible-content">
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
                  {config.printButtonLabel}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ===== PREVIEW PANEL ===== */}
        <section className="preview-panel">
          <div className="preview-wrapper">
            <div className="a4-page" id={config.previewId} ref={previewRef}>
              {/* Background Watermark */}
              <div className="page-watermark">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/baust-logo.png" alt="Watermark" />
              </div>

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

              {/* Document Heading */}
              <div className="report-title-section">
                <h2 className="report-type">{config.documentHeading}</h2>
              </div>

              {/* Project Title */}
              {form.projectTitle && (
                <div style={{ textAlign: "center", margin: "8px 20px 12px", fontFamily: "Times New Roman, serif" }}>
                  <p style={{ fontSize: "14px", fontWeight: "bold", fontStyle: "italic", color: "#000" }}>
                    &ldquo;{form.projectTitle}&rdquo;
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
                      <div key={i} style={{ marginBottom: i < form.students.length - 1 ? "6px" : "0" }}>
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
    </>
  );
}
