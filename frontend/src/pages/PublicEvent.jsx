
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api/axios";

function PublicEvent() {
  const { slug } = useParams();

  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const response = await API.get(`/public/events/${slug}`);
        const data = response.data.event || response.data;

        setEvent(data);

        // Fetch ticket categories for this event
        const ticketResponse = await API.get(
          `/public/events/${slug}/tickets`
        );

        setTickets(ticketResponse.data.tickets || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load event details"
        );
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [slug]);

  if (loading) return <p>Loading event...</p>;

  if (error) {
    return <div className="public-event-error">{error}</div>;
  }

  if (!event) return <p>Event not found.</p>;

  const sections = [...(event.landingPage?.sections || [])]
    .filter((section) => section.enabled)
    .sort((a, b) => a.order - b.order);

  return (
    <div
      className="public-event"
      style={{
        backgroundColor:
          event.landingPage?.theme?.backgroundColor || "#ffffff",
      }}
    >
      <header
        className="public-event-hero"
        style={{
          backgroundColor:
            event.landingPage?.theme?.primaryColor || "#2563eb",
        }}
      >
        <span>EVENT</span>

        <h1>
          {event.landingPage?.headline || event.title}
        </h1>

        <p>
          {event.landingPage?.subheading || event.description}
        </p>

        <div className="public-event-meta">
          <span>
            📍 {event.location}
          </span>

          <span>
            📅 {new Date(event.startDate).toLocaleDateString()}
          </span>
        </div>

        <Link
          to={`/events/${slug}/register`}
          className="register-event-button"
        >
          Register Now
        </Link>
      </header>

      <main className="public-event-content">
        {sections.map((section) => (
          <section
            className="public-event-section"
            key={section._id || section.type}
          >
            <h2>{section.title}</h2>
            <p>{section.content}</p>

            {section.image && (
              <img src={section.image} alt={section.title} />
            )}
          </section>
        ))}

        <section className="public-ticket-section">
          <h2>Available Tickets</h2>

          {tickets.length === 0 ? (
            <p>Ticket information is currently unavailable.</p>
          ) : (
            <div className="public-ticket-grid">
              {tickets.map((ticket) => (
                <div key={ticket._id} className="public-ticket-card">
                  <h3>{ticket.name}</h3>
                  <p>{ticket.description}</p>
                  <strong>₹{ticket.price}</strong>
                  <p>{ticket.available} tickets available</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="public-event-bottom">
          <h2>Join Us!</h2>
          <p>We look forward to seeing you at our event.</p>

          <Link to={`/events/${slug}/register`}>
            Complete Registration
          </Link>
        </div>
      </main>
    </div>
  );
}

export default PublicEvent;
