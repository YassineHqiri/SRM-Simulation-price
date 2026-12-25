# SRM-Marrakech Infrastructure Participation Cost Simulator

## Current status (summary)

The project is moving from a JavaScript prototype to a Rust engine plus a WordPress plugin. The goal: the client marks their location on a map, the simulator finds the nearest MV post, MV/LV post or LV network, and gives a price estimate.

### Done
- **Plan** agreed and saved in `plan.txt` (same content as the approved plan).
- **Rust toolchain** installed (rustup, Rust 1.100.1, `wasm32-unknown-unknown` target).
- **Engine crate** `engine/` created:
  - `src/rules.rs`: loads tariff rules from JSON, so prices can change without code changes.
  - `src/calc.rs`: electricity quote. Base price = floor area × rate per m² for the project type; cable charge = metres beyond the free distance × rate for the network level (LV or MV); then VAT (20 %) and total. Amounts are rounded to centimes.
  - `tests/electricity.rs`: 10 tests with hand-calculated totals, covering the free-distance boundary, MV and LV rates, and invalid input.
- **Sample rules** `data/sample/rules.test.json`, flagged `is_test_data: true`. **All values are placeholders, not official SRM figures.** Quotes carry this flag.

### Verified
- `cargo test` in `engine/`: 10 passed, 0 failed.
- `cargo build --target wasm32-unknown-unknown --release`: succeeded.

### Not done yet
- Official SRM Marrakech tariffs and distance rules (needed to replace the test values).
- GIS data: the sample network and the import format are not known yet.
- WebAssembly build (`engine/pkg/`) and the JavaScript API `SrmEngine`, built with `wasm-pack`.
- `V2.html` now prices everything through the Rust engine. Its old JavaScript formulas were removed; the original is kept as `V2.original.html`.
- Checks: 27 native Rust tests; 12 JavaScript smoke checks (`engine/js-test/check.mjs`); a parity test that compares V2's original formulas with the engine over 2 000 random projects (`engine/js-test/parity.mjs`, 0 mismatches); and a headless-Chrome check of the sample project (664 125 DH) and of the error message when the engine is unavailable.
- Run V2 through a local server, not by double-clicking: `php -S localhost:8000` from `Semulator/`, then open `http://localhost:8000/V2.html`.
- The map is not part of this version.
- Git repository for `Semulator/` (step 2 of the plan).
- WordPress plugin: shortcode, nearest-post search endpoint, map, admin import screen.

### Known issues in the old prototype
- `calculations.js` reads `tariffs.srm_marrakech.tvaRate` from an object that is already `srm_marrakech`, so step 3 of the wizard fails.
- The prototype was never run, so the "Production Ready" claim below is not verified. Treat the legacy section as reference only; it will be replaced by the plugin.

---

## Legacy prototype (JavaScript, reference only)

## 📋 Project Overview

This is a **sophisticated infrastructure participation cost simulator** built for **SRM-Marrakech** (Société de Régulation et de Modulation - Marrakech). It helps clients estimate the fees required to connect new developments to electricity, water, and wastewater networks.

## 🎯 Purpose

The simulator allows clients to:
- **Estimate participation costs** for infrastructure connections
- **Understand cost breakdown** by network type (electricity, water, wastewater, stormwater)
- **Explore different project scenarios** (types, sizes, networks)
- **Calculate total expenses** including taxes
- **Download detailed estimations** for their records

## ✨ Features

### 1. **3-Step Wizard Interface**
   - **Step 1**: Project Information (name, location, type, networks, land area)
   - **Step 2**: Project Components (dynamic fields based on project type)
   - **Step 3**: Estimation Results (detailed breakdown and totals)

### 2. **12+ Project Types**
   - Habitat (logements, villas, social, rural)
   - Activités (commerces, équipements, administration)
   - Tourisme & Industrie (tourisme, hôtels, lots industriels, unités industrielles)

### 3. **Network Calculations**
   - **Electricity**: Base tariffs + optional HTA/transformer/BT components
   - **Water**: Area-based or flow-based calculations with operator coefficients
   - **Wastewater**: Housing unit or area-based calculations
   - **Stormwater**: Per-hectare calculation with exemption option

### 4. **Dynamic Form Fields**
   - Form shows only relevant fields based on project type selected
   - Auto-calculates power, water flow, and other estimates
   - Mode d'alimentation (HTA/BT) selection for electrical infrastructure

