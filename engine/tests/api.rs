use engine::quote_from_json;

const CATALOG_JSON: &str = include_str!("../../data/sample/catalog.test.json");

const V2_SAMPLE_REQUEST: &str = r#"{
  "networks": { "elec": true, "eau": true, "assain": true },
  "stormwater_exempt": false,
  "land_area_ha": 3.5,
  "items": [
    { "catalog_id": "lots_habitat", "qty": 24, "surf_m2": 140, "area_ha": 0 },
    { "catalog_id": "commerces", "qty": 6, "surf_m2": 85, "area_ha": 0 }
  ]
}"#;

#[test]
fn json_entry_point_gives_the_same_total_as_the_typed_api() {
    let q = quote_from_json(CATALOG_JSON, V2_SAMPLE_REQUEST).unwrap();
    assert_eq!(q.total, 664_125);
    assert!(q.is_test_data);
}

#[test]
fn invalid_catalogue_json_is_reported_not_panicked() {
    let err = quote_from_json("{ not json", V2_SAMPLE_REQUEST).unwrap_err();
    assert!(err.starts_with("catalogue invalide"), "got: {err}");
}

#[test]
fn invalid_request_json_is_reported_not_panicked() {
    let err = quote_from_json(CATALOG_JSON, r#"{"networks": 5}"#).unwrap_err();
    assert!(err.starts_with("requête invalide"), "got: {err}");
}

#[test]
fn unknown_item_is_reported_with_its_id() {
    let req = r#"{
      "networks": { "elec": true, "eau": true, "assain": true },
      "stormwater_exempt": true, "land_area_ha": null,
      "items": [ { "catalog_id": "castle", "qty": 1, "surf_m2": 0, "area_ha": 0 } ]
    }"#;
    let err = quote_from_json(CATALOG_JSON, req).unwrap_err();
    assert!(err.contains("castle"), "got: {err}");
}
