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
  online: boolean;
  active: boolean;
}

export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 40 40">
        <defs>
          <linearGradient id="ym-mark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF7A45" />
            <stop offset="100%" stopColor="#FF5A1F" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="38" height="38" rx="11" fill="url(#ym-mark)" />
        <path d="M11 11l6.5 9.5V29h5v-8.5L29 11h-5.4l-3.6 5.6L16.4 11z" fill="#fff" />
        <circle cx="12" cy="31.5" r="1.6" fill="#fff" opacity=".9" />
        <circle cx="20" cy="31.5" r="1.6" fill="#fff" opacity=".6" />
        <circle cx="28" cy="31.5" r="1.6" fill="#fff" opacity=".35" />
      </svg>
    </span>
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
  online,
  active,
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

  const gpsLabel =
    gpsState === "locating"
      ? "Locating…"
      : gpsState === "fallback"
        ? "HSR fallback"
        : gpsState === "detected"
          ? "Detected"
          : "Current Location";

  return (
    <header className="nav">
      <div className="nav-top">
        <div className="brand">
          <BrandMark />
          <span className="wordmark">YumMatrix</span>
          <span className={`live-pill ${online ? "online" : "offline"} ${active ? "active" : ""}`}>
            <span className="live-dot" />
            YumMatrix Live Engine {online ? "Active" : "Offline"}
          </span>
        </div>

        <div className="unified-pill" ref={searchRef}>
          <label className="pill-segment location-segment">
            <svg className="pin" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M12 21s7-6.2 7-11.4A7 7 0 0 0 5 9.6C5 14.8 12 21 12 21Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="12" cy="9.4" r="2.4" fill="currentColor" />
            </svg>
            <input
              className="location-input"
              value={location}
              onChange={(event) => onLocationChange(event.target.value)}
              placeholder="Type any address or neighbourhood"
              aria-label="Delivery location"
              spellCheck={false}
            />
          </label>
          <button
            type="button"
            className={`gps-btn ${gpsState === "locating" ? "busy" : ""}`}
            onClick={onDetectLocation}
            title="Detect current location"
          >
            <span aria-hidden="true">📍</span>
            {gpsLabel}
          </button>
          <span className="pill-divider" aria-hidden="true" />
          <div className="search">
            <svg className="search-icon" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              value={query}
              placeholder={isCustom ? `Showing “${dish.name}” — search another dish` : "Search any dish…"}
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
        </div>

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
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="nav-bottom">
        <div className="presets">
          <span className="presets-label">Quick compare</span>
          {presets.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`preset ${item.id === dish.id ? "active" : ""}`}
              onClick={() => pickPreset(item)}
            >
              <span className="preset-emoji">{item.emoji}</span>
              {item.name}
            </button>
          ))}
          {isCustom && (
            <span className="preset custom-active">
              <span className="preset-emoji">✨</span>
              {dish.name} · generated
            </span>
          )}
        </div>
        <span className={`gps-status ${gpsState}`}>
          {gpsState === "fallback"
            ? "Location blocked — using 27th Main, HSR Layout"
            : gpsState === "detected"
              ? "Location detected — ETAs and surge refreshed"
              : gpsState === "locating"
                ? "Requesting your location…"
                : "Prices, ETAs and surge update as you type"}
        </span>
      </div>
    </header>
  );
}
