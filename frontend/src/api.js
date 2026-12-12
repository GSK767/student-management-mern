const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running on port 5000?");
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const getStudents = () => request("/students");

export const createStudent = (student) =>
  request("/students", { method: "POST", body: JSON.stringify(student) });

export const updateStudent = (id, student) =>
  request(`/students/${id}`, { method: "PUT", body: JSON.stringify(student) });

export const deleteStudent = (id) => request(`/students/${id}`, { method: "DELETE" });
