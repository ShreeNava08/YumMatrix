import type { Dish } from "../types";
import { generateDish } from "../lib/generate";
import { DISHES } from "./dishes";

/**
 * Popular Bengaluru orders used to seed the browsable catalog.
 * Each entry runs through the deterministic generator, so prices,
 * markups, fees and ETAs stay stable between visits.
 */
const POPULAR = [
  "Idli Sambar",
  "Egg Rice",
  "Paneer Butter Masala",
  "Chicken Fried Rice",
  "Veg Momos",
  "Chicken Shawarma",
  "Cold Coffee",
  "Classic Burger",
  "Filter Coffee",
  "Vada Pav",
  "Gobi Manchurian",
  "Chicken 65",
];

const generated: Dish[] = POPULAR.map((name) => generateDish(name, "catalog"));

/** 4 curated dishes + 12 generated popular dishes = 16 browsable options. */
export const CATALOG: Dish[] = [...DISHES, ...generated];

/** Compact shortcut pills shown under the nav; the dropdown holds the full list. */
export const QUICK_PICKS: Dish[] = CATALOG.slice(0, 6);
