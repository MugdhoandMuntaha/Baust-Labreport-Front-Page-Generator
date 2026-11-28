"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  fetchDepartments,
  addDepartment,
  removeDepartment,
  fetchCourses,
  addCourse,
  removeCourse,
  fetchTeachers,
  addTeacher,
  removeTeacher,
  fetchStudents,
  addStudent,
  removeStudent,
  seedDefaultsToSupabase,
  isSupabaseConfigured,
  SUPABASE_SQL_SCHEMA,
  DepartmentItem,
  CourseItem,
  TeacherItem,
  StudentItem,
} from "@/lib/supabase";

export default function ManagePresetsPage() {
  const [activeTab, setActiveTab] = useState<"teachers" | "courses" | "departments" | "students" | "sql">("teachers");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [copied, setCopied] = useState(false);

  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [students, setStudents] = useState<StudentItem[]>([]);

  // Search filter states
  const [teacherSearch, setTeacherSearch] = useState("");
  const [teacherDeptFilter, setTeacherDeptFilter] = useState("");
  const [courseSearch, setCourseSearch] = useState("");
  const [deptSearch, setDeptSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  // Form states for new entries
  const [newDept, setNewDept] = useState("");
  const [newCourse, setNewCourse] = useState({ courseNo: "", courseTitle: "", department: "" });
  const [newTeacher, setNewTeacher] = useState({ name: "", designation: "", department: "" });
  const [newStudent, setNewStudent] = useState({ name: "", studentId: "", level: "1", term: "I", section: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const [d, c, t, s] = await Promise.all([
        fetchDepartments(),
        fetchCourses(),
        fetchTeachers(),
        fetchStudents(),
      ]);
      setDepartments(d);
      setCourses(c);
      setTeachers(t);
      setStudents(s);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered lists
  const filteredTeachers = useMemo(() => {
    const q = teacherSearch.toLowerCase().trim();
    return teachers.filter((t) => {
      if (teacherDeptFilter && t.department !== teacherDeptFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.designation.toLowerCase().includes(q) ||
        (t.department || "").toLowerCase().includes(q)
      );
    });
  }, [teachers, teacherSearch, teacherDeptFilter]);

  const filteredCourses = useMemo(() => {
    const q = courseSearch.toLowerCase().trim();
    if (!q) return courses;
    return courses.filter(
      (c) => c.courseNo.toLowerCase().includes(q) || c.courseTitle.toLowerCase().includes(q)
    );
  }, [courses, courseSearch]);

  const filteredDepartments = useMemo(() => {
    const q = deptSearch.toLowerCase().trim();
    if (!q) return departments;
    return departments.filter((d) => d.name.toLowerCase().includes(q));
  }, [departments, deptSearch]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.toLowerCase().trim();
    if (!q) return students;
    return students.filter(
      (s) => s.name.toLowerCase().includes(q) || s.studentId.toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const handleAddDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDept.trim()) return;
    setActionLoading(true);
    try {
      await addDepartment(newDept.trim());
      setNewDept("");
      setMessage({ text: "Department added successfully!", type: "success" });
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to add department", type: "error" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteDept = async (id?: string | number) => {
    if (!id) return;
    if (!confirm("Are you sure you want to delete this department?")) return;
    try {
      await removeDepartment(id);
      setMessage({ text: "Department deleted!", type: "success" });
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to delete department", type: "error" });
    }
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourse.courseNo.trim() || !newCourse.courseTitle.trim()) return;
    setActionLoading(true);
    try {
      await addCourse(newCourse);
      setNewCourse({ courseNo: "", courseTitle: "", department: "" });
      setMessage({ text: "Course added successfully!", type: "success" });
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to add course", type: "error" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteCourse = async (id?: string | number) => {
    if (!id) return;
    if (!confirm("Are you sure you want to delete this course?")) return;
    try {
      await removeCourse(id);
      setMessage({ text: "Course deleted!", type: "success" });
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to delete course", type: "error" });
    }
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacher.name.trim() || !newTeacher.designation.trim()) return;
    setActionLoading(true);
    try {
      await addTeacher(newTeacher);
      setNewTeacher({ name: "", designation: "", department: "" });
      setMessage({ text: "Teacher added successfully!", type: "success" });
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to add teacher", type: "error" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTeacher = async (id?: string | number) => {
    if (!id) return;
    if (!confirm("Are you sure you want to delete this teacher?")) return;
    try {
      await removeTeacher(id);
      setMessage({ text: "Teacher deleted!", type: "success" });
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to delete teacher", type: "error" });
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.name.trim() || !newStudent.studentId.trim()) return;
    setActionLoading(true);
    try {
      await addStudent(newStudent);
      setNewStudent({ name: "", studentId: "", level: "1", term: "I", section: "" });
      setMessage({ text: "Student added successfully!", type: "success" });
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to add student", type: "error" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteStudent = async (id?: string | number) => {
    if (!id) return;
    if (!confirm("Are you sure you want to delete this student?")) return;
    try {
      await removeStudent(id);
      setMessage({ text: "Student deleted!", type: "success" });
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to delete student", type: "error" });
    }
  };

  const handleSeedDefaults = async () => {
    if (!confirm("This will upload all default BAUST departments, courses, teachers, and students to your Supabase tables. Proceed?")) return;
    setActionLoading(true);
    try {
      const res = await seedDefaultsToSupabase();
      setMessage({
        text: `Successfully seeded ${res.departments} departments, ${res.courses} courses, ${res.teachers} teachers, and ${res.students} students!`,
        type: "success"
      });
      await loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to seed defaults.", type: "error" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCopySQL = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-container">
          <Link href="/" className="navbar-back">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            <span>Home</span>
          </Link>
          <div className="navbar-divider" />
          <div className="navbar-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/baust-logo.png" alt="BAUST" width={26} height={26} className="navbar-logo" />
            <span className="navbar-title">Manage Presets &amp; Database</span>
            <span className="navbar-tag" style={{ background: "#ecfdf5", color: "#059669", borderColor: "#a7f3d0" }}>Supabase</span>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: "1000px", margin: "1.5rem auto", padding: "0 1.5rem" }}>
        {/* Supabase Status Card */}
        <div style={{
          background: isSupabaseConfigured ? "#f0fdf4" : "#fefce8",
          border: `1px solid ${isSupabaseConfigured ? "#bbf7d0" : "#fef08a"}`,
          borderRadius: "10px",
          padding: "1rem 1.25rem",
          marginBottom: "1.25rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem"
        }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: isSupabaseConfigured ? "#22c55e" : "#eab308",
                display: "inline-block"
              }} />
              <strong style={{ color: isSupabaseConfigured ? "#15803d" : "#854d0e", fontSize: "0.95rem" }}>
                {isSupabaseConfigured ? "Supabase Connected (PostgreSQL Cloud Active)" : "Using Local Defaults (Supabase Config Pending)"}
              </strong>
            </div>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.85rem", color: isSupabaseConfigured ? "#166534" : "#713f12" }}>
              {isSupabaseConfigured
                ? "Changes made here are stored directly in your Supabase database and sync live with all cover generators."
                : "Add your NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY into .env.local to enable database cloud sync."}
            </p>
          </div>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              onClick={() => setActiveTab("sql")}
              className="btn"
              style={{ padding: "0.45rem 0.85rem", fontSize: "0.8rem", background: "#f8fafc", border: "1px solid #cbd5e1", color: "#334155" }}
            >
              📜 SQL Tables Setup
            </button>
            {isSupabaseConfigured && (
              <button
                onClick={handleSeedDefaults}
                disabled={actionLoading}
                className="btn btn-pdf"
                style={{ padding: "0.45rem 0.85rem", fontSize: "0.8rem", background: "#ffffff", border: "1px solid #cbd5e1" }}
              >
                📥 Seed Default BAUST Data
              </button>
            )}
          </div>
        </div>

        {/* Message Banner */}
        {message && (
          <div style={{
            padding: "0.75rem 1rem",
            marginBottom: "1rem",
            borderRadius: "8px",
            background: message.type === "success" ? "#f0fdf4" : "#fef2f2",
            border: `1px solid ${message.type === "success" ? "#86efac" : "#fca5a5"}`,
            color: message.type === "success" ? "#166534" : "#991b1b",
            fontSize: "0.9rem",
            display: "flex",
            justifyContent: "space-between"
          }}>
            <span>{message.text}</span>
            <button onClick={() => setMessage(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "inherit" }}>&times;</button>
          </div>
        )}

        {/* Tabs */}
        <div style={{
          display: "flex",
          gap: "0.5rem",
          borderBottom: "1px solid #e2e8f0",
          marginBottom: "1.25rem",
          overflowX: "auto"
        }}>
          {[
            { key: "teachers", label: "👨‍🏫 Teachers", count: teachers.length },
            { key: "courses", label: "📚 Courses", count: courses.length },
            { key: "departments", label: "🏛️ Departments", count: departments.length },
            { key: "students", label: "🎓 Students", count: students.length },
            { key: "sql", label: "⚙️ Supabase SQL Schema", count: null },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              style={{
                padding: "0.6rem 1.1rem",
                border: "none",
                background: "none",
                borderBottom: activeTab === tab.key ? "2px solid #4f46e5" : "2px solid transparent",
                color: activeTab === tab.key ? "#4f46e5" : "#64748b",
                fontWeight: activeTab === tab.key ? 600 : 500,
                fontSize: "0.9rem",
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.2s"
              }}
            >
              {tab.label} {tab.count !== null ? `(${tab.count})` : ""}
            </button>
          ))}
        </div>

        {/* TAB 1: TEACHERS */}
        {activeTab === "teachers" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: "1.25rem", alignItems: "start" }}>
            {/* Sticky Form */}
            <div style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              padding: "1.25rem",
              position: "sticky",
              top: "4.5rem"
            }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0f172a", marginBottom: "1rem" }}>+ Add New Teacher</h3>
              <form onSubmit={handleAddTeacher}>
                <div className="form-group">
                  <label>Teacher Name *</label>
                  <input
                    value={newTeacher.name}
                    onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })}
                    placeholder="e.g. Dr. John Doe"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <select
                    value={newTeacher.department}
                    onChange={(e) => setNewTeacher({ ...newTeacher, department: e.target.value })}
                  >
                    <option value="">Select Department</option>
                    {departments.map((d) => (
                      <option key={d.name} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Designation &amp; Department *</label>
                  <input
                    value={newTeacher.designation}
                    onChange={(e) => setNewTeacher({ ...newTeacher, designation: e.target.value })}
                    placeholder="e.g. Lecturer, Dept. of CSE, BAUST"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={actionLoading || !isSupabaseConfigured}
                  className="btn btn-pdf"
                  style={{ width: "100%", marginTop: "0.5rem" }}
                >
                  {isSupabaseConfigured ? "Save Teacher" : "Configure Supabase to Add"}
                </button>
              </form>
            </div>

            {/* List with internal scroll & search */}
            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
                <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0f172a", margin: 0 }}>
                  Teachers List ({filteredTeachers.length})
                </h3>
              </div>

              {/* Search & Department Filter */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "0.75rem" }}>
                <input
                  value={teacherSearch}
                  onChange={(e) => setTeacherSearch(e.target.value)}
                  placeholder="🔍 Search teacher..."
                  style={{ fontSize: "0.85rem", padding: "0.5rem 0.75rem" }}
                />
                <select
                  value={teacherDeptFilter}
                  onChange={(e) => setTeacherDeptFilter(e.target.value)}
                  style={{ fontSize: "0.85rem", padding: "0.5rem 0.75rem" }}
                >
                  <option value="">All Departments ({teachers.length})</option>
                  {departments.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Scrollable Container */}
              <div style={{
                maxHeight: "480px",
                overflowY: "auto",
                paddingRight: "0.35rem"
              }}>
                {filteredTeachers.length === 0 ? (
                  <p style={{ color: "#94a3b8", fontSize: "0.85rem", textAlign: "center", padding: "2rem 0" }}>
                    No teachers found matching &ldquo;{teacherSearch}&rdquo;
                  </p>
                ) : (
                  filteredTeachers.map((t, idx) => (
                    <div
                      key={t.id || idx}
                      style={{
                        padding: "0.65rem 0",
                        borderBottom: idx < filteredTeachers.length - 1 ? "1px solid #f1f5f9" : "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "1rem"
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: "0.88rem", color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {t.name}
                        </div>
                        <div style={{ fontSize: "0.78rem", color: "#64748b" }}>{t.designation}</div>
                        {t.department && (
                          <div style={{ fontSize: "0.72rem", color: "#4f46e5", marginTop: "0.15rem" }}>{t.department}</div>
                        )}
                      </div>
                      {t.id && (
                        <button
                          onClick={() => handleDeleteTeacher(t.id)}
                          style={{
                            padding: "0.25rem 0.55rem",
                            background: "#fee2e2",
                            color: "#dc2626",
                            border: "1px solid #fca5a5",
                            borderRadius: "6px",
                            fontSize: "0.72rem",
                            cursor: "pointer",
                            flexShrink: 0
                          }}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COURSES */}
        {activeTab === "courses" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: "1.25rem", alignItems: "start" }}>
            <div style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              padding: "1.25rem",
              position: "sticky",
              top: "4.5rem"
            }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0f172a", marginBottom: "1rem" }}>+ Add New Course</h3>
              <form onSubmit={handleAddCourse}>
                <div className="form-group">
                  <label>Course Code *</label>
                  <input
                    value={newCourse.courseNo}
                    onChange={(e) => setNewCourse({ ...newCourse, courseNo: e.target.value })}
                    placeholder="e.g. CSE 2201"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Course Title *</label>
                  <input
                    value={newCourse.courseTitle}
                    onChange={(e) => setNewCourse({ ...newCourse, courseTitle: e.target.value })}
                    placeholder="e.g. Data Structures and Algorithm II"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={actionLoading || !isSupabaseConfigured}
                  className="btn btn-pdf"
                  style={{ width: "100%", marginTop: "0.5rem" }}
                >
                  {isSupabaseConfigured ? "Save Course" : "Configure Supabase to Add"}
                </button>
              </form>
            </div>

            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1.25rem" }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0f172a", marginBottom: "0.75rem" }}>
                Courses List ({filteredCourses.length})
              </h3>

              <div style={{ marginBottom: "0.75rem" }}>
                <input
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                  placeholder="🔍 Search course by code or title..."
                  style={{ fontSize: "0.85rem", padding: "0.5rem 0.75rem" }}
                />
              </div>

              <div style={{
                maxHeight: "480px",
                overflowY: "auto",
                paddingRight: "0.35rem"
              }}>
                {filteredCourses.length === 0 ? (
                  <p style={{ color: "#94a3b8", fontSize: "0.85rem", textAlign: "center", padding: "2rem 0" }}>
                    No courses found matching &ldquo;{courseSearch}&rdquo;
                  </p>
                ) : (
                  filteredCourses.map((c, idx) => (
                    <div
                      key={c.id || idx}
                      style={{
                        padding: "0.65rem 0",
                        borderBottom: idx < filteredCourses.length - 1 ? "1px solid #f1f5f9" : "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "1rem"
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <span style={{
                          fontWeight: 700,
                          fontSize: "0.78rem",
                          background: "#eef2ff",
                          color: "#4f46e5",
                          padding: "0.15rem 0.4rem",
                          borderRadius: "4px",
                          marginRight: "0.5rem"
                        }}>
                          {c.courseNo}
                        </span>
                        <span style={{ fontWeight: 500, fontSize: "0.88rem", color: "#0f172a" }}>{c.courseTitle}</span>
                      </div>
                      {c.id && (
                        <button
                          onClick={() => handleDeleteCourse(c.id)}
                          style={{
                            padding: "0.25rem 0.55rem",
                            background: "#fee2e2",
                            color: "#dc2626",
                            border: "1px solid #fca5a5",
                            borderRadius: "6px",
                            fontSize: "0.72rem",
                            cursor: "pointer",
                            flexShrink: 0
                          }}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DEPARTMENTS */}
        {activeTab === "departments" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: "1.25rem", alignItems: "start" }}>
            <div style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              padding: "1.25rem",
              position: "sticky",
              top: "4.5rem"
            }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0f172a", marginBottom: "1rem" }}>+ Add Department</h3>
              <form onSubmit={handleAddDept}>
                <div className="form-group">
                  <label>Department Full Name *</label>
                  <input
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    placeholder="e.g. Computer Science and Engineering (CSE)"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={actionLoading || !isSupabaseConfigured}
                  className="btn btn-pdf"
                  style={{ width: "100%", marginTop: "0.5rem" }}
                >
                  {isSupabaseConfigured ? "Save Department" : "Configure Supabase to Add"}
                </button>
              </form>
            </div>

            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1.25rem" }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0f172a", marginBottom: "0.75rem" }}>
                Departments List ({filteredDepartments.length})
              </h3>

              <div style={{ marginBottom: "0.75rem" }}>
                <input
                  value={deptSearch}
                  onChange={(e) => setDeptSearch(e.target.value)}
                  placeholder="🔍 Search department..."
                  style={{ fontSize: "0.85rem", padding: "0.5rem 0.75rem" }}
                />
              </div>

              <div style={{
                maxHeight: "480px",
                overflowY: "auto",
                paddingRight: "0.35rem"
              }}>
                {filteredDepartments.length === 0 ? (
                  <p style={{ color: "#94a3b8", fontSize: "0.85rem", textAlign: "center", padding: "2rem 0" }}>
                    No departments found matching &ldquo;{deptSearch}&rdquo;
                  </p>
                ) : (
                  filteredDepartments.map((d, idx) => (
                    <div
                      key={d.id || idx}
                      style={{
                        padding: "0.65rem 0",
                        borderBottom: idx < filteredDepartments.length - 1 ? "1px solid #f1f5f9" : "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "1rem"
                      }}
                    >
                      <span style={{ fontWeight: 500, fontSize: "0.88rem", color: "#0f172a" }}>{d.name}</span>
                      {d.id && (
                        <button
                          onClick={() => handleDeleteDept(d.id)}
                          style={{
                            padding: "0.25rem 0.55rem",
                            background: "#fee2e2",
                            color: "#dc2626",
                            border: "1px solid #fca5a5",
                            borderRadius: "6px",
                            fontSize: "0.72rem",
                            cursor: "pointer",
                            flexShrink: 0
                          }}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: STUDENTS */}
        {activeTab === "students" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: "1.25rem", alignItems: "start" }}>
            <div style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              padding: "1.25rem",
              position: "sticky",
              top: "4.5rem"
            }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0f172a", marginBottom: "1rem" }}>+ Add Student Preset</h3>
              <form onSubmit={handleAddStudent}>
                <div className="form-group">
                  <label>Student Name *</label>
                  <input
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                    placeholder="Full name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Student ID / Roll *</label>
                  <input
                    value={newStudent.studentId}
                    onChange={(e) => setNewStudent({ ...newStudent, studentId: e.target.value })}
                    placeholder="e.g. 0802420205101112"
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Level</label>
                    <select
                      value={newStudent.level}
                      onChange={(e) => setNewStudent({ ...newStudent, level: e.target.value })}
                    >
                      <option value="1">Level 1</option>
                      <option value="2">Level 2</option>
                      <option value="3">Level 3</option>
                      <option value="4">Level 4</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Term</label>
                    <select
                      value={newStudent.term}
                      onChange={(e) => setNewStudent({ ...newStudent, term: e.target.value })}
                    >
                      <option value="I">Term I</option>
                      <option value="II">Term II</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={actionLoading || !isSupabaseConfigured}
                  className="btn btn-pdf"
                  style={{ width: "100%", marginTop: "0.5rem" }}
                >
                  {isSupabaseConfigured ? "Save Student" : "Configure Supabase to Add"}
                </button>
              </form>
            </div>

            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1.25rem" }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0f172a", marginBottom: "0.75rem" }}>
                Students List ({filteredStudents.length})
              </h3>

              <div style={{ marginBottom: "0.75rem" }}>
                <input
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="🔍 Search student by name or ID..."
                  style={{ fontSize: "0.85rem", padding: "0.5rem 0.75rem" }}
                />
              </div>

              <div style={{
                maxHeight: "480px",
                overflowY: "auto",
                paddingRight: "0.35rem"
              }}>
                {filteredStudents.length === 0 ? (
                  <p style={{ color: "#94a3b8", fontSize: "0.85rem", textAlign: "center", padding: "2rem 0" }}>
                    No students found matching &ldquo;{studentSearch}&rdquo;
                  </p>
                ) : (
                  filteredStudents.map((s, idx) => (
                    <div
                      key={s.id || idx}
                      style={{
                        padding: "0.65rem 0",
                        borderBottom: idx < filteredStudents.length - 1 ? "1px solid #f1f5f9" : "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "1rem"
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: "0.88rem", color: "#0f172a" }}>{s.name}</div>
                        <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                          ID: {s.studentId} • Level: {s.level} • Term: {s.term}
                        </div>
                      </div>
                      {s.id && (
                        <button
                          onClick={() => handleDeleteStudent(s.id)}
                          style={{
                            padding: "0.25rem 0.55rem",
                            background: "#fee2e2",
                            color: "#dc2626",
                            border: "1px solid #fca5a5",
                            borderRadius: "6px",
                            fontSize: "0.72rem",
                            cursor: "pointer",
                            flexShrink: 0
                          }}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SQL SCHEMA */}
        {activeTab === "sql" && (
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
              <div>
                <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0f172a", margin: 0 }}>Supabase PostgreSQL Schema</h3>
                <p style={{ fontSize: "0.85rem", color: "#64748b", margin: "0.25rem 0 0" }}>
                  Run this in your <strong>Supabase Dashboard &gt; SQL Editor</strong> to create all tables and RLS access policies automatically.
                </p>
              </div>
              <button
                onClick={handleCopySQL}
                className="btn btn-pdf"
                style={{ padding: "0.5rem 1rem", fontSize: "0.85rem", background: copied ? "#22c55e" : "#4f46e5", color: "#fff" }}
              >
                {copied ? "✓ Copied to Clipboard" : "📋 Copy SQL Query"}
              </button>
            </div>
            <pre style={{
              background: "#0f172a",
              color: "#f8fafc",
              padding: "1.25rem",
              borderRadius: "8px",
              fontSize: "0.85rem",
              overflowX: "auto",
              fontFamily: "monospace",
              lineHeight: 1.5
            }}>
              {SUPABASE_SQL_SCHEMA.trim()}
            </pre>
          </div>
        )}
      </div>
    </>
  );
}
