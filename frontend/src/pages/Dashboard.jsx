
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";

function Dashboard() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [statistics, setStatistics] = useState({
    totalEvents: 0,
    publishedEvents: 0,
    draftEvents: 0,
    upcomingEvents: 0,
  });

  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedEventId, setCopiedEventId] = useState("");

  // Fetch Dashboard Data
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const savedOrganization = localStorage.getItem("organization");

    if (savedOrganization) {
      try {
        setOrganization(JSON.parse(savedOrganization));
      } catch {
        setOrganization(null);
      }
    }

    const fetchDashboardData = async () => {
      try {
        const [summaryResponse, eventsResponse] = await Promise.all([
          API.get("/dashboard/summary"),
          API.get("/events/my-events"),
        ]);

        const summaryData =
          summaryResponse.data.statistics || summaryResponse.data;

        setStatistics({
          totalEvents: summaryData.totalEvents || 0,
          publishedEvents: summaryData.publishedEvents || 0,
          draftEvents: summaryData.draftEvents || 0,
          upcomingEvents: summaryData.upcomingEvents || 0,
        });

        const eventData =
          eventsResponse.data.events || eventsResponse.data;

        setEvents(Array.isArray(eventData) ? eventData : []);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("organization");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.message ||
            "Unable to load dashboard data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  // Copy Participant Link
  const handleCopyParticipantLink = async (event) => {
    try {
      const publicLink = `${window.location.origin}/events/${event.landingPage.slug}`;

      await navigator.clipboard.writeText(publicLink);

      setCopiedEventId(event._id);

      setTimeout(() => {
        setCopiedEventId("");
      }, 2500);
    } catch (err) {
      alert("Unable to copy link. Please copy it from the browser address bar.");
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("organization");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div className="dashboard-container">

      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1>Event Management Dashboard</h1>
          <p>
            Welcome,{" "}
            {organization?.organizationName || "Organization"}
          </p>
        </div>

        <div className="dashboard-header-actions">
          <Link to="/create-event" className="create-event-btn">
            + Create Event
          </Link>

          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="dashboard-stats">
        <div className="dashboard-stat-card">
          <h3>Total Events</h3>
          <h2>{statistics.totalEvents}</h2>
        </div>

        <div className="dashboard-stat-card">
          <h3>Published Events</h3>
          <h2>{statistics.publishedEvents}</h2>
        </div>

        <div className="dashboard-stat-card">
          <h3>Draft Events</h3>
          <h2>{statistics.draftEvents}</h2>
        </div>

        <div className="dashboard-stat-card">
          <h3>Upcoming Events</h3>
          <h2>{statistics.upcomingEvents}</h2>
        </div>
      </div>

      {/* My Events */}
      <div className="dashboard-events-section">
        <div className="dashboard-section-header">
          <h2>My Events</h2>

          <Link to="/create-event">
            + Create New Event
          </Link>
        </div>

        {events.length === 0 ? (
          <div className="no-events">
            <h3>No events created yet</h3>
            <p>Create your first event to get started.</p>

            <Link
              to="/create-event"
              className="create-event-btn"
            >
              Create Your First Event
            </Link>
          </div>
        ) : (
          <div className="dashboard-events-grid">
            {events.map((event) => (
              <div
                className="dashboard-event-card"
                key={event._id}
              >
                <div className="dashboard-event-info">
                  <h3>{event.title}</h3>

                  <p>
                    {event.description ||
                      "No description available"}
                  </p>

                  <p>
                    <strong>Category:</strong>{" "}
                    {event.category || "Other"}
                  </p>

                  <p>
                    <strong>Location:</strong>{" "}
                    {event.location || "Online"}
                  </p>

                  <p>
                    <strong>Start Date:</strong>{" "}
                    {event.startDate
                      ? new Date(event.startDate).toLocaleDateString("en-IN")
                      : "Not specified"}
                  </p>

                  <p>
                    <strong>End Date:</strong>{" "}
                    {event.endDate
                      ? new Date(event.endDate).toLocaleDateString("en-IN")
                      : "Not specified"}
                  </p>

                  <span
                    className={`event-status ${
                      event.status || "draft"
                    }`}
                  >
                    {event.status || "draft"}
                  </span>
                </div>

                {/* Event Management and Participant Links */}
                <div className="dashboard-event-actions">
                  <Link to={`/landing-builder/${event._id}`}>
                    Landing Page Builder
                  </Link>

                  <Link to={`/form-builder/${event._id}`}>
                    Registration Form Builder
                  </Link>

                  <Link to={`/tickets/${event._id}`}>
                    Manage Tickets
                  </Link>

                  <Link to={`/registrations/${event._id}`}>
                    Manage Registrations
                  </Link>

                  {event.status === "published" &&
                    event.landingPage?.slug && (
                      <>
                        <Link
                          to={`/events/${event.landingPage.slug}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View Public Event
                        </Link>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyParticipantLink(event)
                          }
                          className="copy-participant-link-btn"
                        >
                          {copiedEventId === event._id
                            ? "Link Copied!"
                            : "Copy Participant Link"}
                        </button>
                      </>
                    )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
