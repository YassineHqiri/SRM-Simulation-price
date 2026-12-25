//! JavaScript API (WebAssembly). Compiled only with the `wasm` feature.
//!
//! Usage from JavaScript:
//!   const engine = new SrmEngine(catalogObject);   // rules, loaded once
//!   const quote  = engine.quote(requestObject);    // returns a plain object
//!
//! JavaScript never computes prices: it only passes inputs and displays the result.

use crate::project::{calculate_project, CatalogRules, ProjectRequest};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub struct SrmEngine {
    catalog: CatalogRules,
}

#[wasm_bindgen]
impl SrmEngine {
    /// Create an engine from a catalogue object (same shape as `catalog.test.json`).
    #[wasm_bindgen(constructor)]
    pub fn new(catalog: JsValue) -> Result<SrmEngine, JsError> {
        let catalog: CatalogRules = serde_wasm_bindgen::from_value(catalog)
            .map_err(|e| JsError::new(&format!("catalogue invalide : {e}")))?;
        Ok(SrmEngine { catalog })
    }

    /// Version label and test-data flag of the loaded catalogue.
    #[wasm_bindgen(getter, js_name = catalogVersion)]
    pub fn catalog_version(&self) -> String {
        self.catalog.version.clone()
    }

    #[wasm_bindgen(getter, js_name = isTestData)]
    pub fn is_test_data(&self) -> bool {
        self.catalog.is_test_data
    }

    /// Calculate a quote. Returns the quote as a plain JavaScript object.
    pub fn quote(&self, request: JsValue) -> Result<JsValue, JsError> {
        let request: ProjectRequest = serde_wasm_bindgen::from_value(request)
            .map_err(|e| JsError::new(&format!("requête invalide : {e}")))?;
        let quote = calculate_project(&self.catalog, &request)
            .map_err(|e| JsError::new(&e.to_string()))?;
        serde_wasm_bindgen::to_value(&quote)
            .map_err(|e| JsError::new(&format!("résultat non sérialisable : {e}")))
    }
}
