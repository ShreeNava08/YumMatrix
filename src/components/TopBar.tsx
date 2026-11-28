import { useEffect, useRef, useState } from "react";
import type { Dish, Memberships } from "../types";
import { MEMBERSHIP_META } from "../types";

interface TopBarProps {
  areas: string[];
  area: string;
  onAreaChange: (area: string) => void;
  dishes: Dish[];
  dish: Dish;
  onDishSelect: (dishId: string) => void;
  memberships: Memberships;
  onToggleMembership: (key: keyof Memberships) => void;
}

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="cc-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF8A3D" />
          <stop offset="100%" stopColor="#FF4D1C" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="12" fill="url(#cc-mark)" />
      <path
        d="M12 10v7a4 4 0 0 0 4 4v9"
        stroke="#0B0D10"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M9 10v5M15 10v5" stroke="#0B0D10" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M27.5 10c3 1.8 4.4 5.4 3.2 8.8-.6 1.7-2 2.9-3.9 3.3V30"
        stroke="#0B0D10"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function TopBar({
  areas,
  area,
  onAreaChange,
  dishes,
  dish,
  onDishSelect,
  memberships,
  onToggleMembership,
}: TopBarProps) {
  const [query, setQuery] = useState("");
  const [openSearch, setOpenSearch] = useState(false);
  const [openArea, setOpenArea] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setOpenSearch(false);
      if (areaRef.current && !areaRef.current.contains(target)) setOpenArea(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const suggestions = dishes.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const pick = (id: string) => {
    onDishSelect(id);
    setQuery("");
    setOpenSearch(false);
  };

  const submit = () => {
    if (suggestions.length > 0) pick(suggestions[0].id);
    else setOpenSearch(false);
  };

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

      <div className="location" ref={areaRef}>
        <button
          type="button"
          className="location-btn"
          onClick={() => setOpenArea((v) => !v)}
          aria-expanded={openArea}
        >
          <span className="pin" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16">
              <path
                d="M12 21s7-6.2 7-11.4A7 7 0 0 0 5 9.6C5 14.8 12 21 12 21Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <circle cx="12" cy="9.4" r="2.4" fill="currentColor" />
            </svg>
          </span>
          <span className="location-copy">
            <span className="location-label">Delivering to</span>
            <span className="location-value">{area}</span>
          </span>
          <svg className="chev" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
        {openArea && (
          <ul className="dropdown area-dropdown">
            {areas.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  className={name === area ? "active" : ""}
                  onClick={() => {
                    onAreaChange(name);
                    setOpenArea(false);
                  }}
                >
                  {name}
                  {name === area && <span className="tick">✓</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="search-block" ref={searchRef}>
        <div className={`search ${openSearch ? "open" : ""}`}>
          <svg className="search-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            placeholder={dish.name}
            aria-label="Search a dish"
            onFocus={() => setOpenSearch(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpenSearch(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") submit();
              if (event.key === "Escape") setOpenSearch(false);
            }}
          />
          <button type="button" className="search-go" onClick={submit}>
            Compare
          </button>
        </div>
        {openSearch && (
          <ul className="dropdown search-dropdown">
            {(query.trim() === "" ? dishes : suggestions).map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => pick(item.id)}>
                  <span className="s-emoji">{item.emoji}</span>
                  <span>
                    <strong>{item.name}</strong>
                    <em>{item.cuisine}</em>
                  </span>
                  {item.id === dish.id && <span className="tick">✓</span>}
                </button>
              </li>
            ))}
            {query.trim() !== "" && suggestions.length === 0 && (
              <li className="empty">
                No live sample for “{query.trim()}”. Try one of the four presets below.
              </li>
            )}
          </ul>
        )}
        <div className="presets">
          {dishes.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`preset ${item.id === dish.id ? "active" : ""}`}
              onClick={() => pick(item.id)}
            >
              <span className="preset-dot" style={{ background: item.accent }} />
              {item.name}
            </button>
          ))}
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
