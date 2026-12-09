
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api/axios";

function TicketManagement() {
  const { eventId } = useParams();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    capacity: "",
  });

  const loadTickets = async () => {
    try {
      const response = await API.get(`/tickets/${eventId}`);
      const data = response.data.tickets || response.data;
      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load tickets"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [eventId]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    setSaving(true);

    try {
      await API.post(`/tickets/${eventId}`, {
        ...form,
        price: Number(form.price),
        capacity: Number(form.capacity),
      });

      setMessage("Ticket created successfully!");

      setForm({
        name: "",
        description: "",
        price: "",
        capacity: "",
      });

      await loadTickets();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create ticket"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (ticket) => {
    const price = window.prompt("Enter new ticket price:", ticket.price);
    if (price === null) return;

    const capacity = window.prompt(
      "Enter new ticket capacity:",
      ticket.capacity
    );
    if (capacity === null) return;

    if (
      price.trim() === "" ||
      capacity.trim() === "" ||
      !Number.isFinite(Number(price)) ||
      !Number.isInteger(Number(capacity)) ||
      Number(price) < 0 ||
      Number(capacity) < ticket.sold ||
      Number(capacity) < 1
    ) {
      setError("Enter a valid price and capacity. Capacity cannot be below tickets sold.");
      return;
    }

    try {
      setError("");
      setMessage("");

      await API.patch(`/tickets/${eventId}/${ticket._id}`, {
        price: Number(price),
        capacity: Number(capacity),
      });

      setMessage("Ticket updated successfully!");
      await loadTickets();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update ticket"
      );
    }
  };

  if (loading) {
    return <p>Loading tickets...</p>;
  }

  return (
    <div className="ticket-management">
      <header className="ticket-header">
        <div>
          <h2>Ticket Management</h2>
          <p>Create and manage your event tickets.</p>
        </div>

        <Link to="/dashboard">← Dashboard</Link>
      </header>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <div className="ticket-layout">
        <form className="ticket-form" onSubmit={handleCreate}>
          <h3>Create New Ticket</h3>

          <label>Ticket Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Example: VIP"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Ticket description"
          />

          <label>Price (₹)</label>
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            min="0"
            required
          />

          <label>Ticket Capacity</label>
          <input
            type="number"
            name="capacity"
            value={form.capacity}
            onChange={handleChange}
            min="1"
            step="1"
            required
          />

          <button type="submit" disabled={saving}>
            {saving ? "Creating..." : "Create Ticket"}
          </button>
        </form>

        <div className="ticket-list">
          <h3>Available Ticket Categories</h3>

          {tickets.length === 0 ? (
            <p>No tickets created yet.</p>
          ) : (
            tickets.map((ticket) => (
              <div className="ticket-card" key={ticket._id}>
                <div className="ticket-card-header">
                  <h4>{ticket.name}</h4>
                  <span>
                    {ticket.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <p>{ticket.description}</p>

                <div className="ticket-details">
                  <div>
                    <strong>₹{ticket.price}</strong>
                    <small>Price</small>
                  </div>

                  <div>
                    <strong>{ticket.sold}</strong>
                    <small>Sold</small>
                  </div>

                  <div>
                    <strong>{ticket.capacity - ticket.sold}</strong>
                    <small>Available</small>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleUpdate(ticket)}
                >
                  Update Ticket
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default TicketManagement;
