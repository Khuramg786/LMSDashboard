
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../../../services/api";

const todayPakistan = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const initialForm = {
  title: "",
  company: "",
  location: "",
  category: "IT & Software",
  type: "Full Time",
  salary: "",
  experience: "",
  description: "",
  requirements: "",
  applicationDeadline: "",
  status: "Active",
};

const categories = [
  "IT & Software",
  "Marketing",
  "Human Resources",
  "Sales",
  "Design",
  "Finance",
  "Customer Support",
  "Education",
  "Other",
];

const jobTypes = [
  "Full Time",
  "Part Time",
  "Remote",
  "Internship",
  "Contract",
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-sm text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 hover:border-blue-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

function Icon({ name, size = 20 }) {
  const paths = {
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
      </>
    ),
    building: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M9 21v-4h6v4M8 7h1m6 0h1M8 11h1m6 0h1" />
      </>
    ),
    map: (
      <>
        <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
        <path d="M9 3v15m6-12v15" />
      </>
    ),
    money: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M16 8.5c-.7-.7-1.8-1-3-1-1.7 0-3 .8-3 2s1.3 2 3 2 3 .8 3 2-1.3 2-3 2c-1.2 0-2.3-.3-3-1M12 5v14" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8m-8 4h8" />
      </>
    ),
    image: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    upload: (
      <>
        <path d="M12 16V4m-5 5 5-5 5 5" />
        <path d="M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6" />
      </>
    ),
    arrow: <path d="m9 18 6-6-6-6" />,
    sparkle: (
      <>
        <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
        <path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      {paths[name]}
    </svg>
  );
}

function FormLabel({ children, required }) {
  return (
    <label className="mb-2.5 block text-[13px] font-bold tracking-wide text-slate-700">
      {children}
      {required && <span className="ml-1 text-rose-500">*</span>}
    </label>
  );
}

