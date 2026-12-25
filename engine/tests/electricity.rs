use engine::{calculate_electricity, CalcError, ElectricityRequest, Rules};

const RULES_JSON: &str = include_str!("../../data/sample/rules.test.json");

fn rules() -> Rules {
    Rules::from_json(RULES_JSON).expect("sample rules must parse")
}

fn req(project: &str, area: f64, distance: f64, level: &str) -> ElectricityRequest {
    ElectricityRequest {
        project_type: project.to_string(),
        floor_area_m2: area,
        distance_m: distance,
        network_level: level.to_string(),
    }
}

#[test]
fn sample_rules_parse_and_are_marked_as_test() {
    let r = rules();
    assert!(r.is_test_data, "sample rules must be flagged as test data");
    assert_eq!(r.vat_rate, 0.20);
}

#[test]
fn within_free_distance_only_base_price() {
    // 1000 m² habitat × 38 DH/m² = 38 000 DH; distance 50 m < 100 m free -> no cable
    let q = calculate_electricity(&rules(), &req("hab", 1000.0, 50.0, "lv")).unwrap();
    assert_eq!(q.lines.len(), 1);
    assert_eq!(q.subtotal_ht, 38_000.00);
    assert_eq!(q.vat, 7_600.00);
    assert_eq!(q.total_ttc, 45_600.00);
}

#[test]
fn beyond_free_distance_adds_cable_line() {
    // villa 300 m² × 36 = 10 800 DH
    // distance 250 m - 100 free = 150 m × 1200 DH/m (lv) = 180 000 DH
    // subtotal 190 800; VAT 38 160; total 228 960
    let q = calculate_electricity(&rules(), &req("villa", 300.0, 250.0, "lv")).unwrap();
    assert_eq!(q.lines.len(), 2);
    assert_eq!(q.lines[0].amount, 10_800.00);
    assert_eq!(q.lines[1].amount, 180_000.00);
    assert_eq!(q.subtotal_ht, 190_800.00);
    assert_eq!(q.vat, 38_160.00);
    assert_eq!(q.total_ttc, 228_960.00);
}

#[test]
fn exactly_at_free_distance_has_no_cable() {
    let q = calculate_electricity(&rules(), &req("hab", 100.0, 100.0, "mv")).unwrap();
    assert_eq!(q.lines.len(), 1);
    assert_eq!(q.subtotal_ht, 3_800.00);
}

#[test]
fn mv_cable_uses_mv_rate() {
    // com 200 m² × 99 = 19 800; distance 110 m -> 10 m × 2500 = 25 000
    let q = calculate_electricity(&rules(), &req("com", 200.0, 110.0, "mv")).unwrap();
    assert_eq!(q.lines[1].amount, 25_000.00);
    assert_eq!(q.subtotal_ht, 44_800.00);
}

#[test]
fn zero_area_gives_only_cable_cost() {
    let q = calculate_electricity(&rules(), &req("hab", 0.0, 300.0, "lv")).unwrap();
    assert_eq!(q.lines[0].amount, 0.00);
    assert_eq!(q.subtotal_ht, 240_000.00);
}

#[test]
fn unknown_project_type_is_an_error() {
    let err = calculate_electricity(&rules(), &req("castle", 100.0, 0.0, "lv")).unwrap_err();
    assert_eq!(err, CalcError::UnknownProjectType("castle".into()));
}

#[test]
fn unknown_network_level_is_an_error() {
    let err = calculate_electricity(&rules(), &req("hab", 100.0, 0.0, "hv")).unwrap_err();
    assert_eq!(err, CalcError::UnknownNetworkLevel("hv".into()));
}

#[test]
fn negative_or_nan_inputs_are_rejected() {
    assert_eq!(
        calculate_electricity(&rules(), &req("hab", -1.0, 0.0, "lv")).unwrap_err(),
        CalcError::InvalidNumber("floor_area_m2")
    );
    assert_eq!(
        calculate_electricity(&rules(), &req("hab", 10.0, f64::NAN, "lv")).unwrap_err(),
        CalcError::InvalidNumber("distance_m")
    );
}

#[test]
fn quote_carries_rules_version() {
    let q = calculate_electricity(&rules(), &req("hab", 10.0, 0.0, "lv")).unwrap();
    assert_eq!(q.rules_version, "TEST-2026-01");
    assert!(q.is_test_data);
}
