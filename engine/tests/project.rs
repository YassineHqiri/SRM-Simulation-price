use engine::{calculate_project, CatalogRules, ItemInput, Networks, ProjectError, ProjectRequest};

const CATALOG_JSON: &str = include_str!("../../data/sample/catalog.test.json");

fn catalog() -> CatalogRules {
    CatalogRules::from_json(CATALOG_JSON).expect("catalog sample must parse")
}

fn all_networks() -> Networks {
    Networks { elec: true, eau: true, assain: true }
}

fn item(id: &str, qty: f64, surf: f64, area: f64) -> ItemInput {
    ItemInput { catalog_id: id.into(), qty, surf_m2: surf, area_ha: area }
}

fn request(items: Vec<ItemInput>, land: Option<f64>, exempt: bool) -> ProjectRequest {
    ProjectRequest {
        networks: all_networks(),
        stormwater_exempt: exempt,
        land_area_ha: land,
        items,
    }
}

#[test]
fn catalog_sample_parses_and_is_test_data() {
    let c = catalog();
    assert!(c.is_test_data);
    assert_eq!(c.pluvial_rate_per_ha, 38_000.0);
    assert_eq!(c.items.len(), 11);
}

#[test]
fn unit_surf_above_120m2_scales_by_surface() {
    // 24 lots × (140/120) = 28 units; elec 6800×28=190 400; eau 4200×28=117 600; assain 5100×28=142 800
    let q = calculate_project(&catalog(), &request(vec![item("lots_habitat", 24.0, 140.0, 0.0)], None, true)).unwrap();
    let r = &q.rows[0];
    assert_eq!(r.elec, 190_400);
    assert_eq!(r.eau, 117_600);
    assert_eq!(r.assain, 142_800);
    assert_eq!(r.kva, 84); // 24 × 3.5
}

#[test]
fn unit_surf_below_120m2_is_floored_at_0_6() {
    // 2 lots × max(0.6, 50/120) = 2 × 0.6 = 1.2 units; elec 6800×1.2 = 8 160
    let q = calculate_project(&catalog(), &request(vec![item("lots_habitat", 2.0, 50.0, 0.0)], None, true)).unwrap();
    assert_eq!(q.rows[0].elec, 8_160);
}

#[test]
fn unit_mode_uses_quantity_only() {
    // 40 rooms: elec 5200×40=208 000; eau 3600×40=144 000; assain 4100×40=164 000; kva 40×3=120
    let q = calculate_project(&catalog(), &request(vec![item("hotel", 40.0, 0.0, 0.0)], None, true)).unwrap();
    let r = &q.rows[0];
    assert_eq!((r.elec, r.eau, r.assain), (208_000, 144_000, 164_000));
    assert_eq!(r.kva, 120);
}

#[test]
fn area_mode_uses_hectares() {
    // 1.5 ha: elec 42 000×1.5=63 000; eau 28 000×1.5=42 000; assain 34 000×1.5=51 000
    // kva 1.5×35 = 52.5 → rounds to 53 (same as JavaScript Math.round)
    let q = calculate_project(&catalog(), &request(vec![item("tourisme_proj", 1.0, 0.0, 1.5)], None, true)).unwrap();
    let r = &q.rows[0];
    assert_eq!((r.elec, r.eau, r.assain), (63_000, 42_000, 51_000));
    assert_eq!(r.kva, 53);
}

#[test]
fn v2_sample_project_totals_match_v2_javascript() {
    // V2 "Exemple rapide": 24 lots 140 m² + 6 commerces 85 m², land 3.5 ha
    // Expected from V2 computeTotals(): elec 226 525, eau 138 000, assain 166 600,
    // pluvial 133 000, total 664 125
    let items = vec![item("lots_habitat", 24.0, 140.0, 0.0), item("commerces", 6.0, 85.0, 0.0)];
    let q = calculate_project(&catalog(), &request(items, Some(3.5), false)).unwrap();
    assert_eq!(q.elec, 226_525);
    assert_eq!(q.eau, 138_000);
    assert_eq!(q.assain, 166_600);
    assert_eq!(q.pluvial, 133_000);
    assert_eq!(q.total, 664_125);
    assert!(!q.pluvial_needs_study);
}

#[test]
fn disabled_network_contributes_zero() {
    let mut req = request(vec![item("hotel", 40.0, 0.0, 0.0)], None, true);
    req.networks.eau = false;
    let q = calculate_project(&catalog(), &req).unwrap();
    assert_eq!(q.eau, 0);
    assert_eq!(q.elec, 208_000);
    assert_eq!(q.total, 208_000 + 164_000);
}

#[test]
fn stormwater_exemption_removes_charge() {
    let q = calculate_project(&catalog(), &request(vec![], Some(5.0), true)).unwrap();
    assert_eq!(q.pluvial, 0);
    assert!(!q.pluvial_needs_study);
}

#[test]
fn missing_land_area_flags_study_instead_of_pricing() {
    let q = calculate_project(&catalog(), &request(vec![], None, false)).unwrap();
    assert_eq!(q.pluvial, 0);
    assert!(q.pluvial_needs_study);
}

#[test]
fn zero_land_area_flags_study() {
    let q = calculate_project(&catalog(), &request(vec![], Some(0.0), false)).unwrap();
    assert!(q.pluvial_needs_study);
}

#[test]
fn unknown_catalog_item_is_rejected() {
    let err = calculate_project(&catalog(), &request(vec![item("castle", 1.0, 0.0, 0.0)], None, true)).unwrap_err();
    assert_eq!(err, ProjectError::UnknownCatalogItem("castle".into()));
}

#[test]
fn negative_quantity_is_rejected() {
    let err = calculate_project(&catalog(), &request(vec![item("hotel", -1.0, 0.0, 0.0)], None, true)).unwrap_err();
    assert_eq!(err, ProjectError::InvalidNumber("qty"));
}

#[test]
fn total_is_sum_of_networks_and_pluvial() {
    let items = vec![item("villas", 4.0, 320.0, 0.0), item("equip_public", 1.0, 450.0, 0.0)];
    let q = calculate_project(&catalog(), &request(items, Some(1.0), false)).unwrap();
    assert_eq!(q.total, q.elec + q.eau + q.assain + q.pluvial);
    assert_eq!(q.pluvial, 38_000);
}
