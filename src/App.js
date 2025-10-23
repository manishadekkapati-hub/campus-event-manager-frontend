import React, { useState, useEffect } from "react";
import "./App.css";

const API_BASE_URL = "http://localhost:5001";

function App() {
  const [events, setEvents] = useState([]);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState("Workshop");
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = () => {
    fetch(`${API_BASE_URL}/api/events`)
      .then(res => res.json())
      .then(data => setEvents(data))
      .catch(err => console.error(err));
  };

  const handleAddOrEdit = () => {
    if (!title || !date) return;

    const payload = { title, date, desc, category };

    if (editId) {
      fetch(`${API_BASE_URL}/api/events/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then(() => { fetchEvents(); resetForm(); })
        .catch(err => console.error(err));
    } else {
      fetch(`${API_BASE_URL}/api/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then(res => res.json())
        .then(() => fetchEvents())
        .catch(err => console.error(err));
      resetForm();
    }
  };

  const deleteEvent = (id) => {
    fetch(`${API_BASE_URL}/api/events/${id}`, { method: "DELETE" })
      .then(() => fetchEvents())
      .catch(err => console.error(err));
  };

  const editEvent = (event) => {
    setEditId(event._id);
    setTitle(event.title);
    setDate(event.date);
    setDesc(event.desc || "");
    setCategory(event.category || "Workshop");
  };

  const resetForm = () => {
    setEditId(null);
    setTitle("");
    setDate("");
    setDesc("");
    setCategory("Workshop");
  };

  const filteredEvents = events
    .filter(e => e.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(a.date) - new Date(b.date)); // sort by date ascending

  const today = new Date();

  return (
    <div className="App">
      <h1>🎉 Campus Event Manager</h1>

      <div className="search-bar">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search events..."
        />
      </div>

      <div className="event-input">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Event title"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <input
          type="text"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Description (optional)"
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>Workshop</option>
          <option>Seminar</option>
          <option>Competition</option>
          <option>Other</option>
        </select>
        <button className="add-btn" onClick={handleAddOrEdit}>
          {editId ? "Update Event" : "Add Event"}
        </button>
        {editId && <button className="cancel-btn" onClick={resetForm}>Cancel</button>}
      </div>

      <div className="event-cards">
        {filteredEvents.map(event => {
          const eventDate = new Date(event.date);
          const isUpcoming = eventDate >= today;
          return (
            <div
              className={`card ${event.category.toLowerCase()} ${isUpcoming ? "upcoming" : ""}`}
              key={event._id}
            >
              <div>
                <h3>{event.title}</h3>
                <p><strong>Date:</strong> {event.date}</p>
                {event.desc && <p>{event.desc}</p>}
                <span className="category">{event.category}</span>
              </div>
              <div className="card-buttons">
                <button className="edit-btn" onClick={() => editEvent(event)}>Edit</button>
                <button className="delete-btn" onClick={() => deleteEvent(event._id)}>Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default App;
