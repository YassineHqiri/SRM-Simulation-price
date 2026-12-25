//! SRM Marrakech-Safi connection cost engine.
//!
//! Rules are data (JSON), calculation is pure code. No network or file access here.
//! The JavaScript API lives in `wasm.rs` and is compiled only with the `wasm` feature.

pub mod api;
pub mod calc;
pub mod project;
pub mod rules;

#[cfg(feature = "wasm")]
pub mod wasm;

pub use api::quote_from_json;
pub use calc::{calculate_electricity, CalcError, ElectricityRequest, LineItem, Quote};
pub use project::{
    calculate_project, CatalogRules, ItemInput, Mode, Networks, ProjectError, ProjectQuote,
    ProjectRequest, RowQuote,
};
pub use rules::Rules;
