import { useEffect, useMemo, useRef, useState } from "react";
import type { Dish, Memberships } from "../types";
import { MEMBERSHIP_META } from "../types";
import { generateDish } from "../lib/generate";
import { QUICK_PICKS } from "../data/catalog";
import { formatRupee } from "../lib/pricing";
import type { GpsState } from "../App";

interface TopBarProps {
  location: string;
  gpsState: GpsState;
  onLocationChange: (value: string) => void;
  onDetectLocation: () => void;
  catalog: Dish[];
  dish: Dish;
  onDishSelect: (dish: Dish) => void;
  memberships: Memberships;
  onToggleMembership: (key: keyof Memberships) => void;
  online: boolean;
  active: boolean;
  savedToday: number;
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
  catalog,
  dish,
  onDishSelect,
  memberships,
  onToggleMembership,
  online,
  active,
  savedToday,
}: TopBarProps) {
  const [query, setQuery] = useState("");
  const [openSearch, setOpenSearch] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setOpenSearch(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const trimmed = query.trim();
  const matches = useMemo(() => {
    const needle = trimmed.toLowerCase();
    if (!needle) return catalog;
    return catalog.filter(
      (item) =>
        item.name.toLowerCase().includes(needle) || item.cuisine.toLowerCase().includes(needle),
    );
  }, [catalog, trimmed]);

  const isCustom = dish.id.startsWith("custom:");

  const pickDish = (next: Dish) => {
    onDishSelect(next);
    setQuery("");
    setHighlight(-1);
    setOpenSearch(false);
  };

  const compareCustom = () => {
    if (trimmed === "") {
      setOpenSearch(true);
      inputRef.current?.focus();
      return;
    }
    pickDish(generateDish(trimmed));
  };

  const openCatalog = () => {
    setQuery("");
    setHighlight(-1);
    setOpenSearch(true);
    inputRef.current?.focus();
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
              ref={inputRef}
              value={query}
              placeholder={
                isCustom ? `Showing “${dish.name}” — search another dish` : "Search any dish…"
              }
              aria-label="Search any dish"
              role="combobox"
              aria-expanded={openSearch}
              aria-controls="dish-options"
              aria-autocomplete="list"
              onFocus={() => setOpenSearch(true)}
              onChange={(event) => {
                setQuery(event.target.value);
                setHighlight(-1);
                setOpenSearch(true);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setOpenSearch(true);
                  setHighlight((prev) => (prev + 1) % Math.max(matches.length, 1));
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setHighlight((prev) => (prev <= 0 ? matches.length - 1 : prev - 1));
                } else if (event.key === "Enter") {
                  const highlighted = matches[highlight];
                  if (highlighted) pickDish(highlighted);
                  else compareCustom();
                } else if (event.key === "Escape") {
                  setOpenSearch(false);
                }
              }}
            />
            <button type="button" className="search-go" onClick={compareCustom}>
              Compare
            </button>
          </div>

          {openSearch && (
            <div className="dropdown search-dropdown" role="listbox" id="dish-options">
              {trimmed !== "" && (
                <button type="button" className="custom-option" onClick={compareCustom}>
                  <span className="s-emoji">✨</span>
                  <span>
                    <strong>Compare “{trimmed}”</strong>
                    <em>Generate live prices across all 4 platforms</em>
                  </span>
                  <span className="enter-hint">↵</span>
                </button>
              )}
              <div className="dropdown-head">
                <span>{trimmed ? `Matching dishes · ${matches.length}` : `All dishes · ${catalog.length}`}</span>
                <span className="dropdown-note">Click any dish to compare</span>
              </div>
              <ul className="dish-options">
                {matches.map((item, index) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={index === highlight ? "hot" : ""}
                      onClick={() => pickDish(item)}
                      onMouseEnter={() => setHighlight(index)}
                    >
                      <span className="s-emoji">{item.emoji}</span>
                      <span>
                        <strong>{item.name}</strong>
                        <em>{item.cuisine}</em>
                      </span>
                      {item.id === dish.id && <span className="tick">✓</span>}
                    </button>
                  </li>
                ))}
                {trimmed !== "" && matches.length === 0 && (
                  <li className="empty">
                    “{trimmed}” isn’t in the catalog yet — press <b>Enter</b> and YumMatrix will
                    generate live prices for it.
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="nav-right">
          <span className="saved-pill" key={savedToday}>
            <span aria-hidden="true">💰</span>
            <strong>{formatRupee(savedToday)}</strong>
            Saved by users today
          </span>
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
      </div>

      <div className="nav-bottom">
        <div className="presets">
          <span className="presets-label">Quick compare</span>
          {QUICK_PICKS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`preset ${item.id === dish.id ? "active" : ""}`}
              onClick={() => pickDish(item)}
            >
              <span className="preset-emoji">{item.emoji}</span>
              {item.name}
            </button>
          ))}
          <button type="button" className={`preset preset-more ${openSearch ? "active" : ""}`} onClick={openCatalog}>
            All {catalog.length} dishes <span aria-hidden="true">▾</span>
          </button>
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
