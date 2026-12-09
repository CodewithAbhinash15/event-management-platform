
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api/axios";

const createField = () => ({
  label: "",
  name: "",
  type: "text",
  placeholder: "",
  required: false,
  options: [],
  order: 0,
});

function RegistrationFormBuilder() {
  const { eventId } = useParams();

  const [title, setTitle] = useState("Event Registration Form");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadForm = async () => {
      try {
        const response = await API.get(
          `/registration-forms/${eventId}`
        );

        const data =
          response.data.registrationForm ||
          response.data.form ||
          response.data;

        setTitle(data.title || "Event Registration Form");
        setDescription(data.description || "");
        setFields(data.fields || []);
      } catch (err) {
        if (err.response?.status !== 404) {
          setError(
            err.response?.data?.message ||
            "Unable to load registration form"
          );
        }
      } finally {
        setLoading(false);
      }
    };

    loadForm();
  }, [eventId]);

  const addField = () => {
    setFields((prev) => [
      ...prev,
      { ...createField(), order: prev.length },
    ]);
  };

  const updateField = (index, key, value) => {
    setFields((prev) =>
      prev.map((field, i) =>
        i === index ? { ...field, [key]: value } : field
      )
    );
  };

  const updateLabel = (index, value) => {
    const name = value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");

    setFields((prev) =>
      prev.map((field, i) =>
        i === index
          ? { ...field, label: value, name }
          : field
      )
    );
  };

  const removeField = (index) => {
    setFields((prev) =>
      prev
        .filter((_, i) => i !== index)
        .map((field, i) => ({ ...field, order: i }))
    );
  };

  const moveField = (index, direction) => {
    const next = index + direction;

    if (next < 0 || next >= fields.length) return;

    const updated = [...fields];
    [updated[index], updated[next]] = [
      updated[next],
      updated[index],
    ];

    setFields(
      updated.map((field, i) => ({ ...field, order: i }))
    );
  };

  const updateOptions = (index, value) => {
    const options = value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    updateField(index, "options", options);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (fields.length === 0) {
      setError("Please add at least one registration field.");
      return;
    }

    const invalidField = fields.find(
      (field) => !field.label.trim() || !field.name.trim()
    );

    if (invalidField) {
      setError("Please provide a label for every field.");
      return;
    }

    const duplicateNames = new Set();

    for (const field of fields) {
      if (duplicateNames.has(field.name)) {
        setError("Each field must have a unique name.");
        return;
      }
      duplicateNames.add(field.name);
    }

    for (const field of fields) {
      if (
        ["select", "radio", "checkbox"].includes(field.type) &&
        (!field.options || field.options.length === 0)
      ) {
        setError(`Please add options for ${field.label}.`);
        return;
      }
    }

    setSaving(true);

    try {
      const payload = {
        title,
        description,
        fields: fields.map((field, index) => ({
          ...field,
          order: index,
        })),
      };

      await API.put(
        `/registration-forms/${eventId}`,
        payload
      );

      setMessage("Registration form saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save registration form"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading registration form...</p>;
  }

  return (
    <div className="form-builder">
      <header className="form-builder-header">
        <div>
          <h2>Registration Form Builder</h2>
          <p>Create a custom form for your participants.</p>
        </div>

        <Link to="/dashboard">← Dashboard</Link>
      </header>

      <form onSubmit={handleSave} className="form-builder-panel">
        {message && (
          <p className="success-message">{message}</p>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}

        <label>Form Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <label>Form Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="3"
        />

        <div className="form-fields-heading">
          <h3>Registration Fields</h3>
          <button type="button" onClick={addField}>
            + Add Field
          </button>
        </div>

        {fields.length === 0 && (
          <p>No fields added yet. Click Add Field to begin.</p>
        )}

        {fields.map((field, index) => (
          <div className="form-field-editor" key={index}>
            <div className="field-editor-header">
              <strong>Field {index + 1}</strong>

              <div>
                <button
                  type="button"
                  onClick={() => moveField(index, -1)}
                  disabled={index === 0}
                >
                  ↑
                </button>

                <button
                  type="button"
                  onClick={() => moveField(index, 1)}
                  disabled={index === fields.length - 1}
                >
                  ↓
                </button>

                <button
                  type="button"
                  onClick={() => removeField(index)}
                >
                  Remove
                </button>
              </div>
            </div>

            <label>Field Label</label>
            <input
              value={field.label}
              onChange={(e) =>
                updateLabel(index, e.target.value)
              }
              placeholder="Example: Full Name"
              required
            />

            <label>Field Name</label>
            <input
              value={field.name}
              onChange={(e) =>
                updateField(index, "name", e.target.value)
              }
              placeholder="full_name"
              required
            />

            <label>Field Type</label>
            <select
              value={field.type}
              onChange={(e) =>
                updateField(index, "type", e.target.value)
              }
            >
              <option value="text">Text</option>
              <option value="email">Email</option>
              <option value="phone">Phone</option>
              <option value="number">Number</option>
              <option value="textarea">Textarea</option>
              <option value="select">Dropdown</option>
              <option value="checkbox">Checkbox</option>
              <option value="radio">Radio</option>
              <option value="date">Date</option>
            </select>

            <label>Placeholder</label>
            <input
              value={field.placeholder || ""}
              onChange={(e) =>
                updateField(index, "placeholder", e.target.value)
              }
              placeholder="Enter placeholder text"
            />

            {["select", "radio", "checkbox"].includes(field.type) && (
              <>
                <label>Options (separate with commas)</label>
                <input
                  value={(field.options || []).join(", ")}
                  onChange={(e) =>
                    updateOptions(index, e.target.value)
                  }
                  placeholder="General Admission, VIP, Student"
                />
              </>
            )}

            <label className="field-required">
              <input
                type="checkbox"
                checked={Boolean(field.required)}
                onChange={(e) =>
                  updateField(index, "required", e.target.checked)
                }
              />
              Required field
            </label>
          </div>
        ))}

        <button
          type="submit"
          disabled={saving}
          className="save-form-button"
        >
          {saving ? "Saving..." : "Save Registration Form"}
        </button>
      </form>
    </div>
  );
}

export default RegistrationFormBuilder;