function SectionHeading({ icon, title, description, number }) {
  return (
    <div className="mb-6 flex items-center gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
        <Icon name={icon} size={23} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-extrabold text-slate-800">
            {title}
          </h3>

          {number && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
              {number}
            </span>
          )}
        </div>

        <p className="mt-1 text-xs text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function AddJob() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const editingJob = state?.job || null;
  const fileRef = useRef(null);

  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [dragging, setDragging] = useState(false);

  // ===================================================
  // LOAD EXISTING JOB FOR EDITING
  // ===================================================

  useEffect(() => {
    if (!editingJob) return;

    setForm({
      title: editingJob.title || "",
      company: editingJob.company || "",
      location: editingJob.location || "",
      category: editingJob.category || "IT & Software",
      type: editingJob.type || "Full Time",
      salary: editingJob.salary || "",
      experience: editingJob.experience || "",
      description: editingJob.description || "",

      requirements: Array.isArray(editingJob.requirements)
        ? editingJob.requirements.join(", ")
        : editingJob.requirements || "",

      applicationDeadline: editingJob.applicationDeadline
        ? new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Karachi",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          }).format(new Date(editingJob.applicationDeadline))
        : "",

      status: editingJob.status || "Active",
    });

    const existingImage =
      typeof editingJob.image === "string"
        ? editingJob.image
        : editingJob.image?.url || "";

    setPreview(existingImage);
  }, [editingJob]);

  // ===================================================
  // INPUT CHANGE
  // ===================================================

  const change = (e) => {
    const { name, value } = e.target;

    setForm((old) => ({
      ...old,
      [name]: value,
    }));
  };

  // ===================================================
  // IMAGE SELECTION
  // ===================================================

  const selectImage = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImage(null);
    setPreview("");

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  // ===================================================
  // CLEANUP IMAGE PREVIEW
  // ===================================================

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // ===================================================
  // SUBMIT JOB
  // ===================================================

  const submit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (loading) return;

    if (
      !form.title.trim() ||
      !form.company.trim() ||
      !form.location.trim() ||
      !form.description.trim() ||
      !form.applicationDeadline
    ) {
      setError(
        "Job title, company, location, description and application deadline are required."
      );
      return;
    }

    const deadline = new Date(
      `${form.applicationDeadline}T23:59:59.999+05:00`
    );

    if (
      Number.isNaN(deadline.getTime()) ||
      deadline <= new Date()
    ) {
      setError(
        "Please select a valid future application deadline."
      );
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (image) {
        data.append("image", image);
      }

      let response;

      if (editingJob?._id) {
        response = await API.put(
          `/jobs/admin/${editingJob._id}`,
          data
        );

        setSuccess(
          "Job successfully updated! Application deadline has been saved."
        );
      } else {
        response = await API.post("/jobs/admin", data);

        setSuccess(
          "New job successfully published!"
        );
      }

      if (response.data?.success === false) {
        throw new Error(
          response.data.message || "Unable to save job."
        );
      }

      setTimeout(() => {
        navigate("/jobs/getjobs", {
          replace: true,
        });
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Job save nahi ho saki. Backend connection check karein."
      );
    } finally {
      setLoading(false);
    }
  };

  // ===================================================
  // DEADLINE DISPLAY
  // ===================================================

  const formattedDeadline = form.applicationDeadline
    ? new Date(
        `${form.applicationDeadline}T12:00:00+05:00`
      ).toLocaleDateString("en-PK", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Karachi",
      })
    : "Not selected";

  return (
    <div className="job-page min-h-screen bg-[#f5f7fc] p-3 sm:p-5 lg:p-7">
      <style>{`
        @keyframes jobFadeUp {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes jobFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        @keyframes jobShine {
          from { background-position: 0% 50%; }
          to { background-position: 200% 50%; }
        }

        .job-animate {
          animation: jobFadeUp .65s ease both;
        }

        .job-delay-1 { animation-delay: .08s; }
        .job-delay-2 { animation-delay: .16s; }
        .job-delay-3 { animation-delay: .24s; }

        .job-float {
          animation: jobFloat 5s ease-in-out infinite;
        }

        .job-gradient {
          background-size: 200% 200%;
          animation: jobShine 8s linear infinite;
        }

        .job-card {
          transition:
            transform .3s ease,
            box-shadow .3s ease,
            border-color .3s ease;
        }

        .job-card:hover {
          border-color: #dbeafe;
          box-shadow: 0 18px 45px -28px rgba(37, 99, 235, .25);
        }

        .job-page input:focus,
        .job-page textarea:focus,
        .job-page select:focus {
          transform: translateY(-1px);
        }

        .job-upload:hover .job-upload-icon {
          transform: translateY(-4px);
        }

        .job-upload-icon {
          transition: transform .3s ease;
        }
      `}</style>

      {/* HEADER */}

      <div className="job-animate relative mb-7 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#102c64] via-[#174b9c] to-[#2679d9] p-6 text-white shadow-xl shadow-blue-900/10 sm:p-8 lg:p-10">
        <div
          className="job-gradient pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(110deg, transparent 20%, rgba(255,255,255,.25) 45%, transparent 70%)",
          }}
        />

        <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full border-[35px] border-white/10" />

        <div className="pointer-events-none absolute -bottom-32 right-32 h-64 w-64 rounded-full bg-blue-300/10 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[2px] text-blue-100 backdrop-blur">
              <Icon name="sparkle" size={15} />
              Life Changers Club
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-[42px]">
              {editingJob ? "Edit Job Posting" : "Create a New Job"}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              {editingJob
                ? "Update job information, extend your application deadline and manage your recruitment listing."
                : "Find the right talent. Create an attractive opportunity and connect with qualified candidates."}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold backdrop-blur">
                <Icon name="check" size={15} />
                Professional job listing
              </span>

              <span className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold backdrop-blur">
                <Icon name="briefcase" size={15} />
                Recruitment portal
              </span>
            </div>
          </div>

          <div className="job-float hidden h-36 w-36 shrink-0 items-center justify-center rounded-[32px] border border-white/20 bg-white/10 shadow-2xl backdrop-blur-md lg:flex">
            <div className="flex h-24 w-24 items-center justify-center rounded-[26px] bg-white text-blue-700 shadow-xl">
              <Icon name="briefcase" size={48} />
            </div>
          </div>
        </div>
      </div>

      {/* PROGRESS */}

      <div className="job-animate job-delay-1 mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          ["01", "Job Details", "Position and company information"],
          ["02", "Description", "Responsibilities and requirements"],
          ["03", "Publish", "Review and publish your listing"],
        ].map(([number, title, subtitle], index) => (
          <div
            key={number}
            className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                index === 0
                  ? "bg-blue-600 text-white"
                  : "bg-blue-50 text-blue-600"
              }`}
            >
              {number}
            </div>

            <div>
              <p className="text-sm font-extrabold text-slate-800">
                {title}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={submit}>
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
          {/* MAIN FORM */}

          <div className="space-y-6">
            {/* JOB INFORMATION */}

            <section className="job-card job-animate job-delay-1 rounded-[24px] border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeading
                icon="briefcase"
                title="Job Information"
                description="Enter the basic information about this opportunity."
                number="SECTION 01"
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <FormLabel required>Job Title</FormLabel>

                  <input
                    required
                    name="title"
                    value={form.title}
                    onChange={change}
                    placeholder="e.g. Senior Frontend Developer"
                    className={inputClass}
                  />
                </div>

                <div>
                  <FormLabel required>Company Name</FormLabel>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Icon name="building" size={18} />
                    </span>

                    <input
                      required
                      name="company"
                      value={form.company}
                      onChange={change}
                      placeholder="Enter company name"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <FormLabel required>Job Location</FormLabel>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Icon name="map" size={18} />
                    </span>

                    <input
                      required
                      name="location"
                      value={form.location}
                      onChange={change}
                      placeholder="e.g. Lahore, Pakistan"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <FormLabel>Job Category</FormLabel>

                  <select
                    name="category"
                    value={form.category}
                    onChange={change}
                    className={inputClass}
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <FormLabel>Employment Type</FormLabel>

                  <select
                    name="type"
                    value={form.type}
                    onChange={change}
                    className={inputClass}
                  >
                    {jobTypes.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <FormLabel>Salary Range</FormLabel>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Icon name="money" size={18} />
                    </span>

                    <input
                      name="salary"
                      value={form.salary}
                      onChange={change}
                      placeholder="e.g. 80,000 - 120,000 PKR"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <FormLabel>Required Experience</FormLabel>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Icon name="clock" size={18} />
                    </span>

                    <input
                      name="experience"
                      value={form.experience}
                      onChange={change}
                      placeholder="e.g. 2-3 Years"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                {/* APPLICATION DEADLINE */}

                <div className="md:col-span-2">
                  <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/80 to-white p-5">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200">
                        <Icon name="calendar" size={22} />
                      </div>

                      <div>
                        <h4 className="text-sm font-extrabold text-slate-800">
                          Application Deadline
                        </h4>
                        <p className="mt-1 text-xs text-slate-500">
                          Set the final date for receiving applications.
                        </p>
                      </div>
                    </div>

                    <FormLabel required>
                      Last Date to Apply
                    </FormLabel>

                    <input
                      type="date"
                      required
                      name="applicationDeadline"
                      value={form.applicationDeadline}
                      min={todayPakistan()}
                      onChange={change}
                      className={inputClass}
                    />

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-blue-700">
                        <Icon name="clock" size={16} />
                        <span>
                          Applications close at 11:59 PM Pakistan time.
                        </span>
                      </div>

                      {form.applicationDeadline && (
                        <span className="rounded-lg bg-blue-100 px-3 py-1.5 text-xs font-bold text-blue-800">
                          {formattedDeadline}
                        </span>
                      )}
                    </div>

                    {editingJob && (
                      <p className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
                        You can extend the application deadline here.
                        Saving a new future date will reopen applications
                        if the job status is Active.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* DESCRIPTION */}

            <section className="job-card job-animate job-delay-2 rounded-[24px] border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeading
                icon="file"
                title="Job Description"
                description="Explain the role, responsibilities and candidate expectations."
                number="SECTION 02"
              />

              <div className="space-y-5">
                <div>
                  <FormLabel required>
                    About This Position
                  </FormLabel>

                  <textarea
                    required
                    name="description"
                    value={form.description}
                    onChange={change}
                    rows={7}
                    placeholder="Write a clear and engaging description of this job. Include responsibilities, daily tasks and what makes this opportunity valuable..."
                    className={`${inputClass} resize-y leading-7`}
                  />

                  <div className="mt-2 flex justify-between text-[11px] text-slate-400">
                    <span>
                      Make your job description clear and informative.
                    </span>

                    <span>
                      {form.description.length} characters
                    </span>
                  </div>
                </div>

                <div>
                  <FormLabel>Skills & Requirements</FormLabel>

                  <textarea
                    name="requirements"
                    value={form.requirements}
                    onChange={change}
                    rows={4}
                    placeholder="React, JavaScript, Communication Skills, 2 Years Experience..."
                    className={`${inputClass} resize-y leading-7`}
                  />

                  <p className="mt-2 text-[11px] text-slate-400">
                    Separate multiple requirements with commas.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT SIDEBAR */}

          <aside className="job-animate job-delay-3 space-y-6">
            {/* IMAGE UPLOAD */}

            <section className="job-card rounded-[24px] border border-slate-100 bg-white p-5 shadow-sm">
              <SectionHeading
                icon="image"
                title="Job Cover Image"
                description="Upload your job post artwork."
              />

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => selectImage(e.target.files?.[0])}
              />

              {preview ? (
                <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  <img
                    src={preview}
                    alt="Job cover preview"
                    className="h-48 w-full object-cover"
                  />

                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-slate-950/80 to-transparent p-3 pt-10">
                    <span className="text-xs font-semibold text-white">
                      Image Preview
                    </span>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="rounded-lg bg-white/20 px-3 py-2 text-xs font-bold text-white backdrop-blur hover:bg-white/30"
                      >
                        Change
                      </button>

                      <button
                        type="button"
                        onClick={removeImage}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500 text-white transition hover:bg-rose-600"
                        aria-label="Remove image"
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    selectImage(e.dataTransfer.files?.[0]);
                  }}
                  className={`job-upload flex min-h-[210px] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition-all duration-300 ${
                    dragging
                      ? "border-blue-500 bg-blue-50"
                      : "border-blue-200 bg-blue-50/40 hover:border-blue-500 hover:bg-blue-50"
                  }`}
                >
                  <div className="job-upload-icon mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-md shadow-blue-100">
                    <Icon name="upload" size={28} />
                  </div>

                  <p className="text-sm font-extrabold text-slate-700">
                    Upload Job Image
                  </p>

                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    Drag & drop your image here or click to browse.
                  </p>

                  <span className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-200">
                    Choose Image
                  </span>
                </button>
              )}

              <p className="mt-3 text-center text-[11px] text-slate-400">
                JPG, PNG or WEBP · Maximum 5MB
              </p>
            </section>

            {/* PUBLISHING SETTINGS */}

            <section className="job-card rounded-[24px] border border-slate-100 bg-white p-5 shadow-sm">
              <SectionHeading
                icon="check"
                title="Publishing Settings"
                description="Control the visibility of your job."
              />

              <FormLabel>Job Status</FormLabel>

              <select
                name="status"
                value={form.status}
                onChange={change}
                className={inputClass}
              >
                <option value="Active">Active — Published</option>
                <option value="Inactive">Inactive — Hidden</option>
                <option value="Closed">Closed — Not Hiring</option>
              </select>

              <div className="mt-4 flex gap-3 rounded-xl bg-blue-50 p-3.5">
                <div className="mt-0.5 text-blue-600">
                  <Icon name="sparkle" size={18} />
                </div>

                <p className="text-xs leading-5 text-blue-800">
                  Active jobs appear on your public Jobs page only
                  while their application deadline is valid.
                </p>
              </div>
            </section>

            {/* LIVE SUMMARY */}

            <section className="overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-900 to-blue-950 p-5 text-white shadow-lg shadow-blue-950/10">
              <p className="text-xs font-bold uppercase tracking-[2px] text-blue-300">
                Listing Summary
              </p>

              <h3 className="mt-3 text-lg font-extrabold">
                {form.title || "Your Job Title"}
              </h3>

              <p className="mt-1 text-sm text-blue-200">
                {form.company || "Company Name"}
              </p>

              <div className="my-4 h-px bg-white/10" />

              <div className="space-y-3 text-xs text-blue-100">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-blue-300">Location</span>

                  <span className="text-right font-semibold">
                    {form.location || "Not specified"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-blue-300">Category</span>

                  <span className="text-right font-semibold">
                    {form.category}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-blue-300">Employment</span>

                  <span className="font-semibold">
                    {form.type}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-blue-300">Last Date</span>

                  <span className="text-right font-semibold">
                    {form.applicationDeadline || "Not selected"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-blue-300">Status</span>

                  <span className={`rounded-full px-2.5 py-1 font-bold ${
                    form.status === "Active"
                      ? "bg-emerald-400/15 text-emerald-300"
                      : "bg-amber-400/15 text-amber-300"
                  }`}>
                    {form.status}
                  </span>
                </div>
              </div>
            </section>
          </aside>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div
            role="alert"
            className="job-animate mt-6 flex items-start gap-3 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700"
          >
            <span className="font-black">!</span>
            <p>{error}</p>
          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {success && (
          <div
            role="status"
            className="job-animate mt-6 flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700"
          >
            <Icon name="check" size={19} />
            {success}
          </div>
        )}

        {/* BOTTOM ACTIONS */}

        <div className="job-animate mt-7 flex flex-col-reverse items-stretch justify-between gap-4 rounded-[24px] border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:px-7">
          <button
            type="button"
            onClick={() => navigate("/jobs/getjobs")}
            disabled={loading}
            className="rounded-xl border border-slate-200 px-6 py-3.5 text-sm font-bold text-slate-600 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="group flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-700 to-blue-600 px-8 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Saving Job...
              </>
            ) : (
              <>
                <Icon name="check" size={18} />

                {editingJob ? "Update Job" : "Publish Job"}

                <Icon name="arrow" size={17} />
              </>
            )}
          </button>
        </div>
      </form>

      <p className="mt-6 text-center text-[11px] text-slate-400">
        © Life Changers Club Pakistan · Recruitment Management
      </p>
    </div>
  );
}