
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api/axios";

function ParticipantRegistration() {
  const { slug } = useParams();

  const [form, setForm] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [answers, setAnswers] = useState({});

  // Load registration form and available tickets
  useEffect(() => {
    const loadData = async () => {
      try {
        const [formResponse, ticketResponse] = await Promise.all([
          API.get(`/public/registration-forms/${slug}`),
          API.get(`/public/events/${slug}/tickets`),
        ]);

        const formData =
          formResponse.data.registrationForm || formResponse.data;

        const ticketData = ticketResponse.data.tickets || [];

        setForm(formData);
        setTickets(ticketData);

        const initialAnswers = {};

        (formData.fields || []).forEach((field) => {
          initialAnswers[field.name] =
            field.type === "checkbox" ? [] : "";
        });

        if (ticketData.length > 0) {
          initialAnswers.ticketType = ticketData[0].name;
        }

        setAnswers(initialAnswers);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load registration form"
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [slug]);

  // Update answer
  const updateAnswer = (name, value) => {
    setAnswers((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle checkbox fields
  const handleCheckbox = (name, option, checked) => {
    setAnswers((prev) => {
      const current = prev[name] || [];

      return {
        ...prev,
        [name]: checked
          ? [...current, option]
          : current.filter((item) => item !== option),
      };
    });
  };

  // Submit registration
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!tickets.length) {
      setError("No tickets are currently available.");
      return;
    }

    if (!answers.ticketType) {
      setError("Please select a ticket category.");
      return;
    }

    setSubmitting(true);

    try {
      await API.post(`/public/registrations/${slug}`, {
        answers,
      });

      setMessage(
        "Registration successful! Your seat is confirmed."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p>Loading registration form...</p>;
  }

  if (error && !form) {
    return <p className="error-message">{error}</p>;
  }

  if (!form) {
    return <p>Registration form not found.</p>;
  }

  return (
    <div className="participant-registration">
      <div className="participant-registration-card">

        <Link
          to={`/events/${slug}`}
          className="back-event-link"
        >
          ← Back to Event
        </Link>

        <h1>{form.title}</h1>

        <p className="registration-description">
          {form.description}
        </p>

        {message && (
          <div className="success-message">
            {message}
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {!message && (
          <form onSubmit={handleSubmit}>

            <h3>Select Your Ticket</h3>

            <label>Ticket Category</label>

            <select
              value={answers.ticketType || ""}
              onChange={(e) =>
                updateAnswer("ticketType", e.target.value)
              }
              required
            >
              {tickets.map((ticket) => (
                <option
                  key={ticket._id}
                  value={ticket.name}
                  disabled={ticket.available <= 0}
                >
                  {ticket.name} - ₹{ticket.price}
                  ({ticket.available} available)
                </option>
              ))}
            </select>

            <h3 className="participant-fields-heading">
              Your Information
            </h3>

            {(form.fields || []).map((field) => (
              <div
                className="participant-field"
                key={field._id || field.name}
              >
                <label>
                  {field.label}
                  {field.required && <span> *</span>}
                </label>

                {/* Ticket type */}
                {field.name === "ticketType" ? (
                  <select
                    value={answers.ticketType || ""}
                    onChange={(e) =>
                      updateAnswer("ticketType", e.target.value)
                    }
                    required={field.required}
                  >
                    <option value="">Select ticket</option>

                    {tickets.map((ticket) => (
                      <option
                        key={ticket._id}
                        value={ticket.name}
                        disabled={ticket.available <= 0}
                      >
                        {ticket.name} - ₹{ticket.price}
                      </option>
                    ))}
                  </select>

                ) : field.type === "textarea" ? (

                  <textarea
                    value={answers[field.name] || ""}
                    placeholder={field.placeholder}
                    required={field.required}
                    onChange={(e) =>
                      updateAnswer(field.name, e.target.value)
                    }
                    rows="4"
                  />

                ) : field.type === "select" ? (

                  <select
                    value={answers[field.name] || ""}
                    required={field.required}
                    onChange={(e) =>
                      updateAnswer(field.name, e.target.value)
                    }
                  >
                    <option value="">Select an option</option>

                    {(field.options || []).map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>

                ) : field.type === "radio" ? (

                  <div className="participant-options">
                    {(field.options || []).map((option) => (
                      <label key={option}>
                        <input
                          type="radio"
                          name={field.name}
                          value={option}
                          checked={answers[field.name] === option}
                          required={field.required}
                          onChange={() =>
                            updateAnswer(field.name, option)
                          }
                        />
                        {option}
                      </label>
                    ))}
                  </div>

                ) : field.type === "checkbox" ? (

                  <div className="participant-options">
                    {(field.options || []).map((option) => (
                      <label key={option}>
                        <input
                          type="checkbox"
                          checked={(answers[field.name] || []).includes(option)}
                          onChange={(e) =>
                            handleCheckbox(
                              field.name,
                              option,
                              e.target.checked
                            )
                          }
                        />
                        {option}
                      </label>
                    ))}
                  </div>

                ) : (

                  <input
                    type={
                      field.type === "phone"
                        ? "tel"
                        : field.type === "number"
                        ? "number"
                        : field.type
                    }
                    value={answers[field.name] ?? ""}
                    placeholder={field.placeholder}
                    required={field.required}
                    onChange={(e) =>
                      updateAnswer(
                        field.name,
                        field.type === "number"
                          ? e.target.value === ""
                            ? ""
                            : Number(e.target.value)
                          : e.target.value
                      )
                    }
                  />

                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={submitting}
            >
              {submitting
                ? "Submitting..."
                : "Complete Registration"}
            </button>

          </form>
        )}
      </div>
    </div>
  );
}

export default ParticipantRegistration;
