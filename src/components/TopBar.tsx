import { useEffect, useRef, useState } from "react";
import type { Dish, Memberships } from "../types";
import { MEMBERSHIP_META } from "../types";
import { generateDish } from "../lib/generate";
import type { GpsState } from "../App";

interface TopBarProps {
  location: string;
  gpsState: GpsState;
  onLocationChange: (value: string) => void;
  onDetectLocation: () => void;
  presets: Dish[];
  dish: Dish;
  onDishSelect: (dish: Dish) => void;
  memberships: Memberships;
  onToggleMembership: (key: keyof Memberships) => void;
}

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="cc-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF8A2B" />
          <stop offset="100%" stopColor="#FF6B00" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="12" fill="url(#cc-mark)" />
      <path d="M12 10v7a4 4 0 0 0 4 4v9" stroke="#0A0D14" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M9 10v5M15 10v5" stroke="#0A0D14" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M27.5 10c3 1.8 4.4 5.4 3.2 8.8-.6 1.7-2 2.9-3.9 3.3V30"
        stroke="#0A0D14"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function TopBar({
  location,
  gpsState,
  onLocationChange,
  onDetectLocation,
  presets,
  dish,
  onDishSelect,
  memberships,
  onToggleMembership,
}: TopBarProps) {
  const [query, setQuery] = useState("");
  const [openSearch, setOpenSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setOpenSearch(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const trimmed = query.trim();
  const suggestions = presets.filter((item) =>
    item.name.toLowerCase().includes(trimmed.toLowerCase()),
  );
  const isCustom = dish.id.startsWith("custom:");

  const pickPreset = (preset: Dish) => {
    onDishSelect(preset);
    setQuery("");
    setOpenSearch(false);
  };

  const compareCustom = () => {
    if (trimmed === "") return;
    onDishSelect(generateDish(trimmed));
    setQuery("");
    setOpenSearch(false);
  };

  const gpsMessage =
    gpsState === "fallback"
      ? "Location permission blocked — using 27th Main, HSR Layout"
      : gpsState === "detected"
        ? "Location detected — ETAs and surge recalculated"
        : gpsState === "locating"
          ? "Detecting your location…"
          : "Type any address, or detect it in one tap";

  return (
    <header className="topbar">
      <div className="brand">
        <BrandMark />
        <div className="brand-text">
          <span className="wordmark">
            Crave<span className="wordmark-accent">Check</span>
          </span>
          <span className="brand-tagline">Order intelligence for hungry Bengaluru</span>
        </div>
      </div>

      <div className="location-block">
        <label className="location-field">
          <span className="pin" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16">
              <path d="M12 21s7-6.2 7-11.4A7 7 0 0 0 5 9.6C5 14.8 12 21 12 21Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="12" cy="9.4" r="2.4" fill="currentColor" />
            </svg>
          </span>
          <span className="location-copy">
            <span className="location-label">Delivering to</span>
            <input
              className="location-input"
              value={location}
              onChange={(event) => onLocationChange(event.target.value)}
              placeholder="Type any address or neighbourhood"
              aria-label="Delivery location"
              spellCheck={false}
            />
          </span>
        </label>
        <button
          type="button"
          className={`gps-btn ${gpsState === "locating" ? "busy" : ""}`}
          onClick={onDetectLocation}
        >
          <span aria-hidden="true">📍</span>
          {gpsState === "locating" ? "Locating…" : "Detect Current Location"}
        </button>
        <span className={`gps-status ${gpsState}`}>{gpsMessage}</span>
      </div>

      <div className="search-block" ref={searchRef}>
        <div className={`search ${openSearch ? "open" : ""}`}>
          <svg className="search-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            placeholder={isCustom ? dish.name : "Search any dish — Cold Coffee, Paneer Butter Masala…"}
            aria-label="Search any dish"
            onFocus={() => setOpenSearch(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpenSearch(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") compareCustom();
              if (event.key === "Escape") setOpenSearch(false);
            }}
          />
          <button type="button" className="search-go" onClick={compareCustom}>
            Compare
          </button>
        </div>
        {openSearch && (
          <ul className="dropdown search-dropdown">
            {trimmed !== "" && (
              <li>
                <button type="button" className="custom-option" onClick={compareCustom}>
                  <span className="s-emoji">✨</span>
                  <span>
                    <strong>Compare “{trimmed}”</strong>
                    <em>Generate live prices across all 4 platforms</em>
                  </span>
                </button>
              </li>
            )}
            {(trimmed === "" ? presets : suggestions).map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => pickPreset(item)}>
                  <span className="s-emoji">{item.emoji}</span>
                  <span>
                    <strong>{item.name}</strong>
                    <em>{item.cuisine}</em>
                  </span>
                  {item.id === dish.id && <span className="tick">✓</span>}
                </button>
              </li>
            ))}
            {trimmed !== "" && suggestions.length === 0 && (
              <li className="empty">No preset match — press Enter to compare “{trimmed}”.</li>
            )}
          </ul>
        )}
        <div className="presets">
          {presets.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`preset ${item.id === dish.id ? "active" : ""}`}
              onClick={() => pickPreset(item)}
            >
              <span className="preset-dot" style={{ background: item.accent }} />
              {item.name}
            </button>
          ))}
          {isCustom && (
            <span className="preset custom-active">
              <span className="preset-dot" style={{ background: "#FF6B00" }} />
              {dish.name} · generated
            </span>
          )}
        </div>
      </div>

      <div className="memberships">
        <span className="memberships-label">Your memberships</span>
        <div className="membership-row">
          {MEMBERSHIP_META.map((membership) => {
            const on = memberships[membership.key];
            return (
              <button
                key={membership.key}
                type="button"
                className={`membership ${on ? "on" : ""}`}
                style={{ ["--tint" as string]: membership.tint }}
                onClick={() => onToggleMembership(membership.key)}
                aria-pressed={on}
                title={membership.sub}
              >
                <span className="switch" aria-hidden="true">
                  <span className="knob" />
                </span>
                <span className="membership-text">
                  <strong>{membership.label}</strong>
                  <em>{on ? "Active · fees recalculated" : membership.sub}</em>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
