//! Price calculation. Pure functions: same inputs always give the same output.

use crate::rules::Rules;
use serde::{Deserialize, Serialize};
use std::fmt;

/// Input for one electricity participation quote.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ElectricityRequest {
    /// Project type key, must exist in `rules.electricity.rate_per_m2`.
    pub project_type: String,
    /// Built floor area in m².
    pub floor_area_m2: f64,
    /// Distance in metres from the project to the nearest network point.
    pub distance_m: f64,
    /// Network level the cable connects to: "lv" or "mv".
    pub network_level: String,
}

/// One priced line in the quote.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct LineItem {
    pub label: String,
    pub amount: f64,
}

/// Full quote returned to the caller.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Quote {
    pub lines: Vec<LineItem>,
    pub subtotal_ht: f64,
    pub vat: f64,
    pub total_ttc: f64,
    pub rules_version: String,
    pub is_test_data: bool,
}

#[derive(Debug, Clone, PartialEq)]
pub enum CalcError {
    UnknownProjectType(String),
    UnknownNetworkLevel(String),
    InvalidNumber(&'static str),
}

impl fmt::Display for CalcError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            CalcError::UnknownProjectType(t) => write!(f, "unknown project type: {t}"),
            CalcError::UnknownNetworkLevel(l) => write!(f, "unknown network level: {l}"),
            CalcError::InvalidNumber(field) => write!(f, "invalid number for {field}"),
        }
    }
}

impl std::error::Error for CalcError {}

/// Round to centimes (2 decimals). Money is rounded only once, at the end of each line.
fn round2(x: f64) -> f64 {
    (x * 100.0).round() / 100.0
}

/// Calculate an electricity participation quote.
pub fn calculate_electricity(rules: &Rules, req: &ElectricityRequest) -> Result<Quote, CalcError> {
    if !req.floor_area_m2.is_finite() || req.floor_area_m2 < 0.0 {
        return Err(CalcError::InvalidNumber("floor_area_m2"));
    }
    if !req.distance_m.is_finite() || req.distance_m < 0.0 {
        return Err(CalcError::InvalidNumber("distance_m"));
    }

    let elec = &rules.electricity;

    let rate = elec
        .rate_per_m2
        .get(&req.project_type)
        .ok_or_else(|| CalcError::UnknownProjectType(req.project_type.clone()))?;

    let cable_rate = elec
        .cable_per_m
        .get(&req.network_level)
        .ok_or_else(|| CalcError::UnknownNetworkLevel(req.network_level.clone()))?;

    let base = round2(req.floor_area_m2 * rate);

    let chargeable_m = (req.distance_m - elec.free_distance_m).max(0.0);
    let cable = round2(chargeable_m * cable_rate);

    let mut lines = vec![LineItem {
        label: format!(
            "Participation électricité ({}) : {} m² × {} DH/m²",
            req.project_type, req.floor_area_m2, rate
        ),
        amount: base,
    }];

    if cable > 0.0 {
        lines.push(LineItem {
            label: format!(
                "Extension réseau {} : {} m × {} DH/m",
                req.network_level, chargeable_m, cable_rate
            ),
            amount: cable,
        });
    }

    let subtotal_ht = round2(lines.iter().map(|l| l.amount).sum());
    let vat = round2(subtotal_ht * rules.vat_rate);
    let total_ttc = round2(subtotal_ht + vat);

    Ok(Quote {
        lines,
        subtotal_ht,
        vat,
        total_ttc,
        rules_version: rules.version.clone(),
        is_test_data: rules.is_test_data,
    })
}
