import { createClient, SupabaseClient } from "@supabase/supabase-js";
import {
  DEFAULT_DEPARTMENTS,
  DEFAULT_TEACHERS,
  DEFAULT_STUDENTS,
} from "./baustPresets";

export { DEFAULT_DEPARTMENTS, DEFAULT_TEACHERS, DEFAULT_STUDENTS };

export interface DepartmentItem {
  id?: string | number;
  name: string;
}

export interface CourseItem {
  id?: string | number;
  courseNo: string;
  courseTitle: string;
  department?: string;
}

export interface TeacherItem {
  id?: string | number;
  name: string;
  designation: string;
  department?: string;
}

export interface StudentItem {
  id?: string | number;
  name: string;
  studentId: string;
  level: string;
  term: string;
  section?: string;
}

export const DEFAULT_COURSES: { courseNo: string; courseTitle: string }[] = [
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

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(
  supabaseUrl.trim().length > 0 &&
  supabaseAnonKey.trim().length > 0 &&
  !supabaseUrl.includes("your-project")
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// ---------------- Supabase CRUD Helpers ----------------

// Departments
export async function fetchDepartments(): Promise<DepartmentItem[]> {
  if (!supabase) return DEFAULT_DEPARTMENTS.map(name => ({ name }));
  try {
    const { data, error } = await supabase
      .from("departments")
      .select("*")
      .order("name", { ascending: true });

    if (error || !data || data.length === 0) {
      return DEFAULT_DEPARTMENTS.map(name => ({ name }));
    }
    return data.map(d => ({ id: d.id, name: d.name }));
  } catch (e) {
    console.error("Error fetching departments from Supabase:", e);
    return DEFAULT_DEPARTMENTS.map(name => ({ name }));
  }
}

export async function addDepartment(name: string): Promise<any> {
  if (!supabase) throw new Error("Supabase is not configured yet. Please add your Supabase credentials in .env.local");
  const { data, error } = await supabase.from("departments").insert([{ name }]).select();
  if (error) throw new Error(error.message);
  return data?.[0];
}

export async function removeDepartment(id: string | number): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("departments").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// Courses
export async function fetchCourses(): Promise<CourseItem[]> {
  if (!supabase) return DEFAULT_COURSES;
  try {
    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .order("course_no", { ascending: true });

    if (error || !data || data.length === 0) {
      return DEFAULT_COURSES;
    }
    return data.map(c => ({
      id: c.id,
      courseNo: c.course_no,
      courseTitle: c.course_title,
      department: c.department
    }));
  } catch (e) {
    console.error("Error fetching courses from Supabase:", e);
    return DEFAULT_COURSES;
  }
}

export async function addCourse(course: { courseNo: string; courseTitle: string; department?: string }): Promise<any> {
  if (!supabase) throw new Error("Supabase is not configured yet.");
  const { data, error } = await supabase.from("courses").insert([{
    course_no: course.courseNo,
    course_title: course.courseTitle,
    department: course.department || ""
  }]).select();
  if (error) throw new Error(error.message);
  return data?.[0];
}

export async function removeCourse(id: string | number): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("courses").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// Teachers
export async function fetchTeachers(): Promise<TeacherItem[]> {
  if (!supabase) return DEFAULT_TEACHERS;
  try {
    const { data, error } = await supabase
      .from("teachers")
      .select("*")
      .order("name", { ascending: true });

    if (error || !data || data.length === 0) {
      return DEFAULT_TEACHERS;
    }
    return data.map(t => ({
      id: t.id,
      name: t.name,
      designation: t.designation,
      department: t.department
    }));
  } catch (e) {
    console.error("Error fetching teachers from Supabase:", e);
    return DEFAULT_TEACHERS;
  }
}

export async function addTeacher(teacher: { name: string; designation: string; department?: string }): Promise<any> {
  if (!supabase) throw new Error("Supabase is not configured yet.");
  const { data, error } = await supabase.from("teachers").insert([{
    name: teacher.name,
    designation: teacher.designation,
    department: teacher.department || ""
  }]).select();
  if (error) throw new Error(error.message);
  return data?.[0];
}

export async function removeTeacher(id: string | number): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("teachers").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// Students
export async function fetchStudents(): Promise<StudentItem[]> {
  if (!supabase) return DEFAULT_STUDENTS.map(s => ({ ...s, studentId: s.id }));
  try {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("name", { ascending: true });

    if (error || !data || data.length === 0) {
      return DEFAULT_STUDENTS.map(s => ({ ...s, studentId: s.id }));
    }
    return data.map(s => ({
      id: s.id,
      name: s.name,
      studentId: s.student_id,
      level: s.level,
      term: s.term,
      section: s.section
    }));
  } catch (e) {
    console.error("Error fetching students from Supabase:", e);
    return DEFAULT_STUDENTS.map(s => ({ ...s, studentId: s.id }));
  }
}

export async function addStudent(student: { name: string; studentId: string; level: string; term: string; section?: string }): Promise<any> {
  if (!supabase) throw new Error("Supabase is not configured yet.");
  const { data, error } = await supabase.from("students").insert([{
    name: student.name,
    student_id: student.studentId,
    level: student.level,
    term: student.term,
    section: student.section || ""
  }]).select();
  if (error) throw new Error(error.message);
  return data?.[0];
}

export async function removeStudent(id: string | number): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("students").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// Seed default data into Supabase
export async function seedDefaultsToSupabase(): Promise<{ departments: number; courses: number; teachers: number; students: number }> {
  if (!supabase) throw new Error("Supabase is not configured.");

  // Departments
  const deptInserts = DEFAULT_DEPARTMENTS.map(name => ({ name }));
  const { error: deptErr } = await supabase.from("departments").insert(deptInserts);
  if (deptErr) throw new Error("Departments seed error: " + deptErr.message);

  // Courses
  const courseInserts = DEFAULT_COURSES.map(c => ({
    course_no: c.courseNo,
    course_title: c.courseTitle,
    department: ""
  }));
  const { error: courseErr } = await supabase.from("courses").insert(courseInserts);
  if (courseErr) throw new Error("Courses seed error: " + courseErr.message);

  // Teachers
  const teacherInserts = DEFAULT_TEACHERS.map(t => ({
    name: t.name,
    designation: t.designation,
    department: t.department || ""
  }));
  const { error: teacherErr } = await supabase.from("teachers").insert(teacherInserts);
  if (teacherErr) throw new Error("Teachers seed error: " + teacherErr.message);

  // Students
  const studentInserts = DEFAULT_STUDENTS.map(s => ({
    name: s.name,
    student_id: s.id,
    level: s.level,
    term: s.term,
    section: s.section || ""
  }));
  const { error: studentErr } = await supabase.from("students").insert(studentInserts);
  if (studentErr) throw new Error("Students seed error: " + studentErr.message);

  return {
    departments: deptInserts.length,
    courses: courseInserts.length,
    teachers: teacherInserts.length,
    students: studentInserts.length,
  };
}

// SQL Schema for one-click setup in Supabase SQL Editor
export const SUPABASE_SQL_SCHEMA = `
-- Run this SQL query in your Supabase SQL Editor:
create table if not exists departments (
  id bigint primary key generated always as identity,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists courses (
  id bigint primary key generated always as identity,
  course_no text not null,
  course_title text not null,
  department text default '',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists teachers (
  id bigint primary key generated always as identity,
  name text not null,
  designation text not null,
  department text default '',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists students (
  id bigint primary key generated always as identity,
  name text not null,
  student_id text not null,
  level text default '',
  term text default '',
  section text default '',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS) & Public access policies for simple client access:
alter table departments enable row level security;
alter table courses enable row level security;
alter table teachers enable row level security;
alter table students enable row level security;

create policy "Allow public read on departments" on departments for select using (true);
create policy "Allow public insert on departments" on departments for insert with check (true);
create policy "Allow public delete on departments" on departments for delete using (true);

create policy "Allow public read on courses" on courses for select using (true);
create policy "Allow public insert on courses" on courses for insert with check (true);
create policy "Allow public delete on courses" on courses for delete using (true);

create policy "Allow public read on teachers" on teachers for select using (true);
create policy "Allow public insert on teachers" on teachers for insert with check (true);
create policy "Allow public delete on teachers" on teachers for delete using (true);

create policy "Allow public read on students" on students for select using (true);
create policy "Allow public insert on students" on students for insert with check (true);
create policy "Allow public delete on students" on students for delete using (true);
`;
