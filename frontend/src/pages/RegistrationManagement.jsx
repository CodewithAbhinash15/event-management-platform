
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../api/axios";

function RegistrationManagement() {
  const { eventId } = useParams();

  const [registrations, setRegistrations] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    confirmed: 0,
    cancelled: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch registrations
  const fetchRegistrations = async () => {
    try {
      const response = await API.get(
        `/registration-management/${eventId}`
      );

      setRegistrations(response.data.registrations || []);

      setStatistics(
        response.data.statistics || {
          total: 0,
          confirmed: 0,
          cancelled: 0,
        }
      );

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to fetch registrations"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, [eventId]);

  // Cancel registration
  const handleCancel = async (registrationId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this registration?"
    );

    if (!confirmCancel) return;

    try {
      await API.patch(
        `/registration-management/${eventId}/${registrationId}/cancel`
      );

      alert("Registration cancelled successfully!");

      await fetchRegistrations();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to cancel registration"
      );
    }
  };

  // Export participants to CSV
  const handleExportCSV = async () => {
    try {
      const response = await API.get(
        `/registration-management/${eventId}/export`,
        {
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type: "text/csv;charset=utf-8;",
      });

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "event-participants.csv";

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

    } catch (err) {
      console.error("CSV Export Error:", err);
      alert("Unable to export participants. Please try again.");
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading registrations...
      </div>
    );
  }

  return (
    <div className="registration-management">

      {/* Header */}
      <div className="registration-management-header">
        <div>
          <h1>Registration Management</h1>
          <p>Manage your event participants.</p>
        </div>

        <Link
          to="/dashboard"
          className="back-dashboard-link"
        >
          Back to Dashboard
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <p className="error-message">
          {error}
        </p>
      )}

      {/* Statistics */}
      <div className="registration-stats">

        <div className="registration-stat-card">
          <h3>Total Registrations</h3>
          <h2>{statistics.total || 0}</h2>
        </div>

        <div className="registration-stat-card">
          <h3>Confirmed</h3>
          <h2>{statistics.confirmed || 0}</h2>
        </div>

        <div className="registration-stat-card">
          <h3>Cancelled</h3>
          <h2>{statistics.cancelled || 0}</h2>
        </div>

      </div>

      {/* Participants Table */}
      <div className="registration-table-container">

        <div className="participants-heading">
          <h2>Participants</h2>

          <button
            className="export-csv-btn"
            onClick={handleExportCSV}
            disabled={registrations.length === 0}
          >
            Export CSV
          </button>
        </div>

        <div className="registration-table-scroll">

          <table className="registration-table">

            <thead>
              <tr>
                <th>Participant</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Ticket</th>
                <th>Price</th>
                <th>Status</th>
                <th>Registered On</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {registrations.length === 0 ? (
                <tr>
                  <td colSpan="8">
                    No registrations found.
                  </td>
                </tr>
              ) : (
                registrations.map((registration) => (
                  <tr key={registration._id}>

                    <td>
                      {registration.participantName}
                    </td>

                    <td>
                      {registration.email}
                    </td>

                    <td>
                      {registration.phone}
                    </td>

                    <td>
                      {registration.ticket?.name ||
                        registration.ticketType ||
                        "-"}
                    </td>

                    <td>
                      {registration.ticket?.price != null
                        ? `₹${registration.ticket.price}`
                        : "-"}
                    </td>

                    <td>
                      <span
                        className={`registration-status ${registration.status}`}
                      >
                        {registration.status}
                      </span>
                    </td>

                    <td>
                      {new Date(
                        registration.createdAt
                      ).toLocaleDateString("en-IN")}
                    </td>

                    <td>
                      {registration.status === "confirmed" ? (
                        <button
                          className="cancel-registration-btn"
                          onClick={() =>
                            handleCancel(registration._id)
                          }
                        >
                          Cancel
                        </button>
                      ) : (
                        <span>Cancelled</span>
                      )}
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>
      </div>

    </div>
  );
}

export default RegistrationManagement;
