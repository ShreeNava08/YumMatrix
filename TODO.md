# YumMatrix — ToDo

## 1. Smart top bar
- [x] Location selector set to "HSR Layout, Bengaluru" (plus four other Bengaluru areas that scale delivery fees and ETAs).
- [x] Dish search bar with 4 clickable presets: "Margherita Pizza", "Hyderabadi Chicken Biryani", "Paneer Tikka Roll", "Ghee Roast Masala Dosa".
- [x] Membership toggles (Swiggy One, Zomato Gold, EatClub) that dynamically recalculate delivery fees and discounts when clicked.

## 2. 4-platform side-by-side comparison grid
- [x] Compare Swiggy, Zomato, Direct Restaurant App and ONDC / Magicpin.
- [x] Menu base price vs true dine-in price, with a red "Menu Markup +22%" alert badge when inflated.
- [x] Full fee breakdown: delivery + packaging + platform fee + GST (plus surge when active).
- [x] Net payable final price after best coupon and toggled memberships.
- [x] Real delivery time (ETA) + kitchen load status (Low Load / Peak Rush).
- [x] Quality, portion & packaging score (e.g. 4.6★ | Generous Portion | Spill-Proof).
- [x] Working sort filter (cheapest, fastest, best value) that re-orders cards smoothly.

## 3. AI "Smart Order Verdict" banner
- [x] Automatically highlights the Cheapest Option and the Fastest Delivery.
- [x] Surge/Wait Advisor (e.g. "Rain surge active on Zomato (+₹35). Order Direct now to save ₹110") that reacts to memberships, dish and area, plus a membership tip tile.

## 4. Cart optimizer & savings calculator
- [x] Quick toggle for "Single Order vs. Split Cart Savings".
- [x] Slider/counter showing monthly (and yearly) savings from using YumMatrix.
- [x] Direct "Order Best Deal →" button on each platform card and in the optimizer.

## 5. UI and delivery
- [x] Ultra-clean modern dark-mode SaaS dashboard with vibrant orange, emerald green and red alert badges that reads clearly on a big screen.
- [x] Every toggle, preset dish and sort filter works smoothly with transition animations (animated prices and FLIP card reordering).
- [x] Dev preview running on port 3000; static build configured; checkpoint saved and site published.

## 6. Midnight & Saffron upgrade
- [x] Free-text Location Input Bar (default "HSR Layout, Bengaluru") replacing the 5-location dropdown.
- [x] "📍 Detect Current Location" button using the Geolocation API, with instant fallback to "27th Main, HSR Layout, Bengaluru" when permission is blocked; ETAs and surge recalculate on every location change.
- [x] Unlimited custom dish search: keep the 4 presets and generate varied prices, markups and ETAs for any typed dish (Cold Coffee, Paneer Butter Masala, Burger…) across all four platforms.
- [x] Midnight & Saffron theme: #0A0D14 obsidian background, #131824 glassmorphic cards with 1px borders, #FF6B00 orange accents, #10B981 emerald savings, #EF4444 crimson markup warnings.
- [x] #1 card gets a glowing emerald border and a "🏆 BEST DEAL — SAVE ₹X" badge.
- [x] Huge bold final net payable price with a collapsible itemised breakdown (base vs dine-in, coupon, membership, delivery, packaging, platform fee, GST, surge, total).
- [x] Sort tabs: "Lowest Final Price", "Fastest Delivery", "Highest Quality Score", with smooth membership-triggered transitions.

## 7. YumMatrix light redesign (Stripe/Apple inspired)
- [x] Renamed the product from CraveCheck to YumMatrix across logo, header branding, page title, favicon and docs; dark theme removed.
- [x] Light mode: #FAF9F6 warm porcelain base with soft blurred ambient gradient blobs (peach #FFF1E6, mint #ECFDF5 when savings unlock, sky #F0F9FF) that transition on search, GPS and membership changes.
- [x] Pulsing "● YumMatrix Live Engine Active" status pill in the header.
- [x] Palette: white cards with 0 10px 30px rgba(0,0,0,0.05) shadows and #E5E7EB borders, #111827/#4B5563 typography, #FF5A1F orange, #059669 emerald, #E11D48 coral.
- [x] Bento layout: floating nav (brand, unified location + search pill with GPS, membership pills) and a 3-card executive summary strip (best overall deal, fastest delivery, fake discount alert).
- [x] 4-column grid: emerald top accent bar and #F0FDF4 tint on the winner, 32px bold final payable price, clean fee list, value score progress bar, generous whitespace.
- [x] Membership option "EatClub" replaces Domino's Cheesy Rewards; sort mode "highest quality score" replaces the old value sort.
