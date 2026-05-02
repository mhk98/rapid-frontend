import { useEffect, useState } from "react";
import {
  Activity,
  Building2,
  CalendarDays,
  ClipboardCheck,
  FileSearch,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  UserCog,
  Users,
} from "lucide-react";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const resourceConfig = {
  users: {
    label: "User Management",
    singularName: "User",
    icon: UserCog,
    endpoint: "/users",
    createEndpoint: "/auth/register",
    searchPlaceholder: "Search name, email, phone",
    columns: [
      ["firstName", "First name"],
      ["lastName", "Last name"],
      ["email", "Email"],
      ["phone", "Phone"],
      ["role", "Role"],
      ["status", "Status"],
    ],
    fields: [
      { name: "firstName", label: "First name", required: true },
      { name: "lastName", label: "Last name", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "password", label: "Password", type: "password", required: true },
      { name: "phone", label: "Phone" },
      {
        name: "role",
        label: "Role",
        type: "select",
        required: true,
        options: [
          "super_admin",
          "admin",
          "medical_center",
          "doctor",
          "lab_staff",
          "support",
          "applicant",
        ],
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["active", "inactive"],
      },
    ],
  },
  applicants: {
    label: "Applicants",
    icon: Users,
    endpoint: "/applicants",
    searchPlaceholder: "Search passport, name, phone",
    columns: [
      ["fullName", "Name"],
      ["passportNumber", "Passport"],
      ["nationality", "Nationality"],
      ["destinationCountry", "Destination"],
      ["travelPurpose", "Purpose"],
      ["status", "Status"],
    ],
    fields: [
      { name: "fullName", label: "Full name", required: true },
      { name: "passportNumber", label: "Passport number", required: true },
      { name: "nationality", label: "Nationality", required: true },
      {
        name: "destinationCountry",
        label: "Destination",
        type: "select",
        required: true,
        options: [
          "saudi_arabia",
          "uae",
          "qatar",
          "kuwait",
          "oman",
          "bahrain",
          "yemen",
        ],
      },
      {
        name: "travelPurpose",
        label: "Purpose",
        type: "select",
        options: ["employment", "residency", "family", "other"],
      },
      { name: "dateOfBirth", label: "Date of birth", type: "date" },
      {
        name: "gender",
        label: "Gender",
        type: "select",
        options: ["male", "female", "other"],
      },
      { name: "phone", label: "Phone" },
      { name: "email", label: "Email", type: "email" },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  centers: {
    label: "Medical Centers",
    icon: Building2,
    endpoint: "/medical-centers",
    searchPlaceholder: "Search center, code, city",
    columns: [
      ["name", "Center"],
      ["code", "Code"],
      ["country", "Country"],
      ["city", "City"],
      ["accreditationStatus", "Accreditation"],
      ["status", "Status"],
    ],
    fields: [
      { name: "name", label: "Center name", required: true },
      { name: "code", label: "Center code", required: true },
      { name: "country", label: "Country", required: true },
      { name: "city", label: "City", required: true },
      { name: "address", label: "Address", type: "textarea" },
      { name: "phone", label: "Phone" },
      { name: "email", label: "Email", type: "email" },
      {
        name: "accreditationStatus",
        label: "Accreditation",
        type: "select",
        options: ["pending", "approved", "suspended", "rejected"],
      },
    ],
  },
  appointments: {
    label: "Appointments",
    icon: CalendarDays,
    endpoint: "/appointments",
    searchPlaceholder: "Search slip number",
    columns: [
      ["slipNumber", "Slip"],
      ["applicantId", "Applicant ID"],
      ["medicalCenterId", "Center ID"],
      ["appointmentDate", "Date"],
      ["paymentStatus", "Payment"],
      ["status", "Status"],
    ],
    fields: [
      { name: "applicantId", label: "Applicant ID", type: "number", required: true },
      {
        name: "medicalCenterId",
        label: "Medical center ID",
        type: "number",
        required: true,
      },
      { name: "appointmentDate", label: "Date", type: "date", required: true },
      { name: "appointmentTime", label: "Time", type: "time" },
      {
        name: "paymentStatus",
        label: "Payment",
        type: "select",
        options: ["unpaid", "paid", "refunded"],
      },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  reports: {
    label: "Medical Reports",
    icon: ClipboardCheck,
    endpoint: "/medical-reports",
    searchPlaceholder: "Search report number",
    columns: [
      ["reportNumber", "Report"],
      ["appointmentId", "Appointment ID"],
      ["applicantId", "Applicant ID"],
      ["testDate", "Test date"],
      ["resultStatus", "Result"],
      ["remarks", "Remarks"],
    ],
    fields: [
      {
        name: "appointmentId",
        label: "Appointment ID",
        type: "number",
        required: true,
      },
      { name: "testDate", label: "Test date", type: "date", required: true },
      {
        name: "resultStatus",
        label: "Result",
        type: "select",
        options: ["pending", "fit", "unfit", "retest"],
      },
      { name: "remarks", label: "Remarks", type: "textarea" },
    ],
  },
};

const navItems = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["users", "Users", UserCog],
  ["applicants", "Applicants", Users],
  ["centers", "Centers", Building2],
  ["appointments", "Appointments", CalendarDays],
  ["reports", "Reports", ClipboardCheck],
  ["lookup", "Lookup", FileSearch],
];

function normalizeValue(value) {
  if (value === null || value === undefined || value === "") return "-";
  return String(value).replaceAll("_", " ");
}

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiRequest(path, options = {}, token) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token),
      ...(options.headers || {}),
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || payload.error || "Request failed");
  }

  return payload;
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("wafid_token"));
  const [user, setUser] = useState(() => {
    const cachedUser = localStorage.getItem("wafid_user");
    return cachedUser ? JSON.parse(cachedUser) : null;
  });

  const handleLogin = (payload) => {
    localStorage.setItem("wafid_token", payload.accessToken);
    localStorage.setItem("wafid_user", JSON.stringify(payload.user));
    setToken(payload.accessToken);
    setUser(payload.user);
  };

  const handleLogout = () => {
    localStorage.removeItem("wafid_token");
    localStorage.removeItem("wafid_user");
    setToken(null);
    setUser(null);
  };

  if (!token) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return <Dashboard token={token} user={user} onLogout={handleLogout} />;
}

