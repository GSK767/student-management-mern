import { useEffect, useMemo, useState } from "react";
import "./App.css";
import "./Status.css";
import { getStudents, createStudent, updateStudent, deleteStudent } from "./api";

const COURSES = [
  "Computer Science",
  "Information Technology",
  "Cybersecurity",
  "Electronics",
  "Mechanical Engineering",
  "Business Administration",
];

const EMPTY_FORM = { name: "", email: "", course: "" };

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Enter the student's name.";
  if (!form.email.trim()) {
    errors.email = "Enter an email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = "Enter a valid email, like name@example.com.";
  }
  if (!form.course) errors.course = "Choose a course.";
  return errors;
}

export default function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("");

  async function loadStudents() {
    setLoading(true);
    setApiError("");
    try {
      setStudents(await getStudents());
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter(
      (s) =>
        (!courseFilter || s.course === courseFilter) &&
        (!q || s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q))
    );
  }, [students, query, courseFilter]);

  const courseCount = new Set(students.map((s) => s.course)).size;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setErrors({});
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      course: form.course,
    };

    setSaving(true);
    setApiError("");
    try {
      if (editingId) {
        const updated = await updateStudent(editingId, payload);
        setStudents((list) => list.map((s) => (s._id === editingId ? updated : s)));
      } else {
        const created = await createStudent(payload);
        setStudents((list) => [created, ...list]);
      }
      resetForm();
    } catch (err) {
      if (err.status === 409) {
        setErrors({ email: err.message });
      } else {
        setApiError(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(student) {
    setEditingId(student._id);
    setForm({ name: student.name, email: student.email, course: student.course });
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(student) {
    if (!window.confirm(`Delete ${student.name}?`)) return;
    setApiError("");
    try {
      await deleteStudent(student._id);
      setStudents((list) => list.filter((s) => s._id !== student._id));
      if (editingId === student._id) resetForm();
    } catch (err) {
      setApiError(err.message);
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <h1>Student Management System</h1>
          <p>Add, find, and update student records.</p>
        </div>
      </header>

      {apiError && (
        <div className="banner" role="alert">
          <span>{apiError}</span>
          <button onClick={loadStudents}>Retry</button>
        </div>
      )}

      <section className="stats" aria-label="Summary">
        <div className="stat">
          <strong>{students.length}</strong>
          <span>Students enrolled</span>
        </div>
        <div className="stat">
          <strong>{courseCount}</strong>
          <span>Courses in use</span>
        </div>
        <div className="stat">
          <strong>{visible.length}</strong>
          <span>Showing now</span>
        </div>
      </section>

      <div className="layout">
        <section className="panel" aria-labelledby="form-title">
          <h2 id="form-title">{editingId ? "Edit student" : "Add student"}</h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className={`field ${errors.name ? "invalid" : ""}`}>
              <label htmlFor="name">Name</label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Full name"
                autoComplete="off"
              />
              {errors.name && <span className="error">{errors.name}</span>}
            </div>

            <div className={`field ${errors.email ? "invalid" : ""}`}>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="name@example.com"
                autoComplete="off"
              />
              {errors.email && <span className="error">{errors.email}</span>}
            </div>

            <div className={`field ${errors.course ? "invalid" : ""}`}>
              <label htmlFor="course">Course</label>
              <select id="course" name="course" value={form.course} onChange={handleChange}>
                <option value="">Select a course</option>
                {COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.course && <span className="error">{errors.course}</span>}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Save changes" : "Add student"}
              </button>
              {editingId && (
                <button type="button" className="btn btn-ghost" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="panel" aria-labelledby="list-title">
          <h2 id="list-title">Students</h2>

          <div className="toolbar">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or email"
              aria-label="Search students"
            />
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="Filter by course"
            >
              <option value="">All courses</option>
              {COURSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Course</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {visible.map((s) => (
                  <tr key={s._id}>
                    <td className="student-name">{s.name}</td>
                    <td className="student-email">{s.email}</td>
                    <td>
                      <span className="badge">{s.course}</span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="link-btn" onClick={() => handleEdit(s)}>
                          Edit
                        </button>
                        <button className="link-btn danger" onClick={() => handleDelete(s)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading ? (
              <p className="empty">Loading students...</p>
            ) : (
              visible.length === 0 && (
                <p className="empty">
                  {students.length === 0
                    ? "No students yet. Add the first one using the form."
                    : "No students match your search. Try a different name or course."}
                </p>
              )
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