### 5. **Comprehensive Tariff Matrix**
   - SRM-CS tariff rates adapted for Marrakech-Safi
   - Single operator (SRM-Marrakech-Safi) with unified tariffs
   - Electricity, water, wastewater, and stormwater rates included

### 6. **Result Display**
   - Line-by-line breakdown with calculation formulas shown
   - Subtotal HT, TVA (20%), and Total TTC
   - Project summary and all relevant details
   - Download estimation as text file

## 🏗️ Calculation Engine

### Networks Calculated:

1. **Electricity Participation (PIe)**
   - Base: `tariff × floor_area` or `powerTariff × power_kVA`
   - Components: HTA + Transformer + BT surcharges
   - Formula shown: e.g., "38 DH/m² × 1000 m² = 38,000 DH"

2. **Water Participation (PIo)**
   - Base: `tariff × floor_area`
   - Flow estimation based on project type and area
   - Formula shown: "24 DH/m² × 1000 m² = 24,000 DH"

3. **Wastewater Participation (PIa)**
   - Base: `tariff × floor_area` or `housing_units × 100 m²`
   - Formula shown: "52 DH/m² × 1000 m² = 52,000 DH"

4. **Stormwater Contribution**
   - `stormwater_rate × land_area`
   - Formula shown: "300,000 DH/ha × 1.5 ha = 450,000 DH"
   - Exemptible for natural drainage systems

### Final Calculation:
```
Total HT = Electricity + Water + Wastewater + Stormwater
TVA (20%) = Total HT × 0.20
Total TTC = Total HT + TVA
```

## 🔧 Technical Stack

- **Frontend**: Vanilla JavaScript (ES6+)
- **UI Framework**: None (pure HTML/CSS)
- **Build**: No build step required
- **Browser Support**: Modern browsers (ES6+, CSS Grid/Flexbox)

## 📁 Project Structure

```
Semulator/
├── index.html              # Main 3-step wizard interface
├── styles.css              # Responsive styling + wizard components
├── config.js               # Tariffs, project types, field definitions
├── calculations.js         # Calculation engines for each network
├── script.js               # Wizard orchestration & form management
├── README.md               # This documentation
└── site.4d98d71d1d.js      # Legacy minified reference
```

## 🚀 How to Use

### For Users:
1. Open `index.html` in a web browser
2. **Step 1**: Select project details (type, networks, location, land area)
3. **Step 2**: Enter component details (power, flow, units, etc.)
4. **Step 3**: View estimated costs and download the estimation

### For Developers:

**Local Testing:**
```bash
# Open in browser
open index.html
# or use a local server
python -m http.server 8000
# then visit: http://localhost:8000
```

**Configuration Changes:**
- Edit `config.js` to modify tariffs, project types, or field definitions
- Edit `calculations.js` to change calculation logic
- Edit `index.html` to modify form structure
- Edit `styles.css` for styling updates

## 📊 Tariff Structure

### Electricity (DH/m²) - By Project Type:
| Type | Base | HTA | Transformer | BT |
|------|------|-----|-------------|-----|
| Habitat | 38 | 21 | 24 | 14 |
| Villa | 36 | 21 | 24 | 14 |
| Commerce | 99 | 30 | 35 | 20 |
| Industrie | 45 | 30 | 35 | 20 |

### Water (DH/m²) - By Project Type:
| Type | Tariff |
|------|--------|
| Habitat | 24 |
| Villa | 46 |
| Commerce | 26 |
| Industrie | 22 |

### Wastewater (DH/m²) - By Project Type:
| Type | Tariff |
|------|--------|
| Habitat | 52 |
| Villa | 114 |
| Commerce | 65 |
| Industrie | 70 |

### Stormwater:
- **Rate**: 300,000 DH/hectare
- **Exemptible**: Yes (natural drainage)

## 🧪 Testing & Verification

### Form Flow:
- [ ] All 12+ project types appear in Step 1
- [ ] Selecting different types shows correct fields in Step 2
- [ ] Networks can be selected/deselected
- [ ] Land area input updates stormwater display
- [ ] Previous/Next buttons work correctly
- [ ] Progress bar updates properly

### Calculations:
- [ ] Electricity: (rate × area) + components = displayed total
- [ ] Water: rate × area = displayed total
- [ ] Wastewater: rate × area = displayed total
- [ ] Stormwater: rate × hectares = displayed total (or 0 if exempted)
- [ ] TVA: subtotal × 0.20 = shown amount
- [ ] Total TTC: subtotal + TVA = shown amount

