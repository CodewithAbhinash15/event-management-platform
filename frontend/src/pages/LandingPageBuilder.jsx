
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api/axios";

const defaultSections = [
  { type: "hero", title: "Welcome to Our Event", content: "Join us for an amazing experience.", enabled: true, order: 0 },
  { type: "about", title: "About Event", content: "Learn more about this event.", enabled: true, order: 1 },
  { type: "schedule", title: "Event Schedule", content: "Schedule details coming soon.", enabled: true, order: 2 },
  { type: "venue", title: "Event Venue", content: "Venue details coming soon.", enabled: true, order: 3 },
  { type: "faq", title: "Frequently Asked Questions", content: "Contact us for more information.", enabled: true, order: 4 },
];

function LandingPageBuilder() {
  const { eventId } = useParams();

  const [form, setForm] = useState({
    slug: "",
    headline: "",
    subheading: "",
    theme: {
      primaryColor: "#2563eb",
      backgroundColor: "#ffffff",
    },
    sections: defaultSections,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadLandingPage = async () => {
      try {
        const response = await API.get(`/landing-pages/${eventId}`);
        const data = response.data.landingPage || response.data;

        setForm((prev) => ({
          ...prev,
          ...data,
          theme: { ...prev.theme, ...data.theme },
          sections: data.sections?.length ? data.sections : defaultSections,
        }));
      } catch (err) {
        if (err.response?.status !== 404) {
          setError(err.response?.data?.message || "Unable to load landing page");
        }
      } finally {
        setLoading(false);
      }
    };

    loadLandingPage();
  }, [eventId]);

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const updateTheme = (name, value) => {
    setForm((prev) => ({
      ...prev,
      theme: { ...prev.theme, [name]: value },
    }));
  };

  const updateSection = (index, name, value) => {
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.map((section, i) =>
        i === index ? { ...section, [name]: value } : section
      ),
    }));
  };

  const moveSection = (index, direction) => {
    const next = index + direction;

    if (next < 0 || next >= form.sections.length) return;

    const sections = [...form.sections];
    [sections[index], sections[next]] = [sections[next], sections[index]];

    updateField(
      "sections",
      sections.map((section, i) => ({ ...section, order: i }))
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        ...form,
        sections: form.sections.map((section, index) => ({
          ...section,
          order: index,
        })),
      };

      await API.put(`/landing-pages/${eventId}`, payload);
      setMessage("Landing page saved successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save landing page");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setError("");
    setMessage("");

    try {
      await API.patch(`/events/${eventId}/publish`);
      setMessage("Event published successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to publish event");
    }
  };

  if (loading) return <p className="builder-loading">Loading builder...</p>;

  return (
    <div className="landing-builder">
      <header className="builder-header">
        <div>
          <h2>Landing Page Builder</h2>
          <p>Customize your public event page.</p>
        </div>
        <Link to="/dashboard">← Dashboard</Link>
      </header>

      <div className="builder-layout">
        <form className="builder-panel" onSubmit={handleSave}>
          <h2>Page Settings</h2>

          {message && <p className="success-message">{message}</p>}
          {error && <p className="error-message">{error}</p>}

          <label>Public URL Slug</label>
          <input
            value={form.slug || ""}
            onChange={(e) => updateField("slug", e.target.value)}
            placeholder="my-awesome-event"
            required
          />

          <label>Headline</label>
          <input
            value={form.headline || ""}
            onChange={(e) => updateField("headline", e.target.value)}
            placeholder="Welcome to our event"
          />

          <label>Subheading</label>
          <textarea
            rows="3"
            value={form.subheading || ""}
            onChange={(e) => updateField("subheading", e.target.value)}
            placeholder="Write a short introduction"
          />

          <h3>Theme Colors</h3>

          <label>Primary Color</label>
          <input
            type="color"
            value={form.theme.primaryColor}
            onChange={(e) => updateTheme("primaryColor", e.target.value)}
          />

          <label>Background Color</label>
          <input
            type="color"
            value={form.theme.backgroundColor}
            onChange={(e) => updateTheme("backgroundColor", e.target.value)}
          />

          <h3>Page Sections</h3>

          {form.sections.map((section, index) => (
            <div className="section-editor" key={section._id || section.type}>
              <div className="section-title">
                <strong>{section.type.toUpperCase()}</strong>
                <div>
                  <button type="button" onClick={() => moveSection(index, -1)}>↑</button>
                  <button type="button" onClick={() => moveSection(index, 1)}>↓</button>
                </div>
              </div>

              <label>Section Title</label>
              <input
                value={section.title || ""}
                onChange={(e) => updateSection(index, "title", e.target.value)}
              />

              <label>Content</label>
              <textarea
                rows="3"
                value={section.content || ""}
                onChange={(e) => updateSection(index, "content", e.target.value)}
              />

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={section.enabled}
                  onChange={(e) => updateSection(index, "enabled", e.target.checked)}
                />
                Show this section
              </label>
            </div>
          ))}

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Landing Page"}
          </button>

          <button type="button" className="publish-button" onClick={handlePublish}>
            Publish Event
          </button>
        </form>

        <div
          className="landing-preview"
          style={{ backgroundColor: form.theme.backgroundColor }}
        >
          <div
            className="preview-hero"
            style={{ backgroundColor: form.theme.primaryColor }}
          >
            <span>EVENT PREVIEW</span>
            <h1>{form.headline || "Your Event Headline"}</h1>
            <p>{form.subheading || "Your event introduction appears here."}</p>
          </div>

          {form.sections
            .filter((section) => section.enabled)
            .map((section) => (
              <div className="preview-section" key={section._id || section.type}>
                <h2>{section.title}</h2>
                <p>{section.content}</p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

export default LandingPageBuilder;
