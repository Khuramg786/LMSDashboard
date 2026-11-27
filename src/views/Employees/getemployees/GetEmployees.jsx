
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye, Pencil, Trash2, RefreshCw, X, UserRound,
  MapPin, GraduationCap, Briefcase, Banknote,
  Users, ClipboardList, Search, FileText,
  Building2, Phone, MessageSquare, Clock,
  UserCheck, Sparkles
} from "lucide-react";
import API from "../../../services/api";

export default function GetEmployees() {
  const navigate = useNavigate();

  const [tab, setTab] = useState("employees");
  const [employees, setEmployees] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [employeeRes, requestRes] = await Promise.all([
        API.get("/employees/admin/all"),
        API.get("/employees/admin/requests"),
      ]);

      const employeeData = employeeRes.data;
      const requestData = requestRes.data;

      setEmployees(
        Array.isArray(employeeData)
          ? employeeData
          : employeeData.employees ||
            employeeData.data?.employees ||
            employeeData.data ||
            []
      );

      setRequests(
        Array.isArray(requestData)
          ? requestData
          : requestData.requests ||
            requestData.data?.requests ||
            requestData.data ||
            []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Employees ya employer requests load nahi ho sakin."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const deleteEmployee = async (id) => {
    if (!window.confirm("Kya aap ye employee delete karna chahte hain?"))
      return;

    try {
      await API.delete(`/employees/admin/${id}`);
      setEmployees((old) => old.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Employee delete nahi hua.");
    }
  };

  const updateRequest = async (id, status) => {
    try {
      await API.patch(`/employees/admin/requests/${id}`, { status });

      setRequests((old) =>
        old.map((item) =>
          item._id === id ? { ...item, status } : item
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Request status update nahi hua.");
    }
  };

  const deleteRequest = async (id) => {
    if (
      !window.confirm(
        "Kya aap ye employer request delete karna chahte hain?"
      )
    )
      return;

    try {
      await API.delete(`/employees/admin/requests/${id}`);
      setRequests((old) => old.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Request delete nahi hui.");
    }
  };

  const profileImage = (employee) =>
    employee.profileImage?.url || employee.profileImage || "";

  const cvUrl = (employee) =>
    employee.cv?.url || employee.cv || "";

  const requestCandidateName = (request) =>
    request.candidateName ||
    request.candidateSnapshot?.name ||
    request.employee?.name ||
    "Candidate";

  const statusStyle = (status) => {
    switch (status) {
      case "Active":
      case "Accepted":
      case "Completed":
        return "bg-green-100 text-green-900 border-green-300";

      case "Inactive":
      case "Rejected":
        return "bg-red-100 text-red-900 border-red-300";

      case "Reviewed":
      case "Contacted":
        return "bg-blue-100 text-blue-900 border-blue-300";

      default:
        return "bg-yellow-100 text-yellow-900 border-yellow-300";
    }
  };

  const filteredEmployees = employees.filter((employee) => {
    const value = search.toLowerCase();

    return (
      String(employee.name || "").toLowerCase().includes(value) ||
      String(employee.designation || "").toLowerCase().includes(value) ||
      String(employee.category || "").toLowerCase().includes(value) ||
      String(employee.location || "").toLowerCase().includes(value)
    );
  });

  const filteredRequests = requests.filter((request) => {
    const value = search.toLowerCase();

    return (
      String(requestCandidateName(request)).toLowerCase().includes(value) ||
      String(request.employerName || "").toLowerCase().includes(value) ||
      String(request.company || "").toLowerCase().includes(value) ||
      String(request.phone || "").toLowerCase().includes(value)
    );
  });

  const StatCard = ({ icon: Icon, title, value, color }) => (
    <div className="rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-slate-700">
            {title}
          </p>
          <h3 className="mt-2 text-3xl font-extrabold text-slate-950">
            {value}
          </h3>
        </div>

        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${color}`}>
          <Icon size={26} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 px-3 py-5 text-slate-900 md:px-6 md:py-8">
      <div className="mx-auto max-w-[1600px]">

        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-100 px-4 py-2 text-sm font-bold text-blue-900">
              <Sparkles size={16} />
              Life Changers Club
            </div>

            <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
              Employees Dashboard
            </h1>

            <p className="mt-2 text-base font-medium text-slate-700">
              Manage candidate profiles and employer requests.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-5 py-3 font-bold text-slate-900 transition hover:bg-slate-200 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => navigate("/employees/addemployees")}
              className="flex items-center gap-2 rounded-xl bg-blue-800 px-5 py-3 font-bold text-white shadow-md transition hover:bg-blue-950"
            >
              <UserRound size={18} />
              Add Employee
            </button>
          </div>
        </div>

        {/* STATISTICS */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Users}
            title="Total Employees"
            value={employees.length}
            color="bg-blue-100 text-blue-900"
          />

          <StatCard
            icon={ClipboardList}
            title="Employer Requests"
            value={requests.length}
            color="bg-purple-100 text-purple-900"
          />

          <StatCard
            icon={Clock}
            title="Pending Requests"
            value={requests.filter((r) => (r.status || "Pending") === "Pending").length}
            color="bg-yellow-100 text-yellow-900"
          />

          <StatCard
            icon={UserCheck}
            title="Active Employees"
            value={employees.filter((e) => e.status === "Active").length}
            color="bg-green-100 text-green-900"
          />
        </div>

        {/* MAIN PANEL */}
        <div className="overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-md">

          {/* PANEL HEADER */}
          <div className="border-b-2 border-slate-200 bg-white p-4 md:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

              {/* TABS */}
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setTab("employees");
                    setSearch("");
                  }}
                  className={`flex items-center gap-2 rounded-xl px-5 py-3 font-bold transition ${
                    tab === "employees"
                      ? "bg-blue-800 text-white shadow-md"
                      : "border-2 border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200"
                  }`}
                >
                  <Users size={18} />
                  Employees
                  <span className={`rounded-lg px-2 py-1 text-xs font-extrabold ${
                    tab === "employees"
                      ? "bg-blue-600 text-white"
                      : "bg-white text-slate-900"
                  }`}>
                    {employees.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTab("requests");
                    setSearch("");
                  }}
                  className={`flex items-center gap-2 rounded-xl px-5 py-3 font-bold transition ${
                    tab === "requests"
                      ? "bg-blue-800 text-white shadow-md"
                      : "border-2 border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200"
                  }`}
                >
                  <ClipboardList size={18} />
                  Employer Requests
                  <span className={`rounded-lg px-2 py-1 text-xs font-extrabold ${
                    tab === "requests"
                      ? "bg-blue-600 text-white"
                      : "bg-white text-slate-900"
                  }`}>
                    {requests.length}
                  </span>
                </button>
              </div>

              {/* SEARCH */}
              <div className="relative w-full lg:max-w-sm">
                <Search
                  size={20}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-700"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={tab === "employees" ? "Search employee..." : "Search request..."}
                  className="w-full rounded-xl border-2 border-slate-300 bg-white py-3 pl-12 pr-4 text-sm font-semibold text-slate-950 placeholder:text-slate-500 outline-none focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div className="m-5 rounded-xl border-2 border-red-300 bg-red-100 p-4 font-bold text-red-900">
              {error}
            </div>
          )}

          {/* LOADING */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-blue-800" />
              <p className="mt-4 text-lg font-bold text-slate-900">
                Loading dashboard...
              </p>
            </div>
          ) : tab === "employees" ? (

            /* EMPLOYEE TABLE */
            <div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1150px] text-left">
                  <thead>
                    <tr className="border-b-2 border-slate-300 bg-slate-200">
                      {[
                        "Candidate",
                        "Designation",
                        "Category",
                        "Location",
                        "Experience",
                        "Salary",
                        "CV",
                        "Status",
                        "Actions",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="whitespace-nowrap px-5 py-4 text-xs font-black uppercase tracking-wider text-slate-950"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {filteredEmployees.map((employee) => (
                      <tr
                        key={employee._id}
                        className="border-b border-slate-300 transition hover:bg-blue-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {profileImage(employee) ? (
                              <img
                                src={profileImage(employee)}
                                alt={employee.name}
                                className="h-12 w-12 rounded-xl border-2 border-slate-300 object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-900">
                                <UserRound size={22} />
                              </div>
                            )}

                            <div>
                              <p className="font-extrabold text-slate-950">
                                {employee.name || "Unnamed"}
                              </p>
                              <p className="mt-1 text-xs font-semibold text-slate-600">
                                Candidate
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-slate-900">
                          {employee.designation || "—"}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-900">
                            {employee.category || "—"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                          <div className="flex items-center gap-2">
                            <MapPin size={16} className="text-slate-700" />
                            {employee.location || "—"}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                          {employee.experience || "—"}
                        </td>

                        <td className="px-5 py-4 text-sm font-extrabold text-green-800">
                          {employee.salary || "—"}
                        </td>

                        <td className="px-5 py-4">
                          {cvUrl(employee) ? (
                            <a
                              href={cvUrl(employee)}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-2 rounded-lg border border-blue-300 bg-blue-100 px-3 py-2 text-xs font-extrabold text-blue-950 hover:bg-blue-200"
                            >
                              <FileText size={16} />
                              Open CV
                            </a>
                          ) : (
                            <span className="font-semibold text-slate-600">
                              No CV
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span className={`inline-block rounded-full border-2 px-3 py-1.5 text-xs font-extrabold ${statusStyle(employee.status)}`}>
                            {employee.status || "Pending"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              title="View profile"
                              onClick={() => setSelected(employee)}
                              className="rounded-lg border-2 border-blue-200 bg-blue-100 p-2.5 text-blue-950 hover:bg-blue-200"
                            >
                              <Eye size={17} />
                            </button>

                            <button
                              type="button"
                              title="Edit employee"
                              onClick={() =>
                                navigate("/employees/addemployees", {
                                  state: { employee },
                                })
                              }
                              className="rounded-lg border-2 border-amber-200 bg-amber-100 p-2.5 text-amber-950 hover:bg-amber-200"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              type="button"
                              title="Delete employee"
                              onClick={() => deleteEmployee(employee._id)}
                              className="rounded-lg border-2 border-red-200 bg-red-100 p-2.5 text-red-950 hover:bg-red-200"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {!filteredEmployees.length && (
                      <tr>
                        <td colSpan="9" className="px-6 py-20 text-center">
                          <Users size={40} className="mx-auto text-slate-500" />

                          <h3 className="mt-4 text-xl font-extrabold text-slate-950">
                            {search ? "No Matching Employees" : "No Employees Found"}
                          </h3>

                          <p className="mt-2 font-medium text-slate-700">
                            {search
                              ? "Try another search keyword."
                              : "Add your first employee to get started."}
                          </p>

                          {!search && (
                            <button
                              type="button"
                              onClick={() => navigate("/employees/addemployees")}
                              className="mt-5 rounded-xl bg-blue-800 px-5 py-3 font-bold text-white hover:bg-blue-950"
                            >
                              + Add Employee
                            </button>
                          )}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="border-t-2 border-slate-200 bg-slate-100 px-5 py-4">
                <p className="text-sm font-bold text-slate-800">
                  Showing {filteredEmployees.length} of {employees.length} employees
                </p>
              </div>
            </div>
          ) : (

            /* EMPLOYER REQUEST TABLE */
            <div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px] text-left">
                  <thead>
                    <tr className="border-b-2 border-slate-300 bg-slate-200">
                      {[
                        "Candidate",
                        "Employer",
                        "Company",
                        "Phone",
                        "Message / Query",
                        "Status",
                        "Actions",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="whitespace-nowrap px-5 py-4 text-xs font-black uppercase tracking-wider text-slate-950"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRequests.map((request) => (
                      <tr
                        key={request._id}
                        className="border-b border-slate-300 transition hover:bg-blue-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-950">
                              <UserRound size={20} />
                            </div>

                            <span className="font-extrabold text-slate-950">
                              {requestCandidateName(request)}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm font-bold text-slate-900">
                          {request.employerName || "—"}
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                          <div className="flex items-center gap-2">
                            <Building2 size={16} className="text-slate-700" />
                            {request.company || "—"}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                          <div className="flex items-center gap-2">
                            <Phone size={16} className="text-slate-700" />
                            {request.phone || "—"}
                          </div>
                        </td>

                        <td className="max-w-[320px] px-5 py-4">
                          <div className="flex items-start gap-2">
                            <MessageSquare size={17} className="mt-1 shrink-0 text-slate-700" />
                            <p className="whitespace-pre-line break-words text-sm font-medium leading-6 text-slate-800">
                              {request.query || "No message"}
                            </p>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <select
                            value={request.status || "Pending"}
                            onChange={(e) =>
                              updateRequest(request._id, e.target.value)
                            }
                            className={`rounded-xl border-2 px-3 py-2.5 text-sm font-extrabold outline-none focus:ring-4 focus:ring-blue-200 ${statusStyle(request.status || "Pending")}`}
                          >
                            {[
                              "Pending",
                              "Reviewed",
                              "Contacted",
                              "Accepted",
                              "Rejected",
                            ].map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            title="Delete request"
                            onClick={() => deleteRequest(request._id)}
                            className="rounded-lg border-2 border-red-200 bg-red-100 p-2.5 text-red-950 hover:bg-red-200"
                          >
                            <Trash2 size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}

                    {!filteredRequests.length && (
                      <tr>
                        <td colSpan="7" className="px-6 py-20 text-center">
                          <ClipboardList size={40} className="mx-auto text-slate-500" />

                          <h3 className="mt-4 text-xl font-extrabold text-slate-950">
                            {search ? "No Matching Requests" : "No Employer Requests"}
                          </h3>

                          <p className="mt-2 font-medium text-slate-700">
                            Employer contact requests will appear here.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="border-t-2 border-slate-200 bg-slate-100 px-5 py-4">
                <p className="text-sm font-bold text-slate-800">
                  Showing {filteredRequests.length} of {requests.length} requests
                </p>
              </div>
            </div>
          )}
        </div>

        {/* PROFILE MODAL */}
        {selected && (
          <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm md:p-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelected(null);
            }}
          >
            <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border-2 border-slate-300 bg-white shadow-2xl">

              {/* MODAL HEADER */}
              <div className="relative bg-blue-950 p-6 text-white md:p-8">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="absolute right-4 top-4 rounded-xl bg-white p-2 text-slate-950 hover:bg-slate-200"
                >
                  <X size={20} />
                </button>

                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  {profileImage(selected) ? (
                    <img
                      src={profileImage(selected)}
                      alt={selected.name}
                      className="h-24 w-24 rounded-2xl border-4 border-white object-cover"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-white bg-blue-800">
                      <UserRound size={40} />
                    </div>
                  )}

                  <div>
                    <p className="text-sm font-bold uppercase tracking-widest text-blue-200">
                      Candidate Profile
                    </p>

                    <h3 className="mt-2 text-3xl font-black text-white">
                      {selected.name}
                    </h3>

                    <p className="mt-2 text-lg font-bold text-white">
                      {selected.designation || "Designation not specified"}
                    </p>

                    <span className="mt-3 inline-block rounded-full border border-white bg-white px-3 py-1 text-xs font-extrabold text-blue-950">
                      {selected.status || "Pending"}
                    </span>
                  </div>
                </div>
              </div>

              {/* MODAL CONTENT */}
              <div className="p-5 md:p-8">

                {/* DETAILS */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    {
                      icon: GraduationCap,
                      title: "Education",
                      value: selected.education,
                    },
                    {
                      icon: MapPin,
                      title: "Location",
                      value: selected.location,
                    },
                    {
                      icon: Briefcase,
                      title: "Experience",
                      value: selected.experience,
                    },
                    {
                      icon: Banknote,
                      title: "Expected Salary",
                      value: selected.salary,
                    },
                    {
                      icon: GraduationCap,
                      title: "University",
                      value: selected.university,
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className={`rounded-2xl border-2 border-slate-200 bg-slate-100 p-5 ${
                        index === 4 ? "sm:col-span-2" : ""
                      }`}
                    >
                      <div className="mb-3 flex items-center gap-2 text-blue-950">
                        <item.icon size={20} />
                        <span className="text-sm font-black">
                          {item.title}
                        </span>
                      </div>

                      <p className="break-words text-sm font-bold leading-6 text-slate-900">
                        {item.value || "Not provided"}
                      </p>
                    </div>
                  ))}
                </div>

                {/* ABOUT */}
                <div className="mt-7">
                  <h4 className="mb-3 flex items-center gap-2 text-xl font-black text-slate-950">
                    <UserRound size={22} className="text-blue-900" />
                    About Candidate
                  </h4>

                  <div className="rounded-2xl border-2 border-slate-200 bg-white p-5">
                    <p className="whitespace-pre-line break-words text-sm font-medium leading-7 text-slate-800">
                      {selected.about || "No description available."}
                    </p>
                  </div>
                </div>

                {/* SKILLS */}
                <div className="mt-7">
                  <h4 className="mb-3 flex items-center gap-2 text-xl font-black text-slate-950">
                    <Sparkles size={22} className="text-purple-900" />
                    Candidate Skills
                  </h4>

                  <div className="flex flex-wrap gap-2 rounded-2xl border-2 border-slate-200 bg-slate-100 p-5">
                    {(Array.isArray(selected.skills)
                      ? selected.skills
                      : String(selected.skills || "").split(",")
                    )
                      .map((skill) => String(skill).trim())
                      .filter(Boolean)
                      .map((skill, index) => (
                        <span
                          key={`${skill}-${index}`}
                          className="rounded-xl border-2 border-blue-200 bg-blue-100 px-4 py-2 text-sm font-extrabold text-blue-950"
                        >
                          {skill}
                        </span>
                      ))}

                    {!selected.skills?.length && (
                      <span className="font-semibold text-slate-700">
                        No skills provided
                      </span>
                    )}
                  </div>
                </div>

                {/* CV */}
                {cvUrl(selected) && (
                  <div className="mt-7">
                    <a
                      href={cvUrl(selected)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-3 rounded-xl bg-blue-800 px-6 py-4 font-extrabold text-white hover:bg-blue-950 sm:inline-flex"
                    >
                      <FileText size={20} />
                      Open Candidate CV
                    </a>
                  </div>
                )}

                {/* FOOTER */}
                <div className="mt-8 flex justify-end border-t-2 border-slate-200 pt-5">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="rounded-xl border-2 border-slate-300 bg-slate-200 px-6 py-3 font-extrabold text-slate-950 hover:bg-slate-300"
                  >
                    Close Profile
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
