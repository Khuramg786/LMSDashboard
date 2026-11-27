
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  UserRound,
  GraduationCap,
  MapPin,
  Briefcase,
  Banknote,
  FileText,
  ImagePlus,
  Save,
  ArrowLeft,
  Sparkles,
  X,
  CheckCircle2,
} from "lucide-react";
import API from "../../../services/api";

const initialForm = {
  name: "",
  age: "",
  education: "",
  university: "",
  experience: "",
  experienceValue: "",
  location: "",
  salary: "",
  designation: "",
  category: "IT & Software",
  skills: "",
  about: "",
  status: "Active",
};

const field =
  "w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100";

const categories = [
  "IT & Software",
  "Marketing",
  "Human Resources",
  "Sales",
  "Design",
  "Finance",
  "Other",
];

export default function AddEmployee() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const editingEmployee = state?.employee || null;

  const [form, setForm] = useState(initialForm);
  const [profileImage, setProfileImage] = useState(null);
  const [cv, setCv] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editingEmployee) return;

    setForm({
      name: editingEmployee.name || "",
      age: editingEmployee.age || "",
      education: editingEmployee.education || "",
      university: editingEmployee.university || "",
      experience: editingEmployee.experience || "",
      experienceValue: editingEmployee.experienceValue || "",
      location: editingEmployee.location || "",
      salary: editingEmployee.salary || "",
      designation: editingEmployee.designation || "",
      category: editingEmployee.category || "IT & Software",
      skills: Array.isArray(editingEmployee.skills)
        ? editingEmployee.skills.join(", ")
        : editingEmployee.skills || "",
      about: editingEmployee.about || "",
      status: editingEmployee.status || "Active",
    });

    setPreview(
      editingEmployee.profileImage?.url ||
        editingEmployee.profileImage ||
        ""
    );
  }, [editingEmployee]);

  const change = (e) => {
    setForm((old) => ({
      ...old,
      [e.target.name]: e.target.value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !form.name.trim() ||
      !form.designation.trim() ||
      !form.education.trim() ||
      !form.location.trim()
    ) {
      setError(
        "Name, designation, education aur location zaroori hain."
      );
      return;
    }

    if (
      profileImage &&
      !profileImage.type.startsWith("image/")
    ) {
      setError("Profile image ki valid image file select karein.");
      return;
    }

    if (cv && cv.size > 5 * 1024 * 1024) {
      setError("CV ka maximum size 5MB hai.");
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (profileImage) data.append("profileImage", profileImage);
      if (cv) data.append("cv", cv);

      if (editingEmployee?._id) {
        await API.put(`/employees/admin/${editingEmployee._id}`, data);
      } else {
        await API.post("/employees/admin", data);
      }

      navigate("/employees/getemployees");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Employee save nahi ho saka."
      );
    } finally {
      setLoading(false);
    }
  };

  const Label = ({ children, required = false }) => (
    <label className="mb-2 block text-sm font-extrabold text-slate-950">
      {children}
      {required && (
        <span className="ml-1 font-black text-red-700">*</span>
      )}
    </label>
  );

  const SectionHeader = ({ icon: Icon, title, description }) => (
    <div className="mb-6 flex items-start gap-4 border-b-2 border-slate-200 pb-5">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-950">
        <Icon size={24} />
      </div>

      <div>
        <h3 className="text-xl font-black text-slate-950">
          {title}
        </h3>
        <p className="mt-1 text-sm font-medium leading-6 text-slate-700">
          {description}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 px-3 py-5 text-slate-950 md:px-6 md:py-8">
      <div className="mx-auto max-w-6xl">

        {/* PAGE HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border-2 border-blue-200 bg-blue-100 px-4 py-2 text-sm font-extrabold text-blue-950">
              <Sparkles size={16} />
              Life Changers Club
            </div>

            <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
              {editingEmployee
                ? "Edit Employee Profile"
                : "Add New Employee"}
            </h1>

            <p className="mt-2 text-sm font-semibold text-slate-700 md:text-base">
              Add complete professional information of your candidate.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/employees/getemployees")}
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-5 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-slate-200"
          >
            <ArrowLeft size={18} />
            Back to Employees
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={submit}
          className="overflow-hidden rounded-3xl border-2 border-slate-200 bg-white shadow-lg"
        >

          {/* FORM TOP BANNER */}
          <div className="bg-blue-950 px-5 py-6 text-white md:px-8">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-blue-950">
                <UserRound size={30} />
              </div>

              <div>
                <h2 className="text-xl font-black text-white md:text-2xl">
                  Candidate Information Form
                </h2>
                <p className="mt-1 text-sm font-semibold text-blue-100">
                  Complete all relevant details below.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-8 p-5 md:p-8">

            {/* PERSONAL INFORMATION */}
            <section className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-5 md:p-7">
              <SectionHeader
                icon={UserRound}
                title="Personal Information"
                description="Candidate ki personal aur basic professional information."
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <div>
                  <Label required>Candidate Name</Label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={change}
                    placeholder="Enter full candidate name"
                    className={field}
                  />
                </div>

                <div>
                  <Label>Age</Label>
                  <input
                    name="age"
                    value={form.age}
                    onChange={change}
                    placeholder="Enter age"
                    type="number"
                    min="0"
                    className={field}
                  />
                </div>

                <div>
                  <Label required>City / Location</Label>
                  <input
                    name="location"
                    value={form.location}
                    onChange={change}
                    placeholder="e.g. Lahore, Pakistan"
                    className={field}
                  />
                </div>

                <div>
                  <Label required>Education</Label>
                  <input
                    name="education"
                    value={form.education}
                    onChange={change}
                    placeholder="e.g. BS Computer Science"
                    className={field}
                  />
                </div>

                <div>
                  <Label>University / Institute</Label>
                  <input
                    name="university"
                    value={form.university}
                    onChange={change}
                    placeholder="Enter university or institute name"
                    className={field}
                  />
                </div>

                <div>
                  <Label required>Professional Designation</Label>
                  <input
                    name="designation"
                    value={form.designation}
                    onChange={change}
                    placeholder="e.g. Frontend Developer"
                    className={field}
                  />
                </div>

              </div>
            </section>

            {/* CAREER INFORMATION */}
            <section className="rounded-2xl border-2 border-slate-200 bg-white p-5 md:p-7">
              <SectionHeader
                icon={Briefcase}
                title="Career & Professional Details"
                description="Experience, salary, professional category and candidate status."
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <div>
                  <Label>Experience</Label>
                  <input
                    name="experience"
                    value={form.experience}
                    onChange={change}
                    placeholder="e.g. 3 Years"
                    className={field}
                  />
                </div>

                <div>
                  <Label>Experience in Years (Number)</Label>
                  <input
                    name="experienceValue"
                    value={form.experienceValue}
                    onChange={change}
                    placeholder="e.g. 3"
                    type="number"
                    min="0"
                    className={field}
                  />
                </div>

                <div>
                  <Label>Expected Salary</Label>
                  <div className="relative">
                    <Banknote
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-700"
                    />
                    <input
                      name="salary"
                      value={form.salary}
                      onChange={change}
                      placeholder="e.g. 100,000 PKR"
                      className={`${field} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <Label>Professional Category</Label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={change}
                    className={field}
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label>Candidate Status</Label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={change}
                    className={`${field} ${
                      form.status === "Active"
                        ? "border-green-300 bg-green-50 text-green-950"
                        : "border-red-300 bg-red-50 text-red-950"
                    }`}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>

                  <p className="mt-2 text-xs font-bold text-slate-700">
                    {form.status === "Active"
                      ? "Candidate profile is active."
                      : "Candidate profile is inactive."}
                  </p>
                </div>

              </div>
            </section>

            {/* SKILLS & ABOUT */}
            <section className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-5 md:p-7">
              <SectionHeader
                icon={Sparkles}
                title="Skills & Profile Description"
                description="Add professional skills and candidate introduction."
              />

              <div className="space-y-5">

                <div>
                  <Label>Professional Skills</Label>
                  <textarea
                    name="skills"
                    value={form.skills}
                    onChange={change}
                    rows={4}
                    className={field}
                    placeholder="React, JavaScript, Node.js, MongoDB..."
                  />

                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    Enter skills separated by commas.
                  </p>
                </div>

                <div>
                  <Label>About Candidate</Label>
                  <textarea
                    name="about"
                    value={form.about}
                    onChange={change}
                    rows={6}
                    className={field}
                    placeholder="Write candidate's professional introduction, experience, achievements and background..."
                  />

                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    Write a clear and professional candidate description.
                  </p>
                </div>

              </div>
            </section>

            {/* UPLOAD SECTION */}
            <section className="rounded-2xl border-2 border-slate-200 bg-white p-5 md:p-7">
              <SectionHeader
                icon={FileText}
                title="Documents & Profile Image"
                description="Upload candidate profile photo and CV."
              />

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                {/* PROFILE IMAGE */}
                <div className="rounded-2xl border-2 border-slate-300 bg-slate-50 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-950">
                      <ImagePlus size={22} />
                    </div>

                    <div>
                      <h4 className="font-black text-slate-950">
                        Profile Image
                      </h4>
                      <p className="text-xs font-bold text-slate-700">
                        Candidate photo
                      </p>
                    </div>
                  </div>

                  <Label>Choose Profile Image</Label>

                  <input
                    type="file"
                    accept="image/*"
                    className={field}
                    onChange={(e) => {
                      const file = e.target.files?.[0];

                      setProfileImage(file || null);

                      if (file) {
                        setPreview(URL.createObjectURL(file));
                      }
                    }}
                  />

                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    Upload JPG, PNG or another valid image.
                  </p>

                  {preview && (
                    <div className="mt-5 rounded-2xl border-2 border-slate-300 bg-white p-4">
                      <p className="mb-3 text-sm font-extrabold text-slate-950">
                        Image Preview
                      </p>

                      <img
                        src={preview}
                        alt="Profile preview"
                        className="h-48 w-48 rounded-2xl border-2 border-slate-200 object-cover"
                      />

                      <p className="mt-3 flex items-center gap-2 text-sm font-bold text-green-800">
                        <CheckCircle2 size={18} />
                        Profile image selected
                      </p>
                    </div>
                  )}
                </div>

                {/* CV */}
                <div className="rounded-2xl border-2 border-slate-300 bg-slate-50 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-950">
                      <FileText size={22} />
                    </div>

                    <div>
                      <h4 className="font-black text-slate-950">
                        Candidate CV
                      </h4>
                      <p className="text-xs font-bold text-slate-700">
                        Resume / Curriculum Vitae
                      </p>
                    </div>
                  </div>

                  <Label>Choose CV File</Label>

                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className={field}
                    onChange={(e) =>
                      setCv(e.target.files?.[0] || null)
                    }
                  />

                  <div className="mt-3 rounded-xl border-2 border-blue-200 bg-blue-100 p-3">
                    <p className="text-sm font-extrabold text-blue-950">
                      Maximum file size: 5MB
                    </p>

                    <p className="mt-1 text-sm font-semibold text-blue-900">
                      Supported files: PDF, JPG and PNG.
                    </p>
                  </div>

                  {cv && (
                    <div className="mt-4 rounded-xl border-2 border-green-300 bg-green-100 p-4">
                      <p className="flex items-center gap-2 text-sm font-extrabold text-green-950">
                        <CheckCircle2 size={18} />
                        New CV Selected
                      </p>

                      <p className="mt-2 break-all text-sm font-bold text-green-900">
                        {cv.name}
                      </p>

                      <p className="mt-1 text-xs font-semibold text-green-800">
                        {(cv.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  )}

                  {editingEmployee?.cv && (
                    <div className="mt-4 rounded-xl border-2 border-slate-300 bg-white p-4">
                      <p className="mb-2 font-extrabold text-slate-950">
                        Existing CV
                      </p>

                      <a
                        href={
                          editingEmployee.cv?.url ||
                          editingEmployee.cv
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-extrabold text-white hover:bg-blue-950"
                      >
                        <FileText size={18} />
                        View Existing CV
                      </a>
                    </div>
                  )}
                </div>

              </div>
            </section>

            {/* ERROR */}
            {error && (
              <div className="rounded-2xl border-2 border-red-300 bg-red-100 p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-200 text-red-950">
                    <X size={22} />
                  </div>

                  <div>
                    <h4 className="font-black text-red-950">
                      Validation / Save Error
                    </h4>

                    <p className="mt-2 text-sm font-bold leading-6 text-red-900">
                      {error}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="flex flex-col gap-3 border-t-2 border-slate-200 pt-6 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={() => navigate("/employees/getemployees")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-slate-200 px-7 py-3.5 text-sm font-extrabold text-slate-950 transition hover:bg-slate-300"
              >
                <X size={18} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-800 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-blue-950 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={18} />

                {loading
                  ? "Saving Employee..."
                  : editingEmployee
                    ? "Update Employee"
                    : "Save Employee"}
              </button>

            </div>

          </div>
        </form>
      </div>
    </div>
  );
}