function LoginScreen({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      onLogin(payload.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-surface px-4 py-8 text-ink">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-lg border border-line bg-white shadow-soft lg:grid-cols-[1fr_420px]">
        <section className="flex flex-col justify-between bg-[#17313a] p-8 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-teal">
              <Stethoscope size={24} />
            </div>
            <div>
              <p className="text-sm text-white/70">Gulf Health Workflow</p>
              <h1 className="text-2xl font-semibold">Wafid Medical</h1>
            </div>
          </div>

          <div className="max-w-xl py-14">
            <p className="text-sm uppercase tracking-[0.18em] text-white/60">
              Operations Console
            </p>
            <h2 className="mt-4 text-4xl font-semibold leading-tight">
              Applicants, appointments, and medical fitness reports in one place.
            </h2>
          </div>

          <div className="grid gap-3 text-sm text-white/75 sm:grid-cols-3">
            <StatusTile icon={Users} label="Candidates" value="Profiles" />
            <StatusTile icon={CalendarDays} label="Bookings" value="Slips" />
            <StatusTile icon={ShieldCheck} label="Reports" value="Fit status" />
          </div>
        </section>

        <section className="flex items-center p-8">
          <form className="w-full space-y-5" onSubmit={submit}>
            <div>
              <p className="text-sm font-medium text-muted">Secure login</p>
              <h2 className="mt-2 text-2xl font-semibold text-ink">Admin access</h2>
            </div>

            <Field
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={(value) => setForm((prev) => ({ ...prev, email: value }))}
              required
            />
            <Field
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={(value) =>
                setForm((prev) => ({ ...prev, password: value }))
              }
              required
            />

            {error ? (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <button
              className="flex w-full items-center justify-center gap-2 rounded-md bg-teal px-4 py-3 font-semibold text-white transition hover:bg-[#0b5f59]"
              disabled={loading}
              type="submit"
            >
              <ShieldCheck size={18} />
              {loading ? "Signing in" : "Sign in"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

function StatusTile({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-white/15 bg-white/10 p-4">
      <Icon size={18} />
      <p className="mt-3 text-xs text-white/55">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}

function Dashboard({ token, user, onLogout }) {
  const [active, setActive] = useState("dashboard");

  return (
    <main className="min-h-screen bg-surface text-ink">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 shrink-0 border-r border-line bg-white px-5 py-5 lg:block">
          <Brand />
          <nav className="mt-8 space-y-1">
            {navItems.map(([key, label, Icon]) => (
              <button
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium transition ${
                  active === key
                    ? "bg-[#e4f2ef] text-teal"
                    : "text-muted hover:bg-surface hover:text-ink"
                }`}
                key={key}
                onClick={() => setActive(key)}
                type="button"
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </nav>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-10 border-b border-line bg-white/95 px-4 py-4 backdrop-blur md:px-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="lg:hidden">
                <Brand compact />
              </div>
              <div className="hidden lg:block">
                <p className="text-sm text-muted">Signed in as</p>
                <h2 className="font-semibold">
                  {user?.firstName ? `${user.firstName} ${user.lastName}` : "Admin"}
                </h2>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto">
                <MobileNav active={active} setActive={setActive} />
                <button
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-medium text-muted hover:text-ink"
                  onClick={onLogout}
                  type="button"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            </div>
          </header>

          <div className="p-4 md:p-7">
            {active === "dashboard" ? (
              <Overview token={token} setActive={setActive} />
            ) : active === "lookup" ? (
              <PassportLookup />
            ) : (
              <ResourcePage token={token} config={resourceConfig[active]} />
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function Brand({ compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal text-white">
        <Stethoscope size={22} />
      </div>
      {!compact ? (
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
            Wafid
          </p>
          <h1 className="text-xl font-semibold">Medical Console</h1>
        </div>
      ) : null}
    </div>
  );
}

function MobileNav({ active, setActive }) {
  return (
    <div className="flex gap-1 overflow-x-auto lg:hidden">
      {navItems.map(([key, label, Icon]) => (
        <button
          className={`inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm ${
            active === key ? "bg-teal text-white" : "border border-line bg-white"
          }`}
          key={key}
          onClick={() => setActive(key)}
          type="button"
        >
          <Icon size={16} />
          {label}
        </button>
      ))}
    </div>
  );
}

function Overview({ token, setActive }) {
  const [counts, setCounts] = useState({
    users: 0,
    applicants: 0,
    centers: 0,
    appointments: 0,
    reports: 0,
  });

  useEffect(() => {
    let ignore = false;

    Promise.all(
      Object.entries(resourceConfig).map(async ([key, config]) => {
        const payload = await apiRequest(`${config.endpoint}?limit=1`, {}, token);
        return [key, payload.meta?.total || payload.data?.length || 0];
      }),
    )
      .then((entries) => {
        if (!ignore) setCounts(Object.fromEntries(entries));
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, [token]);

  const cards = [
    ["users", "Users", counts.users, UserCog],
    ["applicants", "Applicants", counts.applicants, Users],
    ["centers", "Medical Centers", counts.centers, Building2],
    ["appointments", "Appointments", counts.appointments, CalendarDays],
    ["reports", "Reports", counts.reports, ClipboardCheck],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted">Today</p>
          <h2 className="mt-1 text-2xl font-semibold">Medical operations</h2>
        </div>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-md bg-coral px-4 text-sm font-semibold text-white hover:bg-[#bd4f3d]"
          onClick={() => setActive("applicants")}
          type="button"
        >
          <Plus size={17} />
          New applicant
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([key, label, value, Icon]) => (
          <button
            className="rounded-lg border border-line bg-white p-5 text-left shadow-soft transition hover:border-teal"
            key={key}
            onClick={() => setActive(key)}
            type="button"
          >
            <div className="flex items-center justify-between">
              <Icon className="text-teal" size={22} />
              <Activity className="text-amber" size={18} />
            </div>
            <p className="mt-5 text-sm text-muted">{label}</p>
            <p className="mt-1 text-3xl font-semibold">{value}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <h3 className="font-semibold">Workflow</h3>
          <div className="mt-5 grid gap-3 md:grid-cols-4">
            {["Register", "Book", "Test", "Report"].map((item, index) => (
              <div className="rounded-lg bg-surface p-4" key={item}>
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-white font-semibold text-teal">
                  {index + 1}
                </div>
                <p className="mt-4 font-medium">{item}</p>
              </div>
            ))}
          </div>
        </div>
        <PassportLookup compact />
      </div>
    </div>
  );
}

function ResourcePage({ token, config }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({});
  const Icon = config.icon;

  const loadRows = async () => {
    setLoading(true);
    setError("");
    try {
      const query = search ? `?searchTerm=${encodeURIComponent(search)}` : "";
      const payload = await apiRequest(`${config.endpoint}${query}`, {}, token);
      setRows(payload.data || []);
      setMeta(payload.meta || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial table load is intentionally triggered when the resource changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.endpoint]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const body = Object.fromEntries(
      Object.entries(form).filter(([, value]) => value !== ""),
    );

    try {
      await apiRequest(
        config.createEndpoint || config.endpoint,
        {
          method: "POST",
          body: JSON.stringify(body),
        },
        token,
      );
      setForm({});
      setSuccess(`${config.label} saved`);
      await loadRows();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_390px]">
      <section className="min-w-0 rounded-lg border border-line bg-white shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#e4f2ef] text-teal">
              <Icon size={21} />
            </div>
            <div>
              <h2 className="font-semibold">{config.label}</h2>
              <p className="text-sm text-muted">{meta?.total || rows.length} records</p>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 justify-end gap-2">
            <div className="relative w-full max-w-xs">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                size={16}
              />
              <input
                className="h-10 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm outline-none focus:border-teal"
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && loadRows()}
                placeholder={config.searchPlaceholder}
                value={search}
              />
            </div>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-medium hover:border-teal"
              onClick={loadRows}
              type="button"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>

        {error ? <Notice tone="error" message={error} /> : null}
        {success ? <Notice tone="success" message={success} /> : null}

        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase text-muted">
              <tr>
                {config.columns.map(([, label]) => (
                  <th className="px-4 py-3 font-semibold" key={label}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                  <td className="px-4 py-8 text-center text-muted" colSpan={6}>
                    Loading
                  </td>
                </tr>
              ) : rows.length ? (
                rows.map((row) => (
                  <tr className="hover:bg-surface/70" key={row.id}>
                    {config.columns.map(([key]) => (
                      <td className="px-4 py-3 capitalize" key={key}>
                        {normalizeValue(row[key])}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="px-4 py-8 text-center text-muted" colSpan={6}>
                    No records
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg border border-line bg-white p-4 shadow-soft">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#fff2e8] text-coral">
            <Plus size={20} />
          </div>
          <h2 className="font-semibold">
            Create {config.singularName || config.label.slice(0, -1)}
          </h2>
        </div>

        <form className="space-y-3" onSubmit={submit}>
          {config.fields.map((field) => (
            <Field
              key={field.name}
              {...field}
              value={form[field.name] || ""}
              onChange={(value) =>
                setForm((prev) => ({ ...prev, [field.name]: value }))
              }
            />
          ))}
          <button
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-teal px-4 font-semibold text-white hover:bg-[#0b5f59]"
            type="submit"
          >
            <Plus size={17} />
            Save
          </button>
        </form>
      </section>
    </div>
  );
}

function Field({ label, name, value, onChange, type = "text", options, required }) {
  const baseClass =
    "w-full rounded-md border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-teal";

  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-muted">{label}</span>
      {type === "select" ? (
        <select
          className={baseClass}
          name={name}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          value={value}
        >
          <option value="">Select</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {normalizeValue(option)}
            </option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea
          className={`${baseClass} min-h-24 resize-y`}
          name={name}
          onChange={(event) => onChange(event.target.value)}
          value={value}
        />
      ) : (
        <input
          className={baseClass}
          name={name}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          type={type}
          value={value}
        />
      )}
    </label>
  );
}

function PassportLookup({ compact = false }) {
  const [passportNumber, setPassportNumber] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const search = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const payload = await apiRequest(
        `/medical-reports/passport/${encodeURIComponent(passportNumber)}`,
      );
      setResult(payload.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className={`rounded-lg border border-line bg-white shadow-soft ${
        compact ? "p-5" : "mx-auto max-w-3xl p-5"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#e8f0fb] text-[#2f5f98]">
          <FileSearch size={21} />
        </div>
        <div>
          <h2 className="font-semibold">Passport report lookup</h2>
          <p className="text-sm text-muted">Fitness result</p>
        </div>
      </div>

      <form className="mt-5 flex gap-2" onSubmit={search}>
        <input
          className="h-11 min-w-0 flex-1 rounded-md border border-line px-3 outline-none focus:border-teal"
          onChange={(event) => setPassportNumber(event.target.value)}
          placeholder="Passport number"
          required
          value={passportNumber}
        />
        <button
          className="inline-flex h-11 items-center gap-2 rounded-md bg-teal px-4 font-semibold text-white hover:bg-[#0b5f59]"
          disabled={loading}
          type="submit"
        >
          <Search size={17} />
          Search
        </button>
      </form>

      {error ? <Notice tone="error" message={error} /> : null}
      {result ? (
        <div className="mt-5 rounded-lg bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted">Report number</p>
              <p className="font-semibold">{result.reportNumber}</p>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold capitalize text-teal">
              {normalizeValue(result.resultStatus)}
            </span>
          </div>
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <Info label="Applicant" value={result.Applicant?.fullName} />
            <Info label="Passport" value={result.Applicant?.passportNumber} />
            <Info label="Test date" value={result.testDate} />
            <Info label="Remarks" value={result.remarks} />
          </div>
        </div>
      ) : null}
    </section>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-muted">{label}</p>
      <p className="font-medium capitalize">{normalizeValue(value)}</p>
    </div>
  );
}

function Notice({ tone, message }) {
  const styles =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-700"
      : "border-emerald-200 bg-emerald-50 text-emerald-700";

  return <div className={`m-4 rounded-md border px-3 py-2 text-sm ${styles}`}>{message}</div>;
}

export default App;
