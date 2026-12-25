//! Multi-network project quote, matching the V2 simulator's model:
//! catalogue items (unit / unit+surface / area modes), three networks
//! (electricity, water, sanitation), and the stormwater charge per hectare.
//!
//! The formulas below are a direct port of V2's JavaScript (`calcItem`,
//! `computeTotals`), so the numbers stay identical after the move to Rust.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::fmt;

/// How a catalogue item's quantity is measured.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Mode {
    /// Priced per unit (lots, students, rooms...).
    Unit,
    /// Priced per unit, scaled by the surface of each unit.
    UnitSurf,
    /// Priced per hectare.
    Area,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct NetworkRates {
    pub elec: f64,
    pub eau: f64,
    pub assain: f64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CatalogItem {
    pub title: String,
    pub category: String,
    pub mode: Mode,
    pub unit_label: String,
    pub default_qty: f64,
    pub default_surf_m2: f64,
    pub default_area_ha: f64,
    pub kva_per_unit: f64,
    pub rates: NetworkRates,
}

/// Catalogue rules, loaded from JSON (see `data/sample/catalog.test.json`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CatalogRules {
    pub version: String,
    pub is_test_data: bool,
    pub pluvial_rate_per_ha: f64,
    pub items: BTreeMap<String, CatalogItem>,
}

impl CatalogRules {
    pub fn from_json(text: &str) -> Result<Self, serde_json::Error> {
        serde_json::from_str(text)
    }
}

/// Which networks the client wants connected.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Networks {
    pub elec: bool,
    pub eau: bool,
    pub assain: bool,
}

/// One line the client added to the project.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ItemInput {
    pub catalog_id: String,
    /// Used by `unit` and `unit_surf` modes.
    pub qty: f64,
    /// Used by `unit_surf` mode (m² per unit).
    pub surf_m2: f64,
    /// Used by `area` mode (hectares).
    pub area_ha: f64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ProjectRequest {
    pub networks: Networks,
    /// Client declares natural drainage, so no stormwater charge.
    pub stormwater_exempt: bool,
    /// Land area for the stormwater charge, in hectares.
    pub land_area_ha: Option<f64>,
    pub items: Vec<ItemInput>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RowQuote {
    pub catalog_id: String,
    pub title: String,
    pub description: String,
    /// Approximate power in kVA for this line.
    pub kva: i64,
    pub elec: i64,
    pub eau: i64,
    pub assain: i64,
    pub total: i64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ProjectQuote {
    pub rows: Vec<RowQuote>,
    pub elec: i64,
    pub eau: i64,
    pub assain: i64,
    pub pluvial: i64,
    /// True when the land area is missing and no exemption is declared:
    /// the stormwater charge must be studied, not priced.
    pub pluvial_needs_study: bool,
    pub total: i64,
    pub catalog_version: String,
    pub is_test_data: bool,
}

#[derive(Debug, Clone, PartialEq)]
pub enum ProjectError {
    UnknownCatalogItem(String),
    InvalidNumber(&'static str),
}

impl fmt::Display for ProjectError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ProjectError::UnknownCatalogItem(id) => write!(f, "unknown catalogue item: {id}"),
            ProjectError::InvalidNumber(field) => write!(f, "invalid number for {field}"),
        }
    }
}

impl std::error::Error for ProjectError {}

/// Round half away from zero, as JavaScript's Math.round does for positive values.
fn round_i(x: f64) -> i64 {
    x.round() as i64
}

fn check_non_negative(v: f64, field: &'static str) -> Result<(), ProjectError> {
    if v.is_finite() && v >= 0.0 {
        Ok(())
    } else {
        Err(ProjectError::InvalidNumber(field))
    }
}

/// Price one catalogue line. Returns (factor, kva, description).
fn line_factor(def: &CatalogItem, input: &ItemInput) -> (f64, f64, String) {
    match def.mode {
        Mode::Area => (
            input.area_ha,
            input.area_ha * def.kva_per_unit,
            format!("{} {}", input.area_ha, def.unit_label),
        ),
        Mode::UnitSurf => {
            // Units smaller than 120 m² are never priced below 0.6 of a unit.
            let scale = (input.surf_m2 / 120.0).max(0.6);
            (
                input.qty * scale,
                input.qty * def.kva_per_unit,
                format!("{} {} · {} m²", input.qty, def.unit_label, input.surf_m2),
            )
        }
        Mode::Unit => (
            input.qty,
            input.qty * def.kva_per_unit,
            format!("{} {}", input.qty, def.unit_label),
        ),
    }
}

/// Calculate the full project quote.
pub fn calculate_project(
    catalog: &CatalogRules,
    req: &ProjectRequest,
) -> Result<ProjectQuote, ProjectError> {
    let mut rows = Vec::with_capacity(req.items.len());
    let (mut elec, mut eau, mut assain) = (0i64, 0i64, 0i64);

    for input in &req.items {
        let def = catalog
            .items
            .get(&input.catalog_id)
            .ok_or_else(|| ProjectError::UnknownCatalogItem(input.catalog_id.clone()))?;

        check_non_negative(input.qty, "qty")?;
        check_non_negative(input.surf_m2, "surf_m2")?;
        check_non_negative(input.area_ha, "area_ha")?;

        let (factor, kva, description) = line_factor(def, input);

        let e = if req.networks.elec { round_i(def.rates.elec * factor) } else { 0 };
        let w = if req.networks.eau { round_i(def.rates.eau * factor) } else { 0 };
        let a = if req.networks.assain { round_i(def.rates.assain * factor) } else { 0 };

        elec += e;
        eau += w;
        assain += a;

        rows.push(RowQuote {
            catalog_id: input.catalog_id.clone(),
            title: def.title.clone(),
            description,
            kva: round_i(kva),
            elec: e,
            eau: w,
            assain: a,
            total: e + w + a,
        });
    }

    let (pluvial, pluvial_needs_study) = if req.stormwater_exempt {
        (0, false)
    } else {
        match req.land_area_ha {
            Some(ha) if ha > 0.0 => {
                check_non_negative(ha, "land_area_ha")?;
                (round_i(ha * catalog.pluvial_rate_per_ha), false)
            }
            _ => (0, true),
        }
    };

    Ok(ProjectQuote {
        rows,
        elec,
        eau,
        assain,
        pluvial,
        pluvial_needs_study,
        total: elec + eau + assain + pluvial,
        catalog_version: catalog.version.clone(),
        is_test_data: catalog.is_test_data,
    })
}
