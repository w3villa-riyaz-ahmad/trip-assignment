import React, { useState, useEffect } from "react";
import "./App.css";
import { searchDestinations } from "./api";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const [itinerary, setItinerary] = useState(() => {
    try {
      const saved = localStorage.getItem("my_trip");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const data = await searchDestinations(query);
        setResults(Array.isArray(data) ? data : []);
      } catch {
        setResults([]);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    localStorage.setItem("my_trip", JSON.stringify(itinerary));
  }, [itinerary]);

  const add = (p) => {
    if (!itinerary.find((i) => i.id === p.id)) {
      setItinerary([...itinerary, { ...p, start: "", end: "" }]);
    }
  };

  const remove = (id) =>
    setItinerary(itinerary.filter((i) => i.id !== id));

  const updateDate = (id, field, val) => {
    setItinerary(
      itinerary.map((i) =>
        i.id === id ? { ...i, [field]: val } : i
      )
    );
  };

  return (
    <div className="container">
      <header className="header">
        <h1>✈️ Travel Planner</h1>
        <input
          className="search-input"
          placeholder="Search destinations..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </header>

      <div className="main-content">
        <section className="results-area">
          <h2>Explore</h2>
          <div className="grid">
            {results.map((dest) => (
              <div key={dest.id} className="card">
                <img src={dest.image} alt={dest.city} />
                <div className="card-info">
                  <h3>{dest.city}</h3>
                  <button
                    className="btn-add"
                    disabled={itinerary.some((i) => i.id === dest.id)}
                    onClick={() => add(dest)}
                  >
                    {itinerary.some((i) => i.id === dest.id)
                      ? "Added"
                      : "Add to plan"}
                  </button>
                </div>
              </div>
            ))}
            {results.length === 0 && <p>No destinations found.</p>}
          </div>
        </section>

        <section className="itinerary-area">
          <h2>My Trip</h2>

          {itinerary.length === 0 && (
            <p className="empty">No plans yet 🌍</p>
          )}

          {itinerary.map((item) => (
            <div key={item.id} className="trip-item">
              <h3>{item.city}</h3>

              <div className="date-row">
                <input
                  type="date"
                  className="date-input"
                  value={item.start}
                  onChange={(e) =>
                    updateDate(item.id, "start", e.target.value)
                  }
                />
                <input
                  type="date"
                  className="date-input"
                  value={item.end}
                  onChange={(e) =>
                    updateDate(item.id, "end", e.target.value)
                  }
                />
              </div>

              <button
                className="btn-remove"
                onClick={() => remove(item.id)}
              >
                Remove
              </button>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
