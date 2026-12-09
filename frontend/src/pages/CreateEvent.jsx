
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";

function CreateEvent() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Technology",
    location: "",
    startDate: "",
    endDate: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (new Date(form.endDate) < new Date(form.startDate)) {
      setError("End date cannot be before start date.");
      return;
    }

    setLoading(true);

    try {
      await API.post("/events", form);
      alert("Event created successfully!");
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-event-page">
      <div className="create-event-card">
        <Link to="/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        <h1>Create New Event</h1>
        <p>Enter the details of your event.</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Event Title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Enter event title"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your event"
            rows="4"
          />

          <label>Category</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option>Technology</option>
            <option>Business</option>
            <option>Education</option>
            <option>Entertainment</option>
            <option>Workshop</option>
            <option>Other</option>
          </select>

          <label>Location</label>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="Enter event location or Online"
            required
          />

          <label>Start Date</label>
          <input
            type="datetime-local"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            required
          />

          <label>End Date</label>
          <input
            type="datetime-local"
            name="endDate"
            value={form.endDate}
            onChange={handleChange}
            min={form.startDate || undefined}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Creating Event..." : "Create Event"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateEvent;
