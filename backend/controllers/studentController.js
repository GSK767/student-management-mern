import Student from "../models/Student.js";

// Only accept the fields we expect from the client
const pickFields = (body = {}) => ({
  name: body.name,
  email: body.email,
  course: body.course,
});

const notFound = () => {
  const err = new Error("Student not found");
  err.statusCode = 404;
  return err;
};

// GET /api/students
export async function getStudents(req, res) {
  const students = await Student.find().sort({ createdAt: -1 });
  res.json(students);
}

// GET /api/students/:id
export async function getStudent(req, res) {
  const student = await Student.findById(req.params.id);
  if (!student) throw notFound();
  res.json(student);
}

// POST /api/students
export async function createStudent(req, res) {
  const student = await Student.create(pickFields(req.body));
  res.status(201).json(student);
}

// PUT /api/students/:id
export async function updateStudent(req, res) {
  const student = await Student.findByIdAndUpdate(req.params.id, pickFields(req.body), {
    new: true,
    runValidators: true,
  });
  if (!student) throw notFound();
  res.json(student);
}

// DELETE /api/students/:id
export async function deleteStudent(req, res) {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) throw notFound();
  res.json({ message: "Student deleted", id: student._id });
}
