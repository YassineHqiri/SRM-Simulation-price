//! Tariff rules loaded from JSON, so prices can change without rebuilding the engine.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

/// Full set of rules for one tariff version.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Rules {
    /// Human-readable version label, e.g. "TEST-2026-01".
    pub version: String,
    /// Set to true for placeholder values that are NOT official SRM figures.
    pub is_test_data: bool,
    /// VAT rate as a fraction, e.g. 0.20 for 20 %.
    pub vat_rate: f64,
    /// Electricity participation rules.
    pub electricity: ElectricityRules,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ElectricityRules {
    /// Participation price in DH per m² of built floor area, keyed by project type.
    pub rate_per_m2: BTreeMap<String, f64>,
    /// Length of network (metres) included in the base price before cable charges apply.
    pub free_distance_m: f64,
    /// Cable cost in DH per metre beyond the free distance, keyed by network level ("lv" or "mv").
    pub cable_per_m: BTreeMap<String, f64>,
}

impl Rules {
    /// Parse rules from a JSON string.
    pub fn from_json(text: &str) -> Result<Self, serde_json::Error> {
        serde_json::from_str(text)
    }
}
