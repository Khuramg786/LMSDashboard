
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  FileText,
  X,
  Plus,
  Search,
  BriefcaseBusiness,
  Users,
  CalendarDays,
  Clock,
  MapPin,
  Building2,
  CheckCircle2,
  AlertCircle,
  Ban,
  ExternalLink,
  ChevronDown,
  Filter,
  TrendingUp,
  CalendarClock,
  Save,
} from "lucide-react";
import API from "../../../services/api";

const today = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

const getDeadline = (job) => {
  if (!job.applicationDeadline) return null;
  const date = new Date(job.applicationDeadline);
  return Number.isNaN(date.getTime()) ? null : date;
};

const isExpired = (job) => {
  const deadline = getDeadline(job);
  return deadline ? deadline < today() : false;
};

const formatDate = (date) => {
  if (!date) return "Not set";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Invalid date";

  return parsed.toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getDaysRemaining = (job) => {
  const deadline = getDeadline(job);
  if (!deadline) return null;

  return Math.ceil(
    (deadline.getTime() - today().getTime()) / 86400000
  );
};

const getJobStatus = (job) => {
  if (isExpired(job)) return "Expired";
  return job.status || "Inactive";
};

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700 border-emerald-100",
  Inactive: "bg-slate-100 text-slate-600 border-slate-200",
  Closed: "bg-rose-50 text-rose-700 border-rose-100",
  Expired: "bg-amber-50 text-amber-700 border-amber-200",
  Pending: "bg-amber-50 text-amber-700 border-amber-100",
  Reviewed: "bg-blue-50 text-blue-700 border-blue-100",
  Shortlisted: "bg-violet-50 text-violet-700 border-violet-100",
  Accepted: "bg-emerald-50 text-emerald-700 border-emerald-100",
  Rejected: "bg-rose-50 text-rose-700 border-rose-100",
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold ${
      statusStyles[status] || statusStyles.Inactive
    }`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {status}
  </span>
);

const StatCard = ({ title, value, subtitle, icon: Icon, color }) => (
  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="mt-3 text-3xl font-black tracking-tight text-slate-900">
          {value}
        </h3>
        <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
      </div>
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
        <Icon size={23} />
      </div>
    </div>
  </div>
);

const Modal = ({ children, onClose, maxWidth = "max-w-xl" }) => (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm"
    onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
  >
    <div className={`max-h-[92vh] w-full ${maxWidth} overflow-y-auto rounded-3xl bg-white shadow-2xl`}>
      {children}
    </div>
  </div>
);

export default function GetJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [tab, setTab] = useState("jobs");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [deadlineJob, setDeadlineJob] = useState(null);
  const [newDeadline, setNewDeadline] = useState("");
  const [savingDeadline, setSavingDeadline] = useState(false);
  const [applicationFilter, setApplicationFilter] = useState("All");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [jobRes, appRes] = await Promise.all([
        API.get("/jobs/admin/all"),
        API.get("/jobs/admin/applications"),
      ]);

      const jobData = jobRes.data;
      const appData = appRes.data;

      setJobs(
        Array.isArray(jobData)
          ? jobData
          : jobData.jobs || jobData.data?.jobs || jobData.data || []
      );

      setApplications(
        Array.isArray(appData)
          ? appData
          : appData.applications ||
              appData.data?.applications ||
              appData.data ||
              []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Dashboard data load nahi ho saka. Backend connection check karein."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = useMemo(() => {
    const active = jobs.filter(
      (job) => getJobStatus(job) === "Active"
    ).length;

    const expired = jobs.filter(
      (job) => getJobStatus(job) === "Expired"
    ).length;

    const inactive = jobs.filter(
      (job) => getJobStatus(job) === "Inactive"
    ).length;

    const pending = applications.filter(
      (app) => (app.status || "Pending") === "Pending"
    ).length;

    return {
      total: jobs.length,
      active,
      expired,
      inactive,
      applications: applications.length,
      pending,
    };
  }, [jobs, applications]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const status = getJobStatus(job);

      const matchesFilter =
        filter === "All" || status === filter;

      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        [
          job.title,
          job.company,
          job.location,
          job.category,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      return matchesFilter && matchesSearch;
    });
  }, [jobs, filter, search]);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const status = app.status || "Pending";
      const matchesFilter =
        applicationFilter === "All" ||
        status === applicationFilter;

      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        [
          app.name,
          app.phone,
          app.jobTitle,
          app.jobSnapshot?.title,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      return matchesFilter && matchesSearch;
    });
  }, [applications, applicationFilter, search]);

  const deleteJob = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;

    try {
      await API.delete(`/jobs/admin/${id}`);
      setJobs((old) => old.filter((job) => job._id !== id));
      setSelected(null);
      setNotice("Job successfully deleted.");
    } catch (err) {
      alert(err.response?.data?.message || "Job delete nahi hui.");
    }
  };

  const updateApplication = async (id, status) => {
    try {
      await API.patch(`/jobs/admin/applications/${id}`, { status });

      setApplications((old) =>
        old.map((item) =>
          item._id === id ? { ...item, status } : item
        )
      );

      setSelectedApplication((old) =>
        old?._id === id ? { ...old, status } : old
      );

      setNotice("Application status successfully updated.");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Application status update nahi hua."
      );
    }
  };

  const deleteApplication = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) return;

    try {
      await API.delete(`/jobs/admin/applications/${id}`);

      setApplications((old) =>
        old.filter((item) => item._id !== id)
      );

      setSelectedApplication(null);
      setNotice("Application successfully deleted.");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Application delete nahi hui."
      );
    }
  };

  const openDeadlineModal = (job) => {
    setDeadlineJob(job);

    const deadline = getDeadline(job);

    if (deadline) {
      const localDate = new Date(
        deadline.getTime() - deadline.getTimezoneOffset() * 60000
      );
      setNewDeadline(localDate.toISOString().slice(0, 10));
    } else {
      setNewDeadline("");
    }
  };

  const extendDeadline = async (e) => {
    e.preventDefault();

    if (!deadlineJob || !newDeadline) return;

    if (new Date(`${newDeadline}T23:59:59`) <= new Date()) {
      alert("Please select a future application deadline.");
      return;
    }

    try {
      setSavingDeadline(true);

      // Backend updateJob controller must allow applicationDeadline.
      const formData = new FormData();
      formData.append("applicationDeadline", newDeadline);

      await API.put(
        `/jobs/admin/${deadlineJob._id}`,
        formData
      );

      setJobs((old) =>
        old.map((job) =>
          job._id === deadlineJob._id
            ? { ...job, applicationDeadline: newDeadline }
            : job
        )
      );

      setDeadlineJob(null);
      setNewDeadline("");
      setNotice("Application deadline successfully extended.");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Deadline update nahi ho saki."
      );
    } finally {
      setSavingDeadline(false);
    }
  };

  const renderDeadline = (job) => {
    const deadline = getDeadline(job);
    const days = getDaysRemaining(job);

    if (!deadline) {
      return (
        <div className="text-xs font-semibold text-rose-600">
          Deadline not set
        </div>
      );
    }

    if (isExpired(job)) {
      return (
        <div>
          <p className="text-xs font-bold text-rose-600">
            Expired
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {formatDate(deadline)}
          </p>
        </div>
      );
    }

    return (
      <div>
        <p className="text-xs font-bold text-slate-700">
          {formatDate(deadline)}
        </p>
        <p
          className={`mt-1 text-[11px] font-semibold ${
            days <= 3 ? "text-amber-600" : "text-emerald-600"
          }`}
        >
          {days === 0
            ? "Last application day"
            : `${days} day${days === 1 ? "" : "s"} remaining`}
        </p>
      </div>
    );
  };

  const tabs = [
    { id: "jobs", label: "Posted Jobs", count: jobs.length },
    {
      id: "applications",
      label: "Applications",
      count: applications.length,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fc] p-3 sm:p-5 lg:p-7">
      {/* Header */}
      <div className="relative mb-7 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#102c64] via-[#174b9c] to-[#2679d9] p-6 text-white shadow-xl shadow-blue-900/10 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />
        <div className="pointer-events-none absolute bottom-0 right-1/3 h-40 w-40 rounded-full bg-blue-300/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[2px] text-blue-100">
              <BriefcaseBusiness size={14} />
              Life Changers Club
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Recruitment Dashboard
            </h1>

            <p className="mt-2 text-sm text-blue-100">
              Manage job listings, application deadlines and candidates.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={loadData}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={() => navigate("/jobs/addjobs")}
              className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-blue-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              <Plus size={18} />
              Create New Job
            </button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {notice && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={19} />
            {notice}
          </div>
          <button onClick={() => setNotice("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Jobs"
          value={stats.total}
          subtitle="All job listings"
          icon={BriefcaseBusiness}
          color="bg-blue-50 text-blue-700"
        />

        <StatCard
          title="Active Jobs"
          value={stats.active}
          subtitle="Currently accepting applications"
          icon={TrendingUp}
          color="bg-emerald-50 text-emerald-700"
        />

        <StatCard
          title="Expired Jobs"
          value={stats.expired}
          subtitle="Application deadline passed"
          icon={CalendarClock}
          color="bg-amber-50 text-amber-700"
        />

        <StatCard
          title="Applications"
          value={stats.applications}
          subtitle={`${stats.pending} pending review`}
          icon={Users}
          color="bg-violet-50 text-violet-700"
        />
      </div>

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2 rounded-2xl border border-slate-100 bg-white p-1.5 shadow-sm">
          {tabs.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setTab(item.id);
                setSearch("");
              }}
              className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                tab === item.id
                  ? "bg-blue-700 text-white shadow-md shadow-blue-700/20"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {item.label}
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  tab === item.id
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {item.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:w-auto sm:min-w-[280px]">
          <Search size={18} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === "jobs"
                ? "Search jobs, company..."
                : "Search applicants..."
            }
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
          {search && (
            <button onClick={() => setSearch("")}>
              <X size={16} className="text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* Jobs */}
      {tab === "jobs" && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Filter size={17} className="text-slate-400" />
            {["All", "Active", "Inactive", "Expired", "Closed"].map(
              (item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    filter === item
                      ? "bg-blue-700 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                  }`}
                >
                  {item}
                  {item === "All" && ` (${jobs.length})`}
                </button>
              )
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Job Listings
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Manage your published recruitment opportunities.
                </p>
              </div>

              <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">
                {filteredJobs.length} Results
              </span>
            </div>

            {loading ? (
              <div className="p-14 text-center text-sm text-slate-500">
                <RefreshCw size={26} className="mx-auto mb-3 animate-spin text-blue-600" />
                Loading job listings...
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1150px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Job Details</th>
                      <th className="px-5 py-4">Company</th>
                      <th className="px-5 py-4">Location</th>
                      <th className="px-5 py-4">Employment</th>
                      <th className="px-5 py-4">Application Deadline</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredJobs.map((job) => {
                      const status = getJobStatus(job);

                      return (
                        <tr
                          key={job._id}
                          className="transition hover:bg-blue-50/30"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              {job.image ? (
                                <img
                                  src={
                                    typeof job.image === "string"
                                      ? job.image
                                      : job.image?.url
                                  }
                                  alt=""
                                  className="h-12 w-12 rounded-xl border border-slate-100 object-cover"
                                />
                              ) : (
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                  <BriefcaseBusiness size={21} />
                                </div>
                              )}

                              <div className="max-w-[230px]">
                                <p className="font-extrabold text-slate-800">
                                  {job.title}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                  {job.category || "Uncategorized"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4 font-semibold text-slate-700">
                            {job.company}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            <span className="flex items-center gap-1.5">
                              <MapPin size={14} className="text-slate-400" />
                              {job.location}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {job.type}
                          </td>

                          <td className="px-5 py-4">
                            {renderDeadline(job)}
                          </td>

                          <td className="px-5 py-4">
                            <StatusBadge status={status} />
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-1.5">
                              <button
                                title="View job"
                                onClick={() => setSelected(job)}
                                className="rounded-lg bg-blue-50 p-2.5 text-blue-700 transition hover:bg-blue-100"
                              >
                                <Eye size={16} />
                              </button>

                              <button
                                title="Edit job"
                                onClick={() =>
                                  navigate("/jobs/addjobs", {
                                    state: { job },
                                  })
                                }
                                className="rounded-lg bg-amber-50 p-2.5 text-amber-700 transition hover:bg-amber-100"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                title="Extend deadline"
                                onClick={() => openDeadlineModal(job)}
                                className="rounded-lg bg-violet-50 p-2.5 text-violet-700 transition hover:bg-violet-100"
                              >
                                <CalendarClock size={16} />
                              </button>

                              <button
                                title="Delete job"
                                onClick={() => deleteJob(job._id)}
                                className="rounded-lg bg-rose-50 p-2.5 text-rose-700 transition hover:bg-rose-100"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {!filteredJobs.length && (
                      <tr>
                        <td
                          colSpan="7"
                          className="px-5 py-16 text-center"
                        >
                          <BriefcaseBusiness
                            size={38}
                            className="mx-auto mb-3 text-slate-300"
                          />
                          <p className="font-bold text-slate-600">
                            No jobs found
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Try another filter or create a new job.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Applications */}
      {tab === "applications" && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Filter size={17} className="text-slate-400" />
            {[
              "All",
              "Pending",
              "Reviewed",
              "Shortlisted",
              "Accepted",
              "Rejected",
            ].map((item) => (
              <button
                key={item}
                onClick={() => setApplicationFilter(item)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  applicationFilter === item
                    ? "bg-blue-700 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <h2 className="text-lg font-extrabold text-slate-900">
                Candidate Applications
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Review applicants and manage recruitment progress.
              </p>
            </div>

            {loading ? (
              <div className="p-14 text-center text-sm text-slate-500">
                Loading applications...
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Applicant</th>
                      <th className="px-5 py-4">Applied Position</th>
                      <th className="px-5 py-4">Contact</th>
                      <th className="px-5 py-4">CV / Resume</th>
                      <th className="px-5 py-4">Applied Date</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredApplications.map((app) => (
                      <tr
                        key={app._id}
                        className="transition hover:bg-blue-50/30"
                      >
                        <td className="px-5 py-4">
                          <p className="font-bold text-slate-800">
                            {app.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Candidate
                          </p>
                        </td>

                        <td className="px-5 py-4 font-semibold text-slate-700">
                          {app.job?.title ||
                            app.jobSnapshot?.title ||
                            app.jobTitle ||
                            "—"}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {app.phone}
                        </td>

                        <td className="px-5 py-4">
                          {(app.cv?.url || app.cv) ? (
                            <a
                              href={app.cv?.url || app.cv}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
                            >
                              <FileText size={15} />
                              Open CV
                              <ExternalLink size={12} />
                            </a>
                          ) : (
                            <span className="text-xs text-slate-400">
                              No CV
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4 text-xs text-slate-500">
                          {formatDate(app.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={app.status || "Pending"} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              title="View application"
                              onClick={() => setSelectedApplication(app)}
                              className="rounded-lg bg-blue-50 p-2.5 text-blue-700 hover:bg-blue-100"
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              title="Delete application"
                              onClick={() => deleteApplication(app._id)}
                              className="rounded-lg bg-rose-50 p-2.5 text-rose-700 hover:bg-rose-100"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {!filteredApplications.length && (
                      <tr>
                        <td
                          colSpan="7"
                          className="px-5 py-16 text-center"
                        >
                          <Users
                            size={38}
                            className="mx-auto mb-3 text-slate-300"
                          />
                          <p className="font-bold text-slate-600">
                            No applications found
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Job Details Modal */}
      {selected && (
        <Modal onClose={() => setSelected(null)}>
          <div className="relative overflow-hidden bg-gradient-to-br from-[#102c64] to-[#2679d9] p-6 text-white">
            <button
              onClick={() => setSelected(null)}
              className="absolute right-5 top-5 rounded-xl bg-white/15 p-2 hover:bg-white/25"
            >
              <X size={19} />
            </button>

            <p className="text-xs font-bold uppercase tracking-widest text-blue-200">
              Job Details
            </p>
            <h2 className="mt-3 pr-8 text-2xl font-black">
              {selected.title}
            </h2>
            <p className="mt-2 text-sm text-blue-100">
              {selected.company} · {selected.location}
            </p>
          </div>

          <div className="space-y-5 p-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={getJobStatus(selected)} />
              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                {selected.type}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                {selected.category}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                ["Salary", selected.salary || "Not specified"],
                ["Experience", selected.experience || "Not specified"],
                ["Location", selected.location],
                ["Deadline", formatDate(selected.applicationDeadline)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                >
                  <p className="text-[11px] font-bold uppercase text-slate-400">
                    {label}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div>
              <h3 className="font-extrabold text-slate-900">
                Job Description
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">
                {selected.description}
              </p>
            </div>

            <div>
              <h3 className="font-extrabold text-slate-900">
                Requirements
              </h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                {Array.isArray(selected.requirements)
                  ? selected.requirements.join(", ")
                  : selected.requirements || "Not specified"}
              </p>
            </div>

            {selected.image && (
              <img
                src={
                  typeof selected.image === "string"
                    ? selected.image
                    : selected.image?.url
                }
                alt="Job cover"
                className="max-h-64 w-full rounded-xl object-cover"
              />
            )}

            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-5">
              <button
                onClick={() => {
                  const job = selected;
                  setSelected(null);
                  navigate("/jobs/addjobs", { state: { job } });
                }}
                className="flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white"
              >
                <Pencil size={16} />
                Edit Job
              </button>

              <button
                onClick={() => openDeadlineModal(selected)}
                className="flex items-center gap-2 rounded-xl bg-violet-50 px-5 py-3 text-sm font-bold text-violet-700"
              >
                <CalendarClock size={16} />
                Extend Deadline
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Extend Deadline Modal */}
      {deadlineJob && (
        <Modal onClose={() => setDeadlineJob(null)} maxWidth="max-w-md">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Extend Application Deadline
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Update the last date for candidate applications.
              </p>
            </div>
            <button
              onClick={() => setDeadlineJob(null)}
              className="rounded-xl bg-slate-100 p-2 text-slate-600"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={extendDeadline} className="space-y-5 p-6">
            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-bold uppercase text-blue-500">
                Selected Job
              </p>
              <p className="mt-1 font-extrabold text-blue-900">
                {deadlineJob.title}
              </p>
              <p className="mt-1 text-xs text-blue-700">
                Current deadline:{" "}
                {formatDate(deadlineJob.applicationDeadline)}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                New Application Deadline
              </label>
              <input
                type="date"
                required
                min={new Date().toLocaleDateString("en-CA")}
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeadlineJob(null)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={savingDeadline || !newDeadline}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
              >
                <Save size={16} />
                {savingDeadline ? "Saving..." : "Save Deadline"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Application Details Modal */}
      {selectedApplication && (
        <Modal
          onClose={() => setSelectedApplication(null)}
          maxWidth="max-w-lg"
        >
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Applicant Details
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Candidate application information.
              </p>
            </div>
            <button
              onClick={() => setSelectedApplication(null)}
              className="rounded-xl bg-slate-100 p-2"
            >
              <X size={19} />
            </button>
          </div>

          <div className="space-y-5 p-6">
            <div className="rounded-2xl bg-blue-50 p-4">
              <p className="text-xs font-bold uppercase text-blue-500">
                Candidate Name
              </p>
              <h3 className="mt-1 text-xl font-black text-blue-950">
                {selectedApplication.name}
              </h3>
              <p className="mt-1 text-sm text-blue-700">
                {selectedApplication.phone}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase text-slate-400">
                Applied Position
              </p>
              <p className="mt-1 font-bold text-slate-800">
                {selectedApplication.job?.title ||
                  selectedApplication.jobSnapshot?.title ||
                  selectedApplication.jobTitle ||
                  "—"}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase text-slate-400">
                Application Message
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">
                {selectedApplication.message || "No message provided."}
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase text-slate-400">
                Application Status
              </p>
              <select
                value={selectedApplication.status || "Pending"}
                onChange={(e) =>
                  updateApplication(
                    selectedApplication._id,
                    e.target.value
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-blue-500"
              >
                {[
                  "Pending",
                  "Reviewed",
                  "Shortlisted",
                  "Accepted",
                  "Rejected",
                ].map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              {(selectedApplication.cv?.url || selectedApplication.cv) && (
                <a
                  href={
                    selectedApplication.cv?.url ||
                    selectedApplication.cv
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white"
                >
                  <FileText size={17} />
                  View CV
                  <ExternalLink size={14} />
                </a>
              )}

              <button
                onClick={() =>
                  deleteApplication(selectedApplication._id)
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        </Modal>
      )}

      <p className="mt-7 text-center text-[11px] text-slate-400">
        © Life Changers Club Pakistan · Recruitment Management System
      </p>
    </div>
  );
}
