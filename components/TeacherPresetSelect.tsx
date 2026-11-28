"use client";

import type { TeacherItem } from "@/lib/supabase";

interface TeacherPresetSelectProps {
  teachers: TeacherItem[];
  selectedDepartment?: string;
  label: string;
  placeholder: string;
  onSelect: (teacher: TeacherItem) => void;
}

/**
 * Grouped teacher preset dropdown. When a department is selected, teachers from
 * that department appear first, followed by teachers from other departments.
 */
export default function TeacherPresetSelect({
  teachers,
  selectedDepartment,
  label,
  placeholder,
  onSelect,
}: TeacherPresetSelectProps) {
  const indexed = teachers.map((t, index) => ({ teacher: t, index }));
  const dept = selectedDepartment?.trim();

  const matching = dept
    ? indexed.filter(({ teacher }) => teacher.department === dept)
    : [];
  const others = dept
    ? indexed.filter(({ teacher }) => teacher.department !== dept)
    : indexed;
  const useDeptSplit = Boolean(dept && matching.length > 0);

  // Group teachers by department when no department is selected (or none match)
  const groupedByDept = !useDeptSplit
    ? indexed.reduce<Record<string, typeof indexed>>((acc, item) => {
        const key = item.teacher.department || "Other";
        if (!acc[key]) acc[key] = [];
        acc[key].push(item);
        return acc;
      }, {})
    : null;

  return (
    <div className="form-group">
      <label>{label}</label>
      <select
        value=""
        onChange={(e) => {
          const idx = Number(e.target.value);
          if (!Number.isNaN(idx) && teachers[idx]) {
            onSelect(teachers[idx]);
          }
        }}
      >
        <option value="">{placeholder}</option>
        {useDeptSplit ? (
          <>
            <optgroup label={dept}>
              {matching.map(({ teacher, index }) => (
                <option key={index} value={String(index)}>
                  {teacher.name} — {teacher.designation}
                </option>
              ))}
            </optgroup>
            {others.length > 0 && (
              <optgroup label="Other Departments">
                {others.map(({ teacher, index }) => (
                  <option key={index} value={String(index)}>
                    {teacher.name} — {teacher.designation}
                  </option>
                ))}
              </optgroup>
            )}
          </>
        ) : (
          Object.entries(groupedByDept || {}).map(([groupName, items]) => (
            <optgroup key={groupName} label={groupName}>
              {items.map(({ teacher, index }) => (
                <option key={index} value={String(index)}>
                  {teacher.name} — {teacher.designation}
                </option>
              ))}
            </optgroup>
          ))
        )}
      </select>
    </div>
  );
}
