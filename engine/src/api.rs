//! Plain-Rust entry points that take JSON text. No WebAssembly dependency,
//! so they are covered by the native test suite. `wasm.rs` wraps these for JavaScript.

use crate::project::{calculate_project, CatalogRules, ProjectQuote, ProjectRequest};

/// Parse a catalogue and a request from JSON text, then calculate the quote.
/// Every failure is returned as a readable message, never a panic.
pub fn quote_from_json(catalog_json: &str, request_json: &str) -> Result<ProjectQuote, String> {
    let catalog = CatalogRules::from_json(catalog_json)
        .map_err(|e| format!("catalogue invalide : {e}"))?;
    let request: ProjectRequest = serde_json::from_str(request_json)
        .map_err(|e| format!("requête invalide : {e}"))?;
    calculate_project(&catalog, &request).map_err(|e| e.to_string())
}
