import {
  DEFAULT_DEPARTMENTS,
  DEFAULT_TEACHERS,
  DEFAULT_STUDENTS,
} from "../../lib/baustPresets";

export { DEFAULT_DEPARTMENTS, DEFAULT_TEACHERS, DEFAULT_STUDENTS };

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

/** Filter BAUST departments, teachers, courses, and student presets for agents or UI. */
export function queryPresets(department?: string, search?: string) {
  const deptQuery = (department || "").trim().toLowerCase();
  const textQuery = (search || "").trim().toLowerCase();

  const teachers = DEFAULT_TEACHERS.filter((t) => {
    if (deptQuery && !(t.department || "").toLowerCase().includes(deptQuery)) {
      return false;
    }
    if (textQuery) {
      return (
        t.name.toLowerCase().includes(textQuery) ||
        t.designation.toLowerCase().includes(textQuery)
      );
    }
    return true;
  });

  return {
    departments: DEFAULT_DEPARTMENTS,
    teachers,
    courses: DEFAULT_COURSES,
    students: DEFAULT_STUDENTS,
  };
}
