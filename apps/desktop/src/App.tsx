import { useEffect, useState } from "react";
import "./index.css";

type FrontDeskPage =
  | "overview"
  | "reservations"
  | "room-types"
  | "rooms"
  | "guests"
  | "in-house";

type MenuItem = {
  label: string;
  icon: string;
};

const menuSections: {
  title: string;
  items: MenuItem[];
}[] = [
  {
    title: "MAIN",
    items: [
      { label: "Dashboard", icon: "▦" },
      { label: "Front Desk", icon: "⌂" },
      { label: "Restaurant", icon: "▤" },
      { label: "Inventory", icon: "▣" },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Payments", icon: "₦" },
      { label: "Customers", icon: "♙" },
      { label: "Reports", icon: "◫" },
      { label: "Staff", icon: "♙" },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { label: "Settings", icon: "⚙" },
    ],
  },
];

function App() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");

  const [frontDeskPage, setFrontDeskPage] =
  useState<FrontDeskPage>("overview");

  const [databaseStatus, setDatabaseStatus] = useState<
    "idle" | "testing" | "success" | "error"
  >("idle");

  const [databaseMessage, setDatabaseMessage] = useState("");

  async function testDatabase() {
    try {
      setDatabaseStatus("testing");
      setDatabaseMessage("");

      const result = await window.opada.database.testConnection();

      if (result.success) {
        setDatabaseStatus("success");
        setDatabaseMessage(result.message);
      } else {
        setDatabaseStatus("error");
        setDatabaseMessage(result.message);
      }
    } catch (error) {
      console.error(error);

      setDatabaseStatus("error");
      setDatabaseMessage(
        error instanceof Error
          ? error.message
          : "Unable to connect to the database."
      );
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* SIDEBAR */}
      <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
        {/* Logo */}
        <div className="flex h-20 items-center border-b border-slate-200 px-6">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              OPADA
            </h1>

            <p className="text-xs font-medium text-slate-500">
              HOSPITALITY
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          {menuSections.map((section) => (
            <div key={section.title} className="mb-7">
              <p className="mb-2 px-3 text-[10px] font-bold tracking-widest text-slate-400">
                {section.title}
              </p>

              <div className="space-y-1">
                {section.items.map((item) => {
                  const isActive = activeMenu === item.label;

                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                      setActiveMenu(item.label);

                      if (item.label === "Front Desk") {
                        setFrontDeskPage("overview");
                      }
                    }}

                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                        isActive
                          ? "bg-slate-900 text-white shadow-sm"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <span className="flex h-6 w-6 items-center justify-center text-sm">
                        {item.icon}
                      </span>

                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Version */}
        <div className="border-t border-slate-200 p-4">
          <p className="text-xs font-medium text-slate-400">
            OPADA HOSPITALITY
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Version 1.0.0
          </p>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* HEADER */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {activeMenu}
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Hotel & Restaurant Management System
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Database indicator */}
            <div className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-green-500" />

              <span className="text-xs font-medium text-slate-600">
                Local Database
              </span>
            </div>

            {/* User */}
            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                A
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-medium text-slate-900">
                  Administrator
                </p>

                <p className="text-xs text-slate-500">
                  System Admin
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main className="flex-1 overflow-y-auto p-8">
          {activeMenu === "Dashboard" ? (
            <Dashboard
              databaseStatus={databaseStatus}
              databaseMessage={databaseMessage}
              testDatabase={testDatabase}
            />
          ) : activeMenu === "Settings" ? (
            <BusinessSetup />
          ) : activeMenu === "Front Desk" ? (
            <FrontDesk
              page={frontDeskPage}
              setPage={setFrontDeskPage}
            />
          ) : (
            <ComingSoonPage section={activeMenu} />
          )}
        </main>
      </div>
    </div>
  );
}

type DashboardProps = {
  databaseStatus: "idle" | "testing" | "success" | "error";
  databaseMessage: string;
  testDatabase: () => void;
};

function Dashboard({
  databaseStatus,
  databaseMessage,
  testDatabase,
}: DashboardProps) {
  return (
    <div className="mx-auto max-w-7xl">
      {/* Welcome */}
      <div className="mb-8">
        <p className="text-sm font-medium text-slate-500">
          Welcome back
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Hotel Overview
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Here's what's happening with your hospitality business today.
        </p>
      </div>

      {/* STAT CARDS */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Rooms"
          value="0"
          description="Configured rooms"
          icon="⌂"
        />

        <StatCard
          title="Occupied"
          value="0"
          description="Currently occupied"
          icon="▣"
        />

        <StatCard
          title="Today's Revenue"
          value="₦0"
          description="Hotel & restaurant"
          icon="₦"
        />

        <StatCard
          title="Pending Orders"
          value="0"
          description="Restaurant orders"
          icon="≡"
        />
      </div>

      {/* MAIN GRID */}
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {/* QUICK ACTIONS */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <div className="mb-5">
            <h2 className="font-semibold text-slate-900">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Frequently used hotel operations.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <QuickAction
              title="New Reservation"
              description="Book a room"
            />

            <QuickAction
              title="Check In"
              description="Register guest"
            />

            <QuickAction
              title="Restaurant POS"
              description="Create order"
            />

            <QuickAction
              title="Add Expense"
              description="Record expense"
            />
          </div>
        </div>

        {/* DATABASE */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-slate-900">
            System Status
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Local system health.
          </p>

          <div className="mt-5 rounded-lg bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">
                Database
              </span>

              <span className="flex items-center gap-2 text-xs font-medium text-green-600">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                Connected
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-slate-600">
                Application
              </span>

              <span className="flex items-center gap-2 text-xs font-medium text-green-600">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                Running
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={testDatabase}
            disabled={databaseStatus === "testing"}
            className="mt-5 w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {databaseStatus === "testing"
              ? "Testing..."
              : "Test Database"}
          </button>

          {databaseMessage && (
            <div
              className={`mt-3 rounded-lg border p-3 text-xs ${
                databaseStatus === "success"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {databaseMessage}
            </div>
          )}
        </div>
      </div>

      {/* ACTIVITY */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="font-semibold text-slate-900">
            Recent Activity
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Recent activity will appear here.
          </p>
        </div>

        <div className="flex min-h-32 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50">
          <p className="text-sm text-slate-400">
            No activity recorded yet.
          </p>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-sm font-semibold text-slate-700">
          {icon}
        </div>
      </div>
    </div>
  );
}

function QuickAction({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      className="rounded-lg border border-slate-200 p-4 text-left transition hover:border-slate-300 hover:bg-slate-50"
    >
      <p className="text-sm font-semibold text-slate-900">
        {title}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {description}
      </p>
    </button>
  );
}

function ComingSoonPage({ section }: { section: string }) {
  return (
    <div className="mx-auto flex min-h-[500px] max-w-7xl items-center justify-center">
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-slate-900 text-xl text-white">
          ◫
        </div>

        <h1 className="mt-5 text-xl font-semibold text-slate-900">
          {section}
        </h1>

        <p className="mt-2 max-w-md text-sm text-slate-500">
          This module is part of Opada Hospitality V1 and will be
          implemented in the next development stage.
        </p>
      </div>
    </div>
  );
}

function BusinessSetup() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState<BusinessFormData>({
    name: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    taxNumber: "",
    currency: "NGN",
    timezone: "Africa/Lagos",
  });

  async function loadBusiness() {
    try {
      setLoading(true);

      const business = await window.opada.business.get();

      if (business) {
        setForm({
          name: business.name,
          address: business.address || "",
          phone: business.phone || "",
          email: business.email || "",
          website: business.website || "",
          taxNumber: business.taxNumber || "",
          currency: business.currency,
          timezone: business.timezone,
        });
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to load business information.");
    } finally {
      setLoading(false);
    }
  }

  async function saveBusiness() {
    if (!form.name.trim()) {
      setMessage("Business name is required.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      await window.opada.business.save({
        ...form,
        name: form.name.trim(),
      });

      setMessage("Business information saved successfully.");
    } catch (error) {
      console.error(error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save business information."
      );
    } finally {
      setSaving(false);
    }
  }

  function updateField(
    field: keyof BusinessFormData,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  useEffect(() => {
  loadBusiness();
}, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl">
        <div className="rounded-xl border border-slate-200 bg-white p-8">
          <p className="text-sm text-slate-500">
            Loading business information...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <p className="text-sm font-medium text-slate-500">
          Settings
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Business Setup
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Configure the information that will appear throughout
          your hotel and restaurant operations.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-semibold text-slate-900">
            Business Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Basic information about your hospitality business.
          </p>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          <FormField
            label="Business / Hotel Name"
            required
            value={form.name}
            onChange={(value) => updateField("name", value)}
            placeholder="e.g. Opada Grand Hotel"
          />

          <FormField
            label="Phone Number"
            value={form.phone || ""}
            onChange={(value) => updateField("phone", value)}
            placeholder="+234 800 000 0000"
          />

          <FormField
            label="Email Address"
            type="email"
            value={form.email || ""}
            onChange={(value) => updateField("email", value)}
            placeholder="info@example.com"
          />

          <FormField
            label="Website"
            value={form.website || ""}
            onChange={(value) => updateField("website", value)}
            placeholder="https://example.com"
          />

          <div className="md:col-span-2">
            <FormField
              label="Business Address"
              value={form.address || ""}
              onChange={(value) => updateField("address", value)}
              placeholder="Enter the complete business address"
            />
          </div>

          <FormField
            label="Tax Number"
            value={form.taxNumber || ""}
            onChange={(value) => updateField("taxNumber", value)}
            placeholder="TIN / Tax identification number"
          />

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Currency
            </label>

            <select
              value={form.currency}
              onChange={(event) =>
                updateField("currency", event.target.value)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            >
              <option value="NGN">NGN — Nigerian Naira</option>
              <option value="USD">USD — US Dollar</option>
              <option value="GBP">GBP — British Pound</option>
              <option value="EUR">EUR — Euro</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Timezone
            </label>

            <select
              value={form.timezone}
              onChange={(event) =>
                updateField("timezone", event.target.value)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            >
              <option value="Africa/Lagos">
                Africa/Lagos
              </option>
              <option value="Africa/Accra">
                Africa/Accra
              </option>
              <option value="Africa/Nairobi">
                Africa/Nairobi
              </option>
              <option value="Africa/Johannesburg">
                Africa/Johannesburg
              </option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-5">
          <div>
            {message && (
              <p
                className={`text-sm ${
                  message.includes("successfully")
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {message}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={saveBusiness}
            disabled={saving}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Business Information"}
          </button>
        </div>
      </div>
    </div>
  );
}

function FormField({
  label,
  required = false,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}

        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
      />
    </div>
  );
}

function FrontDesk({
  page,
  setPage,
}: {
  page: FrontDeskPage;
  setPage: React.Dispatch<React.SetStateAction<FrontDeskPage>>;
}) {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6">
        <p className="text-sm font-medium text-slate-500">
          Front Desk
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Hotel Operations
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage rooms, reservations, guests and check-ins.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setPage("overview")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            page === "overview"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          Overview
        </button>

        <button
          type="button"
          onClick={() => setPage("room-types")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            page === "room-types"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          Room Types
        </button>

        <button
          type="button"
          onClick={() => setPage("rooms")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            page === "rooms"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          Rooms
        </button>
        <button
        type="button"
        onClick={() => setPage("guests")}
        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
          page === "guests"
            ? "bg-slate-900 text-white"
            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        }`}
      >
        Guests
      </button>

      <button
        type="button"
        onClick={() => setPage("reservations")}
        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
          page === "reservations"
            ? "bg-slate-900 text-white"
            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        }`}
      >
        Reservations
      </button>

      <button
        type="button"
        onClick={() => setPage("in-house")}
        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
          page === "in-house"
            ? "bg-slate-900 text-white"
            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        }`}
      >
        In-House Guests
      </button>
</div>

  {page === "overview" ? (
    <FrontDeskOverview
      onRoomTypes={() => setPage("room-types")}
      onRooms={() => setPage("rooms")}
    />
  ) : page === "reservations" ? (
    <Reservations />
  ) : page === "room-types" ? (
    <RoomTypes />
  ) : page === "rooms" ? (
    <Rooms />
  ) : page === "guests" ? (
    <Guests />
  ) : (
    <InHouseGuests />
  )}
</div>
  );
}

function Reservations() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<"ALL" | ReservationStatus>("ALL");

  const [showForm, setShowForm] = useState(false);
  const [editingReservation, setEditingReservation] =
    useState<Reservation | null>(null);

  const [form, setForm] = useState<ReservationFormData>({
    guestId: "",
    roomId: "",
    checkInDate: "",
    checkOutDate: "",
    adults: 1,
    children: 0,
    status: "PENDING",
    notes: "",
  });

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [
        reservationData,
        guestData,
        roomData,
      ] = await Promise.all([
        window.opada.reservations.list(),
        window.opada.guests.list(),
        window.opada.rooms.list(),
      ]);

      setReservations(reservationData);
      setGuests(guestData);
      setRooms(roomData);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load reservation information."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setForm({
      guestId: "",
      roomId: "",
      checkInDate: "",
      checkOutDate: "",
      adults: 1,
      children: 0,
      status: "PENDING",
      notes: "",
    });

    setEditingReservation(null);
    setShowForm(false);
  }

  function startCreate() {
    setEditingReservation(null);

    setForm({
      guestId: "",
      roomId: "",
      checkInDate: "",
      checkOutDate: "",
      adults: 1,
      children: 0,
      status: "PENDING",
      notes: "",
    });

    setError("");
    setShowForm(true);
  }

  function startEdit(reservation: Reservation) {
    setEditingReservation(reservation);

    setForm({
      guestId: reservation.guest.id,
      roomId: reservation.room?.id ?? "",
      checkInDate:
        reservation.checkInDate.substring(0, 10),
      checkOutDate:
        reservation.checkOutDate.substring(0, 10),
      adults: reservation.adults,
      children: reservation.children,
      status: reservation.status,
      notes: reservation.notes ?? "",
    });

    setError("");
    setShowForm(true);
  }

  async function handleSubmit(
    event: React.FormEvent
  ) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (!form.guestId) {
        throw new Error("Please select a guest.");
      }

      if (!form.checkInDate) {
        throw new Error(
          "Please select a check-in date."
        );
      }

      if (!form.checkOutDate) {
        throw new Error(
          "Please select a check-out date."
        );
      }

      if (
        new Date(form.checkOutDate) <=
        new Date(form.checkInDate)
      ) {
        throw new Error(
          "Check-out date must be after check-in date."
        );
      }

      if (editingReservation) {
        await window.opada.reservations.update({
          id: editingReservation.id,
          ...form,
          roomId: form.roomId || undefined,
        });
      } else {
        await window.opada.reservations.create({
          ...form,
          roomId: form.roomId || undefined,
        });
      }

      await loadData();
      resetForm();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save reservation."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleCancel(
    reservation: Reservation
  ) {
    const guestName =
      `${reservation.guest.firstName} ${reservation.guest.lastName}`;

    const confirmed = window.confirm(
      `Cancel reservation ${reservation.confirmationNo} for ${guestName}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await window.opada.reservations.cancel(
        reservation.id
      );

      await loadData();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to cancel reservation."
      );
    }
  }

  const filteredReservations =
    reservations.filter((reservation) => {
      const guestName =
        `${reservation.guest.firstName} ${reservation.guest.lastName}`;

      const searchText = search.toLowerCase();

      const matchesSearch =
        !search ||
        guestName
          .toLowerCase()
          .includes(searchText) ||
        reservation.confirmationNo
          .toLowerCase()
          .includes(searchText) ||
        reservation.guest.phone
          ?.toLowerCase()
          .includes(searchText) ||
        reservation.room?.number
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" ||
        reservation.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

  const statusClasses: Record<
    ReservationStatus,
    string
  > = {
    PENDING:
      "bg-yellow-50 text-yellow-700 border-yellow-200",
    CONFIRMED:
      "bg-blue-50 text-blue-700 border-blue-200",
    CHECKED_IN:
      "bg-green-50 text-green-700 border-green-200",
    CHECKED_OUT:
      "bg-gray-100 text-gray-700 border-gray-200",
    CANCELLED:
      "bg-red-50 text-red-700 border-red-200",
    NO_SHOW:
      "bg-orange-50 text-orange-700 border-orange-200",
  };

  return (
    <div>
      {error && (
        <div className="mb-6 flex items-start justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="ml-4 font-semibold hover:text-red-900"
          >
            ×
          </button>
        </div>
      )}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Reservations
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage guest reservations and room bookings.
          </p>
        </div>

        <button
          type="button"
          onClick={startCreate}
          className="rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
        >
          + New Reservation
        </button>
      </div>

      {!showForm ? (
        <>
          <div className="mb-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">
                Total Reservations
              </p>

              <p className="mt-2 text-3xl font-bold text-gray-900">
                {loading ? "..." : reservations.length}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">
                Confirmed
              </p>

              <p className="mt-2 text-3xl font-bold text-blue-600">
                {loading
                  ? "..."
                  : reservations.filter(
                      (item) =>
                        item.status === "CONFIRMED"
                    ).length}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">
                Pending
              </p>

              <p className="mt-2 text-3xl font-bold text-yellow-600">
                {loading
                  ? "..."
                  : reservations.filter(
                      (item) =>
                        item.status === "PENDING"
                    ).length}
              </p>
            </div>
          </div>

          <div className="mb-5 flex flex-col gap-3 md:flex-row">
            <input
              type="text"
              placeholder="Search confirmation, guest, phone or room..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as
                    | "ALL"
                    | ReservationStatus
                )
              }
              className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900"
            >
              <option value="ALL">
                All Statuses
              </option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">
                Confirmed
              </option>
              <option value="CHECKED_IN">
                Checked In
              </option>
              <option value="CHECKED_OUT">
                Checked Out
              </option>
              <option value="CANCELLED">
                Cancelled
              </option>
              <option value="NO_SHOW">
                No Show
              </option>
            </select>
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Confirmation
                    </th>

                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Guest
                    </th>

                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Room
                    </th>

                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Stay Dates
                    </th>

                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Guests
                    </th>

                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Status
                    </th>

                    <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center text-sm text-gray-500"
                      >
                        Loading reservations...
                      </td>
                    </tr>
                  ) : filteredReservations.length ===
                    0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center"
                      >
                        <p className="text-sm font-medium text-gray-900">
                          No reservations found
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          Create your first reservation
                          to get started.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredReservations.map(
                      (reservation) => (
                        <tr
                          key={reservation.id}
                          className="hover:bg-gray-50"
                        >
                          <td className="px-5 py-4">
                            <span className="font-semibold text-gray-900">
                              {
                                reservation.confirmationNo
                              }
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-medium text-gray-900">
                              {
                                reservation.guest
                                  .firstName
                              }{" "}
                              {
                                reservation.guest
                                  .lastName
                              }
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {
                                reservation.guest
                                  .phone
                              }
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            {reservation.room ? (
                              <>
                                <p className="font-medium text-gray-900">
                                  Room{" "}
                                  {
                                    reservation.room
                                      .number
                                  }
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                  {
                                    reservation.room
                                      .roomType?.name
                                  }
                                </p>
                              </>
                            ) : (
                              <span className="text-sm text-gray-400">
                                Unassigned
                              </span>
                            )}
                          </td>

                          <td className="px-5 py-4">
                            <p className="text-sm text-gray-900">
                              {new Date(
                                reservation.checkInDate
                              ).toLocaleDateString()}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              to{" "}
                              {new Date(
                                reservation.checkOutDate
                              ).toLocaleDateString()}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <span className="text-sm text-gray-700">
                              {reservation.adults} adult
                              {reservation.adults !==
                              1
                                ? "s"
                                : ""}
                              {reservation.children >
                              0
                                ? `, ${reservation.children} child${
                                    reservation.children !==
                                    1
                                      ? "ren"
                                      : ""
                                  }`
                                : ""}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                                statusClasses[
                                  reservation.status
                                ]
                              }`}
                            >
                              {reservation.status
                                .replaceAll(
                                  "_",
                                  " "
                                )}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-2">
                              {reservation.status !==
                                "CHECKED_IN" &&
                                reservation.status !==
                                  "CHECKED_OUT" &&
                                reservation.status !==
                                  "CANCELLED" && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        startEdit(
                                          reservation
                                        )
                                      }
                                      className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                    >
                                      Edit
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCancel(
                                          reservation
                                        )
                                      }
                                      className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                                    >
                                      Cancel
                                    </button>

  {reservation.status === "CONFIRMED" && (
  <button
    type="button"
    onClick={async () => {
      try {
        await window.opada.reservations.checkIn(
          reservation.id
        );

        await loadData();
      } catch (error) {
        alert(
          error instanceof Error
            ? error.message
            : "Unable to check in guest."
        );
      }
    }}
    className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
  >
    Check In
  </button>
)}
                                  </>
                                )}
                            </div>
                          </td>
                        </tr>
                      )
                    )
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-200 px-6 py-5">
            <h3 className="text-lg font-semibold text-gray-900">
              {editingReservation
                ? "Edit Reservation"
                : "New Reservation"}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Enter the guest and reservation details.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 p-6"
          >
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Guest *
                </label>

                <select
                  required
                  value={form.guestId}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      guestId: event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900"
                >
                  <option value="">
                    Select guest
                  </option>

                  {guests.map((guest) => (
                    <option
                      key={guest.id}
                      value={guest.id}
                    >
                      {guest.firstName}{" "}
                      {guest.lastName}
                      {guest.phone
                        ? ` — ${guest.phone}`
                        : ""}
                    </option>
                  ))}
                </select>

                {guests.length === 0 && (
                  <p className="mt-2 text-xs text-red-600">
                    No guests are available. Create a
                    guest first.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Room
                </label>

                <select
                  value={form.roomId ?? ""}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      roomId: event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900"
                >
                  <option value="">
                    No room assigned
                  </option>

                  {rooms.map((room) => (
                    <option
                      key={room.id}
                      value={room.id}
                    >
                      Room {room.number} —{" "}
                      {room.roomType.name}
                    </option>
                  ))}
                </select>

                <p className="mt-2 text-xs text-gray-500">
                  The system will check for double
                  bookings when you save.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Check-in Date *
                </label>

                <input
                  type="date"
                  required
                  value={form.checkInDate}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      checkInDate:
                        event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Check-out Date *
                </label>

                <input
                  type="date"
                  required
                  value={form.checkOutDate}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      checkOutDate:
                        event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Adults *
                </label>

                <input
                  type="number"
                  min="1"
                  required
                  value={form.adults}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      adults: Number(
                        event.target.value
                      ),
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Children
                </label>

                <input
                  type="number"
                  min="0"
                  value={form.children}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      children: Number(
                        event.target.value
                      ),
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Status
                </label>

                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      status:
                        event.target
                          .value as ReservationStatus,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900"
                >
                  <option value="PENDING">
                    Pending
                  </option>

                  <option value="CONFIRMED">
                    Confirmed
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Notes
              </label>

              <textarea
                rows={4}
                value={form.notes}
                onChange={(event) =>
                  setForm({
                    ...form,
                    notes: event.target.value,
                  })
                }
                placeholder="Special requests or reservation notes..."
                className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-900"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingReservation
                    ? "Update Reservation"
                    : "Create Reservation"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function InHouseGuests() {
  const [stays, setStays] = useState<Stay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadStays() {
    try {
      setLoading(true);
      setError("");

      const data = await window.opada.stays.list();

      setStays(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load in-house guests."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStays();
  }, []);

  function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-NG", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function formatTime(value: string) {
    return new Date(value).toLocaleTimeString("en-NG", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-slate-500">
          Loading in-house guests...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">
            In-House Guests
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Guests currently staying at the hotel.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Active Stays
          </p>

          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {stays.length}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {stays.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <h3 className="text-lg font-semibold text-slate-900">
            No in-house guests
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            There are currently no active guest stays.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Guest
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Room
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Check-in
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Expected Checkout
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Guests
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Action
                </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {stays.map((stay) => (
                  <tr
                    key={stay.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-slate-900">
                          {stay.guest.firstName}{" "}
                          {stay.guest.lastName}
                        </p>

                        {stay.guest.phone && (
                          <p className="mt-1 text-xs text-slate-500">
                            {stay.guest.phone}
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-900">
                        Room {stay.room.number}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {stay.room.roomType.name}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-700">
                        {formatDate(stay.checkInAt)}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {formatTime(stay.checkInAt)}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-700">
                        {formatDate(stay.expectedOutAt)}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-700">
                        {stay.adults} Adult
                        {stay.adults !== 1 ? "s" : ""}
                      </p>

                      {stay.children > 0 && (
                        <p className="mt-1 text-xs text-slate-500">
                          {stay.children} Child
                          {stay.children !== 1 ? "ren" : ""}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        Active
                      </span>
                    </td>

                    <td className="px-6 py-4">
  <button
    type="button"
    onClick={async () => {
      const confirmed = window.confirm(
        `Check out ${stay.guest.firstName} ${stay.guest.lastName} from Room ${stay.room.number}?`
      );

      if (!confirmed) {
        return;
      }

      try {
        await window.opada.stays.checkOut(stay.id);

        await loadStays();
      } catch (error) {
        alert(
          error instanceof Error
            ? error.message
            : "Unable to check out guest."
        );
      }
    }}
    className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
  >
    Check Out
  </button>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function FrontDeskOverview({
  onRoomTypes,
  onRooms,
}: {
  onRoomTypes: () => void;
  onRooms: () => void;
}) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadRooms() {
    try {
      setLoading(true);
      setError("");

      const data = await window.opada.rooms.list();

      setRooms(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load room information."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRooms();
  }, []);

  const totalRooms = rooms.length;

  const availableRooms = rooms.filter(
    (room) => room.status === "AVAILABLE"
  ).length;

  const occupiedRooms = rooms.filter(
    (room) => room.status === "OCCUPIED"
  ).length;

  const reservedRooms = rooms.filter(
    (room) => room.status === "RESERVED"
  ).length;

  const cleaningRooms = rooms.filter(
    (room) => room.status === "CLEANING"
  ).length;

  const maintenanceRooms = rooms.filter(
    (room) =>
      room.status === "MAINTENANCE" ||
      room.status === "OUT_OF_ORDER"
  ).length;

  return (
    <div>
      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Rooms"
          value={loading ? "..." : String(totalRooms)}
          description="Configured rooms"
          icon="⌂"
        />

        <StatCard
          title="Available"
          value={loading ? "..." : String(availableRooms)}
          description="Ready for guests"
          icon="✓"
        />

        <StatCard
          title="Occupied"
          value={loading ? "..." : String(occupiedRooms)}
          description="Currently occupied"
          icon="●"
        />

        <StatCard
          title="Reserved"
          value={loading ? "..." : String(reservedRooms)}
          description="Reserved for guests"
          icon="▣"
        />
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <StatCard
          title="Cleaning"
          value={loading ? "..." : String(cleaningRooms)}
          description="Rooms being prepared"
          icon="↻"
        />

        <StatCard
          title="Maintenance"
          value={loading ? "..." : String(maintenanceRooms)}
          description="Maintenance or out of order"
          icon="⚙"
        />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <button
          type="button"
          onClick={onRoomTypes}
          className="rounded-xl border border-slate-200 bg-white p-6 text-left transition hover:border-slate-300 hover:shadow-sm"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-lg">
            ⌂
          </div>

          <h2 className="mt-4 font-semibold text-slate-900">
            Room Types
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Configure room categories, prices and guest capacity.
          </p>

          <p className="mt-4 text-sm font-medium text-slate-900">
            Manage Room Types →
          </p>
        </button>

        <button
          type="button"
          onClick={onRooms}
          className="rounded-xl border border-slate-200 bg-white p-6 text-left transition hover:border-slate-300 hover:shadow-sm"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-lg">
            ▣
          </div>

          <h2 className="mt-4 font-semibold text-slate-900">
            Rooms
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Add and manage individual hotel rooms, room status and pricing.
          </p>

          <p className="mt-4 text-sm font-medium text-slate-900">
            Manage Rooms →
          </p>
        </button>
      </div>
    </div>
  );
}

function Guests() {
  const [guests, setGuests] = useState<Guest[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<GuestFormData>({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    address: "",
    nationality: "",
    idType: "",
    idNumber: "",
    dateOfBirth: "",
    notes: "",
  });

  async function loadGuests() {
    try {
      setLoading(true);
      setMessage("");

      const data = await window.opada.guests.list();

      setGuests(data);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load guests."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGuests();
  }, []);

  function resetForm() {
    setEditingId(null);

    setForm({
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      address: "",
      nationality: "",
      idType: "",
      idNumber: "",
      dateOfBirth: "",
      notes: "",
    });
  }

  function editGuest(guest: Guest) {
    setEditingId(guest.id);

    setForm({
      firstName: guest.firstName,
      lastName: guest.lastName,
      phone: guest.phone || "",
      email: guest.email || "",
      address: guest.address || "",
      nationality: guest.nationality || "",
      idType: guest.idType || "",
      idNumber: guest.idNumber || "",
      dateOfBirth: guest.dateOfBirth
        ? guest.dateOfBirth.substring(0, 10)
        : "",
      notes: guest.notes || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!form.firstName.trim()) {
      setMessage("First name is required.");
      return;
    }

    if (!form.lastName.trim()) {
      setMessage("Last name is required.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      if (editingId) {
        await window.opada.guests.update({
          id: editingId,
          ...form,
        });

        setMessage("Guest updated successfully.");
      } else {
        await window.opada.guests.create(form);

        setMessage("Guest created successfully.");
      }

      resetForm();

      await loadGuests();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save guest."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteGuest(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this guest?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");

      await window.opada.guests.delete(id);

      setGuests(
        await window.opada.guests.list()
      );

      setMessage("Guest deleted successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete guest."
      );
    }
  }

  const filteredGuests = guests.filter((guest) => {
    const searchTerm = search.trim().toLowerCase();

    if (!searchTerm) {
      return true;
    }

    const fullName =
      `${guest.firstName} ${guest.lastName}`.toLowerCase();

    return (
      fullName.includes(searchTerm) ||
      (guest.phone || "")
        .toLowerCase()
        .includes(searchTerm) ||
      (guest.email || "")
        .toLowerCase()
        .includes(searchTerm) ||
      (guest.idNumber || "")
        .toLowerCase()
        .includes(searchTerm)
    );
  });

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-medium text-slate-500">
          Front Desk
        </p>

        <h2 className="mt-1 text-xl font-bold text-slate-900">
          Guests
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Register and manage guest information for reservations
          and hotel stays.
        </p>
      </div>

      {message && (
        <div className="mb-6 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          {message}
        </div>
      )}

      <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h3 className="font-semibold text-slate-900">
            {editingId ? "Edit Guest" : "Register Guest"}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Enter the guest's personal, contact and
            identification information.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              First Name *
            </label>

            <input
              value={form.firstName}
              onChange={(event) =>
                setForm({
                  ...form,
                  firstName: event.target.value,
                })
              }
              placeholder="e.g. Mohammed"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Last Name *
            </label>

            <input
              value={form.lastName}
              onChange={(event) =>
                setForm({
                  ...form,
                  lastName: event.target.value,
                })
              }
              placeholder="e.g. Yahaya"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Phone
            </label>

            <input
              type="tel"
              value={form.phone || ""}
              onChange={(event) =>
                setForm({
                  ...form,
                  phone: event.target.value,
                })
              }
              placeholder="e.g. 08012345678"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Email
            </label>

            <input
              type="email"
              value={form.email || ""}
              onChange={(event) =>
                setForm({
                  ...form,
                  email: event.target.value,
                })
              }
              placeholder="guest@example.com"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Nationality
            </label>

            <input
              value={form.nationality || ""}
              onChange={(event) =>
                setForm({
                  ...form,
                  nationality: event.target.value,
                })
              }
              placeholder="e.g. Nigerian"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Date of Birth
            </label>

            <input
              type="date"
              value={form.dateOfBirth || ""}
              onChange={(event) =>
                setForm({
                  ...form,
                  dateOfBirth: event.target.value,
                })
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              ID Type
            </label>

            <select
              value={form.idType || ""}
              onChange={(event) =>
                setForm({
                  ...form,
                  idType: event.target.value,
                })
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-slate-400"
            >
              <option value="">Select ID type</option>
              <option value="NATIONAL_ID">
                National ID
              </option>
              <option value="PASSPORT">
                Passport
              </option>
              <option value="DRIVERS_LICENSE">
                Driver's License
              </option>
              <option value="VOTERS_CARD">
                Voter's Card
              </option>
              <option value="OTHER">
                Other
              </option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              ID Number
            </label>

            <input
              value={form.idNumber || ""}
              onChange={(event) =>
                setForm({
                  ...form,
                  idNumber: event.target.value,
                })
              }
              placeholder="Identification number"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
            />
          </div>

          <div className="md:col-span-2 xl:col-span-3">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Address
            </label>

            <input
              value={form.address || ""}
              onChange={(event) =>
                setForm({
                  ...form,
                  address: event.target.value,
                })
              }
              placeholder="Guest residential or business address"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
            />
          </div>

          <div className="md:col-span-2 xl:col-span-3">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Notes
            </label>

            <textarea
              value={form.notes || ""}
              onChange={(event) =>
                setForm({
                  ...form,
                  notes: event.target.value,
                })
              }
              rows={3}
              placeholder="Additional guest information..."
              className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
            />
          </div>

          <div className="flex items-end gap-2 md:col-span-2 xl:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Guest"
                  : "Register Guest"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="font-semibold text-slate-900">
              Guest List
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {guests.length} guest
              {guests.length === 1 ? "" : "s"} registered.
            </p>
          </div>

          <div className="w-full md:w-80">
            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search name, phone, email or ID..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading guests...
          </div>
        ) : filteredGuests.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-500">
              {guests.length === 0
                ? "No guests have been registered yet."
                : "No guests match your search."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-3">
                    Guest
                  </th>

                  <th className="px-6 py-3">
                    Phone
                  </th>

                  <th className="px-6 py-3">
                    Email
                  </th>

                  <th className="px-6 py-3">
                    Nationality
                  </th>

                  <th className="px-6 py-3">
                    Identification
                  </th>

                  <th className="px-6 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredGuests.map((guest) => (
                  <tr
                    key={guest.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">
                        {guest.firstName}{" "}
                        {guest.lastName}
                      </div>

                      <div className="mt-1 text-xs text-slate-400">
                        Registered{" "}
                        {new Date(
                          guest.createdAt
                        ).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {guest.phone || "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {guest.email || "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {guest.nationality || "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {guest.idType && guest.idNumber ? (
                        <div>
                          <div className="font-medium text-slate-700">
                            {guest.idType.replaceAll(
                              "_",
                              " "
                            )}
                          </div>

                          <div className="text-xs text-slate-500">
                            {guest.idNumber}
                          </div>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            editGuest(guest)
                          }
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            deleteGuest(guest.id)
                          }
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function RoomTypes() {
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<RoomTypeFormData>({
    name: "",
    description: "",
    capacity: 1,
    price: 0,
  });

  useEffect(() => {
    loadRoomTypes();
  }, []);

  async function loadRoomTypes() {
    try {
      setLoading(true);

      const data = await window.opada.roomTypes.list();

      setRoomTypes(data);
    } catch (error) {
      console.error(error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load room types."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm({
      name: "",
      description: "",
      capacity: 1,
      price: 0,
    });

    setEditingId(null);
    setMessage("");
  }

  function editRoomType(roomType: RoomType) {
    setForm({
      name: roomType.name,
      description: roomType.description || "",
      capacity: roomType.capacity,
      price: roomType.price,
    });

    setEditingId(roomType.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function saveRoomType() {
    if (!form.name.trim()) {
      setMessage("Room type name is required.");
      return;
    }

    if (form.capacity < 1) {
      setMessage("Capacity must be at least 1.");
      return;
    }

    if (form.price < 0) {
      setMessage("Room price cannot be negative.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      if (editingId) {
        await window.opada.roomTypes.update({
          id: editingId,
          ...form,
        });

        setMessage("Room type updated successfully.");
      } else {
        await window.opada.roomTypes.create(form);

        setMessage("Room type created successfully.");
      }

      resetForm();
      await loadRoomTypes();
    } catch (error) {
      console.error(error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save room type."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteRoomType(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this room type?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");

      await window.opada.roomTypes.delete(id);

      setMessage("Room type deleted successfully.");

      await loadRoomTypes();
    } catch (error) {
      console.error(error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete room type."
      );
    }
  }

  return (
    <div>
      {/* FORM */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                {editingId
                  ? "Edit Room Type"
                  : "Add Room Type"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Define room categories, pricing and guest capacity.
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-5 p-6 md:grid-cols-2">
          <FormField
            label="Room Type Name"
            required
            value={form.name}
            onChange={(value) =>
              setForm((current) => ({
                ...current,
                name: value,
              }))
            }
            placeholder="e.g. Standard Room"
          />

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Price per Night
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  price: Number(event.target.value),
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              placeholder="50000"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Guest Capacity
            </label>

            <input
              type="number"
              min="1"
              step="1"
              value={form.capacity}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  capacity: Number(event.target.value),
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              placeholder="2"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Description
            </label>

            <input
              type="text"
              value={form.description || ""}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              placeholder="Brief description"
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-5">
          <div>
            {message && (
              <p
                className={`text-sm ${
                  message.includes("successfully")
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {message}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={saveRoomType}
            disabled={saving}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Room Type"
                : "Add Room Type"}
          </button>
        </div>
      </div>

      {/* LIST */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-semibold text-slate-900">
            Room Types
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {roomTypes.length} room type
            {roomTypes.length === 1 ? "" : "s"} configured.
          </p>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading room types...
          </div>
        ) : roomTypes.length === 0 ? (
          <div className="p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-lg">
              ⌂
            </div>

            <h3 className="mt-4 font-medium text-slate-900">
              No room types yet
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Create your first room type above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left">
                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Room Type
                  </th>

                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Capacity
                  </th>

                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Price / Night
                  </th>

                  <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Description
                  </th>

                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {roomTypes.map((roomType) => (
                  <tr
                    key={roomType.id}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-900">
                        {roomType.name}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {roomType.capacity} guest
                      {roomType.capacity === 1 ? "" : "s"}
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-slate-900">
                      ₦{roomType.price.toLocaleString()}
                    </td>

                    <td className="max-w-xs truncate px-6 py-4 text-sm text-slate-500">
                      {roomType.description || "—"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            editRoomType(roomType)
                          }
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            deleteRoomType(roomType.id)
                          }
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Rooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<RoomFormData>({
    roomTypeId: "",
    number: "",
    floor: "",
    status: "AVAILABLE",
    price: null,
    notes: "",
  });

  async function loadData() {
    try {
      setLoading(true);
      setMessage("");

      const [roomData, roomTypeData] = await Promise.all([
        window.opada.rooms.list(),
        window.opada.roomTypes.list(),
      ]);

      setRooms(roomData);
      setRoomTypes(roomTypeData);

      if (
        !form.roomTypeId &&
        roomTypeData.length > 0
      ) {
        setForm((current) => ({
          ...current,
          roomTypeId: roomTypeData[0].id,
        }));
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load rooms."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setEditingId(null);

    setForm({
      roomTypeId: roomTypes[0]?.id || "",
      number: "",
      floor: "",
      status: "AVAILABLE",
      price: null,
      notes: "",
    });
  }

  function editRoom(room: Room) {
    setEditingId(room.id);

    setForm({
      roomTypeId: room.roomTypeId,
      number: room.number,
      floor: room.floor || "",
      status: room.status,
      price: room.price,
      notes: room.notes || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!form.roomTypeId) {
      setMessage("Please select a room type.");
      return;
    }

    if (!form.number.trim()) {
      setMessage("Room number is required.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      if (editingId) {
        await window.opada.rooms.update({
          id: editingId,
          ...form,
        });

        setMessage("Room updated successfully.");
      } else {
        await window.opada.rooms.create(form);

        setMessage("Room created successfully.");
      }

      resetForm();

      const updatedRooms =
        await window.opada.rooms.list();

      setRooms(updatedRooms);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save room."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteRoom(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this room?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");

      await window.opada.rooms.delete(id);

      setRooms(await window.opada.rooms.list());

      setMessage("Room deleted successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete room."
      );
    }
  }

  function formatPrice(value: number | null) {
    if (value === null) {
      return "Room Type Price";
    }

    return `₦${value.toLocaleString()}`;
  }

  function getStatusLabel(status: string) {
    return status
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
  }

  function getStatusClass(status: string) {
    switch (status) {
      case "AVAILABLE":
        return "bg-emerald-50 text-emerald-700";

      case "OCCUPIED":
        return "bg-blue-50 text-blue-700";

      case "RESERVED":
        return "bg-amber-50 text-amber-700";

      case "CLEANING":
        return "bg-purple-50 text-purple-700";

      case "MAINTENANCE":
        return "bg-orange-50 text-orange-700";

      case "OUT_OF_ORDER":
        return "bg-red-50 text-red-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  }

  const displayedPrice = form.price;

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-medium text-slate-500">
          Front Desk
        </p>

        <h2 className="mt-1 text-xl font-bold text-slate-900">
          Rooms
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Manage individual hotel rooms, room types,
          pricing and operational status.
        </p>
      </div>

      {message && (
        <div className="mb-6 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          {message}
        </div>
      )}

      {roomTypes.length === 0 && !loading ? (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h3 className="font-semibold text-amber-900">
            No room types configured
          </h3>

          <p className="mt-1 text-sm text-amber-800">
            Create at least one room type before adding
            individual rooms.
          </p>
        </div>
      ) : (
        <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h3 className="font-semibold text-slate-900">
              {editingId ? "Edit Room" : "Add Room"}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Configure the physical room and its current
              operational status.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Room Number
              </label>

              <input
                value={form.number}
                onChange={(event) =>
                  setForm({
                    ...form,
                    number: event.target.value,
                  })
                }
                placeholder="e.g. 101"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Room Type
              </label>

              <select
                value={form.roomTypeId}
                onChange={(event) =>
                  setForm({
                    ...form,
                    roomTypeId: event.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-slate-400"
              >
                <option value="">
                  Select room type
                </option>

                {roomTypes.map((roomType) => (
                  <option
                    key={roomType.id}
                    value={roomType.id}
                  >
                    {roomType.name} — ₦
                    {roomType.price.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Floor
              </label>

              <input
                value={form.floor || ""}
                onChange={(event) =>
                  setForm({
                    ...form,
                    floor: event.target.value,
                  })
                }
                placeholder="e.g. Ground Floor"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Status
              </label>

              <select
                value={form.status || "AVAILABLE"}
                onChange={(event) =>
                  setForm({
                    ...form,
                    status: event.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-slate-400"
              >
                <option value="AVAILABLE">
                  Available
                </option>

                <option value="OCCUPIED">
                  Occupied
                </option>

                <option value="RESERVED">
                  Reserved
                </option>

                <option value="CLEANING">
                  Cleaning
                </option>

                <option value="MAINTENANCE">
                  Maintenance
                </option>

                <option value="OUT_OF_ORDER">
                  Out of Order
                </option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Custom Room Price
              </label>

              <input
                type="number"
                min="0"
                value={
                  displayedPrice === null ||
                  displayedPrice === undefined
                    ? ""
                    : displayedPrice
                }
                onChange={(event) =>
                  setForm({
                    ...form,
                    price:
                      event.target.value === ""
                        ? null
                        : Number(event.target.value),
                  })
                }
                placeholder="Leave blank to use room type price"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Notes
              </label>

              <input
                value={form.notes || ""}
                onChange={(event) =>
                  setForm({
                    ...form,
                    notes: event.target.value,
                  })
                }
                placeholder="Optional notes"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-400"
              />
            </div>

            <div className="flex items-end gap-2 xl:col-span-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Room"
                    : "Add Room"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="font-semibold text-slate-900">
            Room List
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {rooms.length} room
            {rooms.length === 1 ? "" : "s"} configured.
          </p>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading rooms...
          </div>
        ) : rooms.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No rooms have been added yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-3">
                    Room
                  </th>

                  <th className="px-6 py-3">
                    Room Type
                  </th>

                  <th className="px-6 py-3">
                    Floor
                  </th>

                  <th className="px-6 py-3">
                    Status
                  </th>

                  <th className="px-6 py-3">
                    Price
                  </th>

                  <th className="px-6 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {rooms.map((room) => (
                  <tr
                    key={room.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {room.number}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {room.roomTypeName}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {room.floor || "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(
                          room.status
                        )}`}
                      >
                        {getStatusLabel(room.status)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {formatPrice(
                        room.price ??
                          room.roomTypePrice
                      )}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            editRoom(room)
                          }
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            deleteRoom(room.id)
                          }
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
export default App;