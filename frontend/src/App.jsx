import { useEffect, useMemo, useState } from "react";
import {
  createBooking,
  createProperty,
  fetchAvailableProperties,
  fetchBookingDocuments,
  fetchOwnerBookings,
  fetchOwnerPayments,
  fetchOwnerProperties,
  fetchTenantBookings,
  fetchTenantPayments,
  login,
  markPaymentAsPaid,
  register,
  schedulePayment,
  updateBookingStatus,
  updatePropertyAvailability,
  uploadDocument
} from "./api";

const STORAGE_KEY = "rentease_auth";

function getStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveAuth(auth) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
}

function clearAuth() {
  localStorage.removeItem(STORAGE_KEY);
}

function currency(amount) {
  const value = Number(amount || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

export default function App() {
  const [auth, setAuth] = useState(getStoredAuth());
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [authForm, setAuthForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "TENANT"
  });

  const token = auth?.token;
  const role = auth?.role;

  const [availableProperties, setAvailableProperties] = useState([]);
  const [myProperties, setMyProperties] = useState([]);
  const [tenantBookings, setTenantBookings] = useState([]);
  const [ownerBookings, setOwnerBookings] = useState([]);
  const [tenantPayments, setTenantPayments] = useState([]);
  const [ownerPayments, setOwnerPayments] = useState([]);

  const [propertyForm, setPropertyForm] = useState({
    title: "",
    description: "",
    address: "",
    monthlyRent: ""
  });

  const [bookingForm, setBookingForm] = useState({
    propertyId: "",
    message: ""
  });

  const [documentForm, setDocumentForm] = useState({
    bookingRequestId: "",
    fileName: "",
    fileType: "",
    fileUrl: ""
  });

  const [paymentScheduleForm, setPaymentScheduleForm] = useState({
    bookingRequestId: "",
    amount: "",
    dueDate: ""
  });

  const [payForm, setPayForm] = useState({
    paymentId: "",
    transactionReference: ""
  });

  const [documentsBookingId, setDocumentsBookingId] = useState("");
  const [bookingDocuments, setBookingDocuments] = useState([]);

  const summary = useMemo(() => {
    const listed = myProperties.length;
    const activeBookings = (role === "TENANT" ? tenantBookings : ownerBookings).filter(
      (b) => b.status === "APPROVED" || b.status === "PENDING"
    ).length;
    const paidCount = (role === "TENANT" ? tenantPayments : ownerPayments).filter(
      (p) => p.status === "PAID"
    ).length;

    return { listed, activeBookings, paidCount };
  }, [role, myProperties, tenantBookings, ownerBookings, tenantPayments, ownerPayments]);

  useEffect(() => {
    loadPublicData();
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }

    loadDashboardData();
  }, [token, role]);

  async function loadPublicData() {
    try {
      const properties = await fetchAvailableProperties(token);
      setAvailableProperties(properties);
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadDashboardData() {
    setLoading(true);
    setError("");

    try {
      const available = await fetchAvailableProperties(token);
      setAvailableProperties(available);

      if (role === "OWNER") {
        const [properties, bookings, payments] = await Promise.all([
          fetchOwnerProperties(token),
          fetchOwnerBookings(token),
          fetchOwnerPayments(token)
        ]);
        setMyProperties(properties);
        setOwnerBookings(bookings);
        setOwnerPayments(payments);
      }

      if (role === "TENANT") {
        const [bookings, payments] = await Promise.all([
          fetchTenantBookings(token),
          fetchTenantPayments(token)
        ]);
        setTenantBookings(bookings);
        setTenantPayments(payments);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      const payload =
        mode === "login"
          ? { email: authForm.email, password: authForm.password }
          : {
              fullName: authForm.fullName,
              email: authForm.email,
              password: authForm.password,
              role: authForm.role
            };

      const response = mode === "login" ? await login(payload) : await register(payload);

      setAuth(response);
      saveAuth(response);
      setNotice(`Welcome ${response.fullName}`);
      setAuthForm({ fullName: "", email: "", password: "", role: "TENANT" });
    } catch (err) {
      setError(err.message);
    }
  }

  function logout() {
    clearAuth();
    setAuth(null);
    setMyProperties([]);
    setTenantBookings([]);
    setOwnerBookings([]);
    setTenantPayments([]);
    setOwnerPayments([]);
    setBookingDocuments([]);
    setNotice("Signed out successfully");
    setError("");
  }

  async function handleCreateProperty(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      await createProperty(
        {
          ...propertyForm,
          monthlyRent: Number(propertyForm.monthlyRent)
        },
        token
      );
      setNotice("Property listed");
      setPropertyForm({ title: "", description: "", address: "", monthlyRent: "" });
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleBookingRequest(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      await createBooking(
        {
          propertyId: Number(bookingForm.propertyId),
          message: bookingForm.message
        },
        token
      );
      setNotice("Booking request submitted");
      setBookingForm({ propertyId: "", message: "" });
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUploadDocument(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      await uploadDocument(
        {
          bookingRequestId: Number(documentForm.bookingRequestId),
          fileName: documentForm.fileName,
          fileType: documentForm.fileType,
          fileUrl: documentForm.fileUrl
        },
        token
      );
      setNotice("Document metadata uploaded");
      setDocumentForm({ bookingRequestId: "", fileName: "", fileType: "", fileUrl: "" });
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleViewDocuments(event) {
    event.preventDefault();
    setError("");

    try {
      const list = await fetchBookingDocuments(Number(documentsBookingId), token);
      setBookingDocuments(list);
      setNotice(`Loaded ${list.length} documents`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePaymentSchedule(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      await schedulePayment(
        {
          bookingRequestId: Number(paymentScheduleForm.bookingRequestId),
          amount: Number(paymentScheduleForm.amount),
          dueDate: paymentScheduleForm.dueDate
        },
        token
      );
      setNotice("Payment scheduled");
      setPaymentScheduleForm({ bookingRequestId: "", amount: "", dueDate: "" });
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePay(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      await markPaymentAsPaid(Number(payForm.paymentId), payForm.transactionReference, token);
      setNotice("Payment marked as paid");
      setPayForm({ paymentId: "", transactionReference: "" });
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleBookingStatus(bookingId, status) {
    setError("");
    setNotice("");
    try {
      await updateBookingStatus(bookingId, status, token);
      setNotice(`Booking ${status.toLowerCase()}`);
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePropertyAvailability(propertyId, available) {
    setError("");
    setNotice("");
    try {
      await updatePropertyAvailability(propertyId, available, token);
      setNotice(`Property marked as ${available ? "available" : "unavailable"}`);
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page-shell">
      <div className="glow glow-a" />
      <div className="glow glow-b" />

      <header className="topbar reveal">
        <div>
          <p className="eyebrow">Rental Property Management System</p>
          <h1>RentEase Control Deck</h1>
        </div>
        <div className="topbar-actions">
          <button className="ghost" onClick={loadDashboardData} disabled={!token || loading}>
            Refresh
          </button>
          {token && (
            <button className="ghost" onClick={logout}>
              Logout
            </button>
          )}
        </div>
      </header>

      {notice && <div className="alert success reveal">{notice}</div>}
      {error && <div className="alert error reveal">{error}</div>}

      {!token && (
        <section className="panel auth-panel reveal">
          <div className="auth-toggle">
            <button
              className={mode === "login" ? "active" : ""}
              onClick={() => setMode("login")}
              type="button"
            >
              Login
            </button>
            <button
              className={mode === "register" ? "active" : ""}
              onClick={() => setMode("register")}
              type="button"
            >
              Register
            </button>
          </div>

          <form className="form-grid" onSubmit={handleAuthSubmit}>
            {mode === "register" && (
              <label>
                Full Name
                <input
                  value={authForm.fullName}
                  onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                  required
                />
              </label>
            )}

            <label>
              Email
              <input
                type="email"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                required
              />
            </label>

            {mode === "register" && (
              <label>
                Role
                <select
                  value={authForm.role}
                  onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}
                >
                  <option value="TENANT">Tenant</option>
                  <option value="OWNER">Owner</option>
                </select>
              </label>
            )}

            <button className="primary" type="submit">
              {mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>
        </section>
      )}

      {token && (
        <>
          <section className="metrics reveal">
            <article className="metric-card stagger-1">
              <p>{role === "OWNER" ? "Listed Properties" : "Visible Properties"}</p>
              <h2>{role === "OWNER" ? summary.listed : availableProperties.length}</h2>
            </article>
            <article className="metric-card stagger-2">
              <p>Active Bookings</p>
              <h2>{summary.activeBookings}</h2>
            </article>
            <article className="metric-card stagger-3">
              <p>Payments Settled</p>
              <h2>{summary.paidCount}</h2>
            </article>
          </section>

          <section className="panel reveal">
            <h3>Available Properties</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Address</th>
                    <th>Rent</th>
                    <th>Owner</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {availableProperties.map((property) => (
                    <tr key={property.id}>
                      <td>{property.title}</td>
                      <td>{property.address}</td>
                      <td>{currency(property.monthlyRent)}</td>
                      <td>{property.ownerName}</td>
                      <td>{property.available ? "Available" : "Unavailable"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {role === "OWNER" && (
            <>
              <section className="split reveal">
                <div className="panel">
                  <h3>List New Property</h3>
                  <form className="form-grid" onSubmit={handleCreateProperty}>
                    <label>
                      Title
                      <input
                        value={propertyForm.title}
                        onChange={(e) => setPropertyForm({ ...propertyForm, title: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      Description
                      <textarea
                        value={propertyForm.description}
                        onChange={(e) =>
                          setPropertyForm({ ...propertyForm, description: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Address
                      <input
                        value={propertyForm.address}
                        onChange={(e) => setPropertyForm({ ...propertyForm, address: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      Monthly Rent
                      <input
                        type="number"
                        min="1"
                        value={propertyForm.monthlyRent}
                        onChange={(e) =>
                          setPropertyForm({ ...propertyForm, monthlyRent: e.target.value })
                        }
                        required
                      />
                    </label>
                    <button className="primary" type="submit">
                      Publish Property
                    </button>
                  </form>
                </div>

                <div className="panel">
                  <h3>Manage Availability</h3>
                  <ul className="stack-list">
                    {myProperties.map((property) => (
                      <li key={property.id}>
                        <div>
                          <strong>{property.title}</strong>
                          <p>{property.address}</p>
                        </div>
                        <button
                          className="ghost"
                          onClick={() =>
                            handlePropertyAvailability(property.id, !property.available)
                          }
                        >
                          {property.available ? "Set Unavailable" : "Set Available"}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <section className="split reveal">
                <div className="panel">
                  <h3>Owner Booking Queue</h3>
                  <ul className="stack-list">
                    {ownerBookings.map((booking) => (
                      <li key={booking.id}>
                        <div>
                          <strong>{booking.propertyTitle}</strong>
                          <p>
                            Tenant: {booking.tenantName} | Status: {booking.status}
                          </p>
                        </div>
                        <div className="button-row">
                          <button
                            className="ghost"
                            onClick={() => handleBookingStatus(booking.id, "APPROVED")}
                          >
                            Approve
                          </button>
                          <button
                            className="ghost"
                            onClick={() => handleBookingStatus(booking.id, "REJECTED")}
                          >
                            Reject
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="panel">
                  <h3>Schedule Rent Payment</h3>
                  <form className="form-grid" onSubmit={handlePaymentSchedule}>
                    <label>
                      Booking Request ID
                      <input
                        type="number"
                        value={paymentScheduleForm.bookingRequestId}
                        onChange={(e) =>
                          setPaymentScheduleForm({
                            ...paymentScheduleForm,
                            bookingRequestId: e.target.value
                          })
                        }
                        required
                      />
                    </label>
                    <label>
                      Amount
                      <input
                        type="number"
                        min="1"
                        value={paymentScheduleForm.amount}
                        onChange={(e) =>
                          setPaymentScheduleForm({ ...paymentScheduleForm, amount: e.target.value })
                        }
                        required
                      />
                    </label>
                    <label>
                      Due Date
                      <input
                        type="date"
                        value={paymentScheduleForm.dueDate}
                        onChange={(e) =>
                          setPaymentScheduleForm({ ...paymentScheduleForm, dueDate: e.target.value })
                        }
                        required
                      />
                    </label>
                    <button className="primary" type="submit">
                      Schedule
                    </button>
                  </form>
                </div>
              </section>

              <section className="panel reveal">
                <h3>Owner Payment Tracker</h3>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Booking ID</th>
                        <th>Amount</th>
                        <th>Due Date</th>
                        <th>Status</th>
                        <th>Reference</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ownerPayments.map((payment) => (
                        <tr key={payment.id}>
                          <td>{payment.id}</td>
                          <td>{payment.bookingRequestId}</td>
                          <td>{currency(payment.amount)}</td>
                          <td>{payment.dueDate}</td>
                          <td>{payment.status}</td>
                          <td>{payment.transactionReference || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {role === "TENANT" && (
            <>
              <section className="split reveal">
                <div className="panel">
                  <h3>Create Booking Request</h3>
                  <form className="form-grid" onSubmit={handleBookingRequest}>
                    <label>
                      Property ID
                      <input
                        type="number"
                        value={bookingForm.propertyId}
                        onChange={(e) => setBookingForm({ ...bookingForm, propertyId: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      Message
                      <textarea
                        value={bookingForm.message}
                        onChange={(e) => setBookingForm({ ...bookingForm, message: e.target.value })}
                      />
                    </label>
                    <button className="primary" type="submit">
                      Request Booking
                    </button>
                  </form>
                </div>

                <div className="panel">
                  <h3>Upload Document Metadata</h3>
                  <form className="form-grid" onSubmit={handleUploadDocument}>
                    <label>
                      Booking Request ID
                      <input
                        type="number"
                        value={documentForm.bookingRequestId}
                        onChange={(e) =>
                          setDocumentForm({ ...documentForm, bookingRequestId: e.target.value })
                        }
                        required
                      />
                    </label>
                    <label>
                      File Name
                      <input
                        value={documentForm.fileName}
                        onChange={(e) => setDocumentForm({ ...documentForm, fileName: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      File Type
                      <input
                        value={documentForm.fileType}
                        onChange={(e) => setDocumentForm({ ...documentForm, fileType: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      File URL
                      <input
                        value={documentForm.fileUrl}
                        onChange={(e) => setDocumentForm({ ...documentForm, fileUrl: e.target.value })}
                        required
                      />
                    </label>
                    <button className="primary" type="submit">
                      Upload
                    </button>
                  </form>
                </div>
              </section>

              <section className="split reveal">
                <div className="panel">
                  <h3>My Bookings</h3>
                  <ul className="stack-list">
                    {tenantBookings.map((booking) => (
                      <li key={booking.id}>
                        <div>
                          <strong>{booking.propertyTitle}</strong>
                          <p>Status: {booking.status}</p>
                        </div>
                        <small>#{booking.id}</small>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="panel">
                  <h3>Find Booking Documents</h3>
                  <form className="form-grid" onSubmit={handleViewDocuments}>
                    <label>
                      Booking Request ID
                      <input
                        type="number"
                        value={documentsBookingId}
                        onChange={(e) => setDocumentsBookingId(e.target.value)}
                        required
                      />
                    </label>
                    <button className="primary" type="submit">
                      View Documents
                    </button>
                  </form>
                  <ul className="stack-list compact">
                    {bookingDocuments.map((doc) => (
                      <li key={doc.id}>
                        <div>
                          <strong>{doc.fileName}</strong>
                          <p>{doc.fileType}</p>
                        </div>
                        <a href={doc.fileUrl} target="_blank" rel="noreferrer">
                          Open
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <section className="split reveal">
                <div className="panel">
                  <h3>Pay Rent</h3>
                  <form className="form-grid" onSubmit={handlePay}>
                    <label>
                      Payment ID
                      <input
                        type="number"
                        value={payForm.paymentId}
                        onChange={(e) => setPayForm({ ...payForm, paymentId: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      Transaction Reference
                      <input
                        value={payForm.transactionReference}
                        onChange={(e) =>
                          setPayForm({ ...payForm, transactionReference: e.target.value })
                        }
                        required
                      />
                    </label>
                    <button className="primary" type="submit">
                      Mark Paid
                    </button>
                  </form>
                </div>

                <div className="panel">
                  <h3>My Payments</h3>
                  <ul className="stack-list">
                    {tenantPayments.map((payment) => (
                      <li key={payment.id}>
                        <div>
                          <strong>{currency(payment.amount)}</strong>
                          <p>
                            Due: {payment.dueDate} | Status: {payment.status}
                          </p>
                        </div>
                        <small>#{payment.id}</small>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
