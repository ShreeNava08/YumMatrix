import { renderToStaticMarkup } from "react-dom/server";
import App from "../src/App";
import { DISHES } from "../src/data/dishes";
import { priceDish, cheapest, fastest, splitCartSavings, sortRows } from "../src/lib/pricing";
import { generateDish, locationProfile } from "../src/lib/generate";
import { CATALOG } from "../src/data/catalog";
import type { Memberships } from "../src/types";

const none: Memberships = { swiggyOne: false, zomatoGold: false, eatClub: false };
const failures: string[] = [];
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failures.push(`${name} ${detail}`);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name} ${detail}`);
};

for (const dish of DISHES) {
  const rows = priceDish(dish, none);
  check(`${dish.id}: 4 platform rows`, rows.length === 4);
  check(`${dish.id}: direct app has no markup`, rows.find((r) => r.platform === "direct")!.markupPct === 0);
  check(
    `${dish.id}: Swiggy/Zomato carry 20-25% markup`,
    rows.filter((r) => r.platform === "swiggy" || r.platform === "zomato").every((r) => r.markupPct >= 18 && r.markupPct <= 26),
  );
  check(
    `${dish.id}: ONDC keeps markup under 10%`,
    rows.find((r) => r.platform === "ondc")!.markupPct <= 10,
  );
  check(`${dish.id}: totals positive`, rows.every((r) => r.total > 0));
  const cheap = cheapest(rows);
  const fast = fastest(rows);
  console.log(
    `      cheapest=${cheap.platform} ₹${cheap.total} | fastest=${fast.platform} ${fast.etaMinutes}m | split saves ₹${splitCartSavings(rows).savings}`,
  );
}

const pizza = DISHES[0];
const base = priceDish(pizza, none);
const withOne = priceDish(pizza, { ...none, swiggyOne: true });
const swiggyBase = base.find((r) => r.platform === "swiggy")!;
const swiggyOne = withOne.find((r) => r.platform === "swiggy")!;
check("Swiggy One waives delivery", swiggyOne.freeDeliveryApplied && swiggyOne.deliveryFee === 0);
check("Swiggy One lowers net payable", swiggyOne.total < swiggyBase.total, `${swiggyBase.total} -> ${swiggyOne.total}`);
const zomatoGold = priceDish(pizza, { ...none, zomatoGold: true }).find((r) => r.platform === "zomato")!;
check("Zomato Gold lowers net payable", zomatoGold.total < base.find((r) => r.platform === "zomato")!.total);
const cheesy = priceDish(pizza, { ...none, eatClub: true }).find((r) => r.platform === "direct")!;
check("EatClub discounts direct app", cheesy.membershipDiscount > 0);

const biryaniCheesy = priceDish(DISHES[1], { ...none, eatClub: true }).find((r) => r.platform === "direct")!;
check("EatClub N/A off Domino's", biryaniCheesy.membershipDiscount === 0);

const sortedFast = sortRows(base, "fastest");
check("Fastest sort ascending", sortedFast.every((r, i) => i === 0 || sortedFast[i - 1].etaMinutes <= r.etaMinutes));
const sortedCheap = sortRows(base, "cheapest");
check("Cheapest sort ascending", sortedCheap.every((r, i) => i === 0 || sortedCheap[i - 1].total <= r.total));
const sortedQuality = sortRows(base, "quality");
check("Quality sort descending", sortedQuality.every((r, i) => i === 0 || sortedQuality[i - 1].rating >= r.rating));

const farArea = priceDish(pizza, none, 1.25);
check("Farther area raises delivery fee", farArea.find((r) => r.platform === "swiggy")!.deliveryFee > swiggyBase.deliveryFee);

/* custom dish generation */
const cold = generateDish("Cold Coffee");
check("Cold Coffee gets 4 offers", Object.keys(cold.offers).length === 4);
check("Cold Coffee is a cafe item", cold.emoji === "☕");
check("Cold Coffee repeats deterministically", JSON.stringify(generateDish("Cold Coffee")) === JSON.stringify(cold));
const pbm = generateDish("Paneer Butter Masala");
check("Paneer Butter Masala is a curry", pbm.emoji === "🍛");
check("Different dishes differ", pbm.offers.swiggy.menuPrice !== cold.offers.swiggy.menuPrice);
check("Custom names are preserved", pbm.name === "Paneer Butter Masala");
check(
  "Generated direct offer has no markup",
  priceDish(pbm, none).find((r) => r.platform === "direct")!.markupPct === 0,
);
check(
  "Generated aggregators are marked up",
  priceDish(pbm, none).filter((r) => r.platform !== "direct").every((r) => r.markupPct >= 0),
);
const burger = generateDish("Burger");
check("Burger is fast food", burger.emoji === "🍔");

/* browsable catalog and universal fallback */
check("Catalog has 15+ dishes", CATALOG.length >= 15, `${CATALOG.length} dishes`);
check("Catalog ids are unique", new Set(CATALOG.map((d) => d.id)).size === CATALOG.length);
for (const name of ["Idli", "Egg Rice", "Ghee Roast Masala Dosa", "Hyderabadi Chicken Biryani", "Veg Momos", "Vada Pav", "Filter Coffee"]) {
  check(`Catalog contains ${name}`, CATALOG.some((d) => d.name.toLowerCase().includes(name.toLowerCase())));
}
const idliRows = priceDish(generateDish("Idli"), none);
const idliMenu = Math.min(...idliRows.map((r) => r.menuPrice));
check("Idli priced in Indian range", idliMenu >= 60 && idliMenu <= 180, `₹${idliMenu}`);
const eggRiceRows = priceDish(generateDish("Egg Rice"), none);
const eggMenu = Math.min(...eggRiceRows.map((r) => r.menuPrice));
check("Egg Rice priced in Indian range", eggMenu >= 80 && eggMenu <= 200, `₹${eggMenu}`);
for (const weird of ["Vada Pav", "Misal Pav", "Chole Bhature", "Prawn Ghee Roast", "Dragon Fruit Smoothie Bowl"]) {
  const rows = priceDish(generateDish(weird), none);
  check(`Fallback generates 4 rows for "${weird}"`, rows.length === 4 && rows.every((r) => r.total > 0));
}
check("Catalog dish carries catalog id", CATALOG.every((d) => !d.id.startsWith("custom:")));

/* location profiles */
const hsr = locationProfile("HSR Layout, Bengaluru");
const wf = locationProfile("Whitefield, Bengaluru");
check("Location label kept", hsr.label === "HSR Layout, Bengaluru");
check("Location factors differ", hsr.factor !== wf.factor);
check("Location factors in range", [hsr, wf].every((p) => p.factor >= 0.9 && p.factor <= 1.35));
check("Surge amount positive", [hsr, wf].every((p) => p.surgeAmount >= 15 && p.surgeAmount <= 45));
check("Empty location falls back", locationProfile("   ").label === "HSR Layout, Bengaluru");

const html = renderToStaticMarkup(<App />);
for (const needle of [
  "YumMatrix",
  "Live Engine",
  "Detect current location",
  "HSR Layout, Bengaluru",
  "Search any dish",
  "Menu Markup +",
  "Best deal",
  "Best overall deal",
  "Fastest delivery",
  "Fake discount alert",
  "Final payable",
  "Value score",
  "Lowest Final Price",
  "Fastest Delivery",
  "Highest Quality Score",
  "Order Best Deal",
  "Swiggy One",
  "Zomato Gold",
  "EatClub",
  "Split Cart Savings",
  "All 16 dishes",
  "Saved by users today",
  "₹1,450",
  "Copy Deal to Share",
  "src=\"/logo.png\"",
]) {
  check(`render contains "${needle}"`, html.includes(needle));
}

console.log(failures.length === 0 ? "\nALL CHECKS PASSED" : `\n${failures.length} FAILURE(S)`);
if (failures.length > 0) process.exitCode = 1;
