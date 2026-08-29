"use client";

import { useState, useEffect, useCallback } from "react";
import {
  fetchDepartments,
  fetchCourses,
  fetchTeachers,
  fetchStudents,
  DepartmentItem,
  CourseItem,
  TeacherItem,
  StudentItem,
  isSupabaseConfigured,
  DEFAULT_DEPARTMENTS,
  DEFAULT_COURSES,
  DEFAULT_TEACHERS,
  DEFAULT_STUDENTS,
} from "./supabase";

export function usePresets() {
  const [departments, setDepartments] = useState<DepartmentItem[]>(
    DEFAULT_DEPARTMENTS.map((name) => ({ name }))
  );
  const [courses, setCourses] = useState<CourseItem[]>(DEFAULT_COURSES);
  const [teachers, setTeachers] = useState<TeacherItem[]>(DEFAULT_TEACHERS);
  const [students, setStudents] = useState<StudentItem[]>(
    DEFAULT_STUDENTS.map((s) => ({ ...s, studentId: s.id }))
  );
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [deptData, courseData, teacherData, studentData] = await Promise.all([
        fetchDepartments(),
        fetchCourses(),
        fetchTeachers(),
        fetchStudents(),
      ]);

      if (deptData.length > 0) setDepartments(deptData);
      if (courseData.length > 0) setCourses(courseData);
      if (teacherData.length > 0) setTeachers(teacherData);
      if (studentData.length > 0) setStudents(studentData);
    } catch (e) {
      console.error("Error loading presets from Supabase:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  return {
    departments,
    courses,
    teachers,
    students,
    loading,
    refresh: loadAll,
    isSupabaseConfigured,
  };
}
