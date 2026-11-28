import { renderToStaticMarkup } from "react-dom/server";
import App from "../src/App";
import { DISHES } from "../src/data/dishes";
import { priceDish, cheapest, fastest, splitCartSavings, sortRows } from "../src/lib/pricing";
import type { Memberships } from "../src/types";

const none: Memberships = { swiggyOne: false, zomatoGold: false, cheesyRewards: false };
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
const cheesy = priceDish(pizza, { ...none, cheesyRewards: true }).find((r) => r.platform === "direct")!;
check("Cheesy Rewards discounts direct app", cheesy.membershipDiscount > 0);

const biryaniCheesy = priceDish(DISHES[1], { ...none, cheesyRewards: true }).find((r) => r.platform === "direct")!;
check("Cheesy Rewards N/A off Domino's", biryaniCheesy.membershipDiscount === 0);

const sortedFast = sortRows(base, "fastest");
check("Fastest sort ascending", sortedFast.every((r, i) => i === 0 || sortedFast[i - 1].etaMinutes <= r.etaMinutes));
const sortedCheap = sortRows(base, "cheapest");
check("Cheapest sort ascending", sortedCheap.every((r, i) => i === 0 || sortedCheap[i - 1].total <= r.total));

const farArea = priceDish(pizza, none, 1.25);
check("Whitefield raises delivery fee", farArea.find((r) => r.platform === "swiggy")!.deliveryFee > swiggyBase.deliveryFee);

const html = renderToStaticMarkup(<App />);
for (const needle of [
  "Smart Order Verdict",
  "HSR Layout, Bengaluru",
  "Menu Markup +",
  "Margherita Pizza",
  "Order Best Deal",
  "Swiggy One",
  "Zomato Gold",
  "Domino&#x27;s Cheesy Rewards",
  "Split Cart Savings",
  "Peak Rush",
  "Spill-Proof",
  "Net payable",
]) {
  check(`render contains "${needle}"`, html.includes(needle));
}

console.log(failures.length === 0 ? "\nALL CHECKS PASSED" : `\n${failures.length} FAILURE(S)`);
if (failures.length > 0) process.exitCode = 1;