### Results Display:
- [ ] All costs shown with calculation formulas
- [ ] Breakdown items show only selected networks
- [ ] Project summary displays correct type and networks
- [ ] Download creates valid text file with all details

### Edge Cases:
- [ ] Single network selected (others hidden)
- [ ] All networks selected
- [ ] Stormwater exemption removes cost
- [ ] Very large land areas handled correctly
- [ ] Zero values handled gracefully
- [ ] Mobile responsive (tested on 480px, 768px, 1024px+)

## 📱 Responsive Design

- **Desktop** (1024px+): Full 3-step wizard, all components visible
- **Tablet** (768px): Stacked layout, touch-friendly buttons
- **Mobile** (480px): Full-width steps, optimized form inputs

## 🌐 Localization

- **Language**: French
- **Currency**: Moroccan Dirham (DH)
- **Date Format**: fr-FR (DD/MM/YYYY)
- **Target Market**: Marrakech-Safi Region, Morocco

## 📝 Important Notes

- ⚠️ **Estimation Status**: Indicative and non-contractual
- ✅ **Official Quote**: Only SRM's official quote (after document review) is binding
- 📋 **Required Documents**: "Ne Varietur" approved plans, property title, technical documents
- 🏗️ **Typical Timeline**: Varies by project complexity and document completeness

## 🔒 Disclaimer

```
Cette estimation est indicative et non contractuelle.
Seul le devis établi par la SRM, après traitement du
dossier complet et sur la base des plans approuvés
"Ne Varietur", est définitif.
```

## 👥 Support

For questions or issues:
- **Email**: contact@srm-marrakech.ma
- **Phone**: +212 5XX XXX XXX
- **In Person**: Visit your local SRM office

## 📋 Configuration References

### File: config.js
- `OPERATORS`: Regional operator definitions
- `PROJECT_TYPES`: 12+ project type definitions with categories
- `TARIFFS`: Complete tariff matrix for all networks
- `FIELD_DEFINITIONS`: Form field metadata (labels, units, helpers)
- `FIELD_VISIBILITY`: Which fields appear for each project type
- `NETWORKS`: Network service definitions

### File: calculations.js
- `calculateElectricity()`: Electricity cost calculation
- `calculateWater()`: Water cost calculation
- `calculateWastewater()`: Wastewater cost calculation
- `calculateStormwater()`: Stormwater cost calculation
- `aggregateCosts()`: Combines all and applies TVA
- `calculateParticipation()`: Main orchestrator function

### File: script.js
- `nextStep()` / `previousStep()`: Navigation functions
- `saveFormState()` / `restoreFormState()`: State management
- `performCalculation()`: Triggers all calculations
- `downloadEstimate()`: Generates text file export
- `updateStep2Components()`: Dynamic field visibility

---

**Project**: SRM-Marrakech Infrastructure Participation Simulator
**Version**: 1.0.0
**Last Updated**: 2026-12-22
**Status**: Production Ready ✅

For implementation details, see `/plan` or review individual file comments.

The Rust engine now covers V2's full pricing model, and all 23 tests pass. I haven't changed V2.html yet.

What I did
- New file engine/src/project.rs: calculates a project quote for the three networks (electricity, water, sanitation). It handles the three quantity modes (per unit, per unit with surface, per hectare), the 0.6 minimum for small units, and the stormwater charge at 38 000 DH/ha, with exemption and "needs study" handling.
- New file data/sample/catalog.test.json: V2's 11 catalogue items and their rates, marked is_test_data: true. These are V2's own figures, not official SRM tariffs.
- New file engine/tests/project.rs: 13 tests with hand-worked expected values.

Results
- cargo test: 23 passed, 0 failed (10 existing electricity tests still pass).
- V2's built-in "Exemple rapide" project (24 lots at 140 m² plus 6 shops at 85 m², on 3.5 ha) gives 664 125 DH in Rust, the same total V2's JavaScript computes. That's a good sign the port is faithful.

Still to do (in this order)
1. WebAssembly wrapper: compile the engine for the browser. This needs a tool installed (wasm-bindgen or wasm-pack).
2. Wire V2 to the engine: replace V2's JavaScript pricing (calcItem, computeTotals) with calls to the WASM module.
3. Map card under "Identité & Localisation", with Leaflet from a CDN, search, GPS and a draggable pin, styled with V2's classes.
4. PHP nearest-network endpoint with sample GeoJSON marked as test data.
5. Testing in a browser, including the mobile layout.

Shall I go ahead with step 1 (installing the WebAssembly tooling and building the browser module)?
