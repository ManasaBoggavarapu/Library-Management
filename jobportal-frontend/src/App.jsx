
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:1913/Job";

const emptyForm = {
  title: "",
  company: "",
  location: "",
  description: "",
  salary: ""
};

function App() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadJobs() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/getalljob`);

      if (!response.ok) {
        throw new Error("Could not load jobs. Check your backend.");
      }

      const data = await response.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        "Unable to connect to Spring Boot. Check that your backend is running on port 1913."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    const payload = {
      ...form,
      salary: form.salary === "" ? null : Number(form.salary)
    };

    const isEditing = editingId !== null;
    const url = isEditing
      ? `${API}/update/${editingId}`
      : `${API}/create`;

    try {
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Unable to save job.");
      }

      setMessage(isEditing ? "Job updated successfully!" : "Job added successfully!");
      setForm(emptyForm);
      setEditingId(null);
      await loadJobs();
    } catch (err) {
      setError(
        "Could not save the job. Check your API, model fields and backend console."
      );
    }
  }

  function handleEdit(job) {
    const id = job.id;

    if (id === undefined || id === null) {
      setError("Job ID was not found. Check the ID field in your model.");
      return;
    }

    setEditingId(id);
    setForm({
      title: job.title ?? "",
      company: job.company ?? "",
      location: job.location ?? "",
      description: job.description ?? "",
      salary: job.salary ?? ""
    });

    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }

    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API}/delete/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to delete job.");
      }

      setMessage(`Job ID ${id} deleted successfully!`);
      await loadJobs();
    } catch (err) {
      setError("Could not delete the job. Please check the backend.");
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
  }

  const filteredJobs = jobs.filter((job) => {
    const text = search.toLowerCase();

    return [
      job.title,
      job.company,
      job.location,
      job.description
    ].some((value) => String(value ?? "").toLowerCase().includes(text));
  });

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#home">
          <span className="brand-icon">J</span>
          Job<span>Sphere</span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#jobs">Explore Jobs</a>
          <a href="#post-job" className="nav-button">
            + Post a Job
          </a>
        </nav>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
            <h1>
              Find work that
              <br />
              <span>moves you forward.</span>
            </h1>
            <p>
              Discover opportunities, explore careers and take
              the next step toward your dream job.
            </p>

            <a href="#jobs" className="primary-button">
              Explore Jobs <span>→</span>
            </a>

            <div className="hero-stats">
              <div>
                <strong>{jobs.length}+</strong>
                <span>Listed jobs</span>
              </div>
              <div>
                <strong>Simple</strong>
                <span>Easy job search</span>
              </div>
              <div>
                <strong>Fast</strong>
                <span>Quick access</span>
              </div>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="orb orb-one"></div>
            <div className="orb orb-two"></div>
            <div className="floating-card floating-top">
              <span className="floating-icon">✦</span>
              <div>
                <strong>New opportunities</strong>
                <small>Your future looks bright</small>
              </div>
            </div>

            <div className="resume-card">
              <div className="resume-top">
                <div className="resume-logo">JS</div>
                <div>
                  <span className="resume-line long"></span>
                  <span className="resume-line short"></span>
                </div>
              </div>
              <div className="resume-title">Your next big move</div>
              <div className="resume-line full"></div>
              <div className="resume-line medium"></div>
              <div className="resume-line long"></div>
              <div className="resume-skills">
                <span>Skills</span>
                <span>Growth</span>
                <span>Career</span>
              </div>
              <div className="resume-bottom">
                <span>Opportunity awaits</span>
                <span>↗</span>
              </div>
            </div>

            <div className="floating-card floating-bottom">
              <span className="check-icon">✓</span>
              <div>
                <strong>Start your journey</strong>
                <small>One step at a time</small>
              </div>
            </div>
          </div>
        </section>

        <section className="content-section" id="jobs">
          <div className="section-heading">
            <div>
              <span className="eyebrow">CAREER OPPORTUNITIES</span>
              <h2>Explore latest jobs</h2>
              <p>Find a role that matches your goals.</p>
            </div>
            <span className="job-count">{filteredJobs.length} jobs found</span>
          </div>

          <div className="search-box">
            <span className="search-icon">⌕</span>
            <input
              type="text"
              placeholder="Search by job title, company or location..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                className="clear-search"
                onClick={() => setSearch("")}
                type="button"
              >
                Clear
              </button>
            )}
          </div>

          {message && <div className="success-message">{message}</div>}
          {error && <div className="error-message">{error}</div>}

          {loading ? (
            <div className="empty-state">
              <div className="loader"></div>
              <h3>Loading jobs...</h3>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">⌕</div>
              <h3>No jobs found yet</h3>
              <p>Add a job using the form below, or try a different search.</p>
            </div>
          ) : (
            <div className="jobs-grid">
              {filteredJobs.map((job, index) => (
                <article className="job-card" key={job.id ?? index}>
                  <div className="job-card-top">
                    <div className={`company-logo logo-${index % 5}`}>
                      {(job.company || job.title || "J")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <span className="job-tag">Opportunity</span>
                  </div>

                  <h3>{job.title || "Untitled Job"}</h3>
                  <p className="company-name">
                    {job.company || "Company not specified"}
                  </p>

                  <div className="job-details">
                    <span>⌖ {job.location || "Location not specified"}</span>
                    <span>
                      ₹{" "}
                      {job.salary !== undefined &&
                      job.salary !== null &&
                      job.salary !== ""
                        ? Number(job.salary).toLocaleString("en-IN")
                        : "Not specified"}
                    </span>
                  </div>

                  <p className="job-description">
                    {job.description || "Explore this opportunity and take your next career step."}
                  </p>

                  <div className="job-card-actions">
                    <button
                      className="edit-button"
                      onClick={() => handleEdit(job)}
                      type="button"
                    >
                      Edit
                    </button>
                    <button
                      className="delete-button"
                      onClick={() => handleDelete(job.id)}
                      type="button"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="form-section" id="post-job">
          <div className="form-intro">
            <span className="eyebrow">BUILD YOUR TEAM</span>
            <h2>{editingId !== null ? "Update job details" : "Post a new job"}</h2>
            <p>
              {editingId !== null
                ? "Change the details and save your updates."
                : "Enter the job information to add a new opportunity to the portal."}
            </p>
            <div className="form-decoration">✳</div>
          </div>

          <form className="job-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <label>
                Job title *
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Java Developer"
                  required
                />
              </label>

              <label>
                Company name
                <input
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  placeholder="e.g. ABC Technologies"
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Location
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Hyderabad"
                />
              </label>

              <label>
                Salary
                <input
                  name="salary"
                  type="number"
                  min="0"
                  value={form.salary}
                  onChange={handleChange}
                  placeholder="e.g. 35000"
                />
              </label>
            </div>

            <label>
              Job description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Write a short description about this job..."
                rows="4"
              />
            </label>

            <div className="form-actions">
              <button className="submit-button" type="submit">
                {editingId !== null ? "Save Changes →" : "Add Job →"}
              </button>

              {editingId !== null && (
                <button
                  className="cancel-button"
                  type="button"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-icon">J</span>
          Job<span>Sphere</span>
        </a>
        <p>Find your path. Build your future.</p>
        <span>© 2026 JobSphere</span>
      </footer>
    </div>
  );
}

export default App;
