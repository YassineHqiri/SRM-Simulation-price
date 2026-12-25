/**
 * SRM-Marrakech Infrastructure Participation Simulator
 * Wizard Orchestration & Form Management
 */

// ===========================
// STATE MANAGEMENT
// ===========================

let currentStep = 1;
let formState = {
    projectName: '',
    location: 'marrakech',
    projectType: 'hab',
    networks: ['electricity', 'water', 'wastewater'],
    landArea: 1.5,
    stormwaterExemption: false,
    // Step 2 fields
    alimentation: 'auto',
    power: 0,
    floorArea: 0,
    numberOfUnits: 0,
    hotelRooms: 0,
    waterFlow: 0,
    numberHousing: 0,
    basementArea: 0,
    networkLength: 0
};

let calculationResults = null;

// ===========================
// STEP NAVIGATION
// ===========================

/**
 * Go to specific step
 */
function goToStep(step) {
    // Hide all steps
    document.querySelectorAll('.wizard-step').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.step-indicator').forEach(el => el.classList.remove('active'));

    // Show selected step
    document.getElementById(`step${step}`).classList.add('active');
    document.getElementById(`step${step}Indicator`).classList.add('active');

    // Update progress bar
    const progress = (step - 1) * 50 + (step === 1 ? 0 : step === 2 ? 50 : 100);
    document.getElementById('progressFill').style.width = progress + '%';

    // Update form state from inputs if going back
    if (step <= currentStep) {
        saveFormState();
    }

    // Update component visibility and populate step 2
    if (step === 2) {
        updateStep2Components();
    }

    // Calculate and display results for step 3
    if (step === 3) {
        performCalculation();
    }

    currentStep = step;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Next step with validation
 */
function nextStep() {
    if (currentStep === 1) {
        if (!validateStep1()) return;
        saveFormState();
        goToStep(2);
    } else if (currentStep === 2) {
        saveFormState();
        goToStep(3);
    }
}

/**
 * Previous step
 */
function previousStep() {
    if (currentStep > 1) {
        saveFormState();
        goToStep(currentStep - 1);
    }
}

// ===========================
// FORM VALIDATION
// ===========================

/**
 * Validate Step 1
 */
function validateStep1() {
    const location = document.getElementById('location').value;

    if (!location) {
        alert('Veuillez sélectionner une localisation');
        return false;
    }

    return true;
}

// ===========================
// FORM STATE MANAGEMENT
// ===========================

/**
 * Save current form state
 */
function saveFormState() {
    // Step 1 fields
    formState.projectName = document.getElementById('projectName').value;
    formState.location = document.getElementById('location').value;
    formState.projectType = document.querySelector('input[name="projectType"]:checked').value;
    formState.landArea = parseFloat(document.getElementById('landArea').value) || 1.5;
    formState.stormwaterExemption = document.getElementById('stormwaterExemption').checked;

    // Networks
    formState.networks = Array.from(document.querySelectorAll('input[name="networks"]:checked'))
        .map(el => el.value);

    // Step 2 fields
    formState.alimentation = document.getElementById('alimentation').value || 'auto';
    formState.power = parseFloat(document.getElementById('power').value) || 0;
    formState.floorArea = parseFloat(document.getElementById('floorArea').value) || 0;
    formState.numberOfUnits = parseFloat(document.getElementById('numberOfUnits').value) || 0;
    formState.hotelRooms = parseFloat(document.getElementById('hotelRooms').value) || 0;
    formState.waterFlow = parseFloat(document.getElementById('waterFlow').value) || 0;
    formState.numberHousing = parseFloat(document.getElementById('numberHousing').value) || 0;
    formState.basementArea = parseFloat(document.getElementById('basementArea').value) || 0;
    formState.networkLength = parseFloat(document.getElementById('networkLength').value) || 0;
}

/**
 * Restore form state from saved state
 */
function restoreFormState() {
    document.getElementById('projectName').value = formState.projectName;
    document.getElementById('location').value = formState.location;
    document.querySelector(`input[name="projectType"][value="${formState.projectType}"]`).checked = true;
    document.getElementById('landArea').value = formState.landArea;
    document.getElementById('stormwaterExemption').checked = formState.stormwaterExemption;

    // Restore networks
    document.querySelectorAll('input[name="networks"]').forEach(el => {
        el.checked = formState.networks.includes(el.value);
    });

    // Restore Step 2 fields
    document.getElementById('alimentation').value = formState.alimentation;
    document.getElementById('power').value = formState.power || '';
    document.getElementById('floorArea').value = formState.floorArea || '';
    document.getElementById('numberOfUnits').value = formState.numberOfUnits || '';
    document.getElementById('hotelRooms').value = formState.hotelRooms || '';
    document.getElementById('waterFlow').value = formState.waterFlow || '';
    document.getElementById('numberHousing').value = formState.numberHousing || '';
    document.getElementById('basementArea').value = formState.basementArea || '';
    document.getElementById('networkLength').value = formState.networkLength || '';
}

// ===========================
// STEP 2 DYNAMIC FIELDS
// ===========================

/**
 * Update component visibility in Step 2
 */
function updateStep2Components() {
    saveFormState();

    const selectedNetworks = formState.networks;

    // Show/hide network components
    document.getElementById('electricityComponent').style.display =
        selectedNetworks.includes('electricity') ? 'block' : 'none';
    document.getElementById('waterComponent').style.display =
        selectedNetworks.includes('water') ? 'block' : 'none';
    document.getElementById('wastewaterComponent').style.display =
        selectedNetworks.includes('wastewater') ? 'block' : 'none';
    document.getElementById('stormwaterComponent').style.display =
        selectedNetworks.includes('stormwater') ? 'block' : 'none';

    // Update stormwater component info
    if (selectedNetworks.includes('stormwater')) {
        document.getElementById('stormwaterArea').textContent = formState.landArea.toFixed(2);
        document.getElementById('stormwaterStatus').textContent = formState.stormwaterExemption
            ? 'Exonéré'
            : 'Avec contribution';
    }
}

// ===========================
// CALCULATIONS
// ===========================

/**
 * Perform complete calculation
 */
function performCalculation() {
    saveFormState();

    const tariffs = TARIFFS.srm_marrakech;

    // Run main calculation
    calculationResults = calculateParticipation(formState, tariffs);

    // Update results display
    displayResults();
}

/**
 * Display calculation results
 */
function displayResults() {
    const results = calculationResults;
    const totals = results.totals;
    const breakdown = results.breakdown;

    // Update totals
    document.getElementById('subtotal').textContent = formatDH(totals.subtotalHT);
    document.getElementById('totalTVA').textContent = formatDH(totals.tva);
    document.getElementById('totalTTC').textContent = formatDH(totals.totalTTC);
    document.getElementById('totalAmountDisplay').textContent = formatDH(totals.totalTTC);

    // Update breakdowns
    updateNetworkBreakdown('electricity', breakdown.electricity, results.selectedNetworks);
    updateNetworkBreakdown('water', breakdown.water, results.selectedNetworks);
    updateNetworkBreakdown('wastewater', breakdown.wastewater, results.selectedNetworks);
    updateNetworkBreakdown('stormwater', breakdown.stormwater, results.selectedNetworks);

    // Update project summary
    updateProjectSummary();
}

/**
 * Update network breakdown display
 */
function updateNetworkBreakdown(network, breakdown, selectedNetworks) {
    const element = document.getElementById(`${network}Breakdown`);
    const costElement = document.getElementById(`${network}Cost`);
    const detailElement = document.getElementById(`${network}Detail`);

    if (selectedNetworks.includes(network) && breakdown) {
        element.style.display = 'block';
        costElement.textContent = formatDH(breakdown.total);
        detailElement.innerHTML = breakdown.details.map(d => `<div>• ${d}</div>`).join('');
    } else {
        element.style.display = 'none';
    }
}

/**
 * Update project summary
 */
function updateProjectSummary() {
    const projectTypeLabel = PROJECT_TYPES[formState.projectType]?.label || 'Projet';
    const networkNames = formState.networks.map(n => NETWORKS[n]?.label || n).join(', ');
    const area = formState.projectType !== 'com' && formState.projectType !== 'equip'
        ? ` - ${formState.landArea.toFixed(2)} ha`
        : '';

    document.getElementById('projectSummary').textContent =
        `${projectTypeLabel}${area}\nRéseaux: ${networkNames}`;
}

// ===========================
// DOWNLOAD FUNCTIONALITY
// ===========================

/**
 * Download estimation as text file
 */
function downloadEstimate() {
    if (!calculationResults) return;

    const results = calculationResults;
    const totals = results.totals;
    const breakdown = results.breakdown;

    const content = `
========================================
ESTIMATION DE PARTICIPATION
SRM MARRAKECH-SAFI
========================================

PROJET: ${formState.projectName || 'Sans nom'}
LOCALISATION: ${formState.location}
TYPE: ${PROJECT_TYPES[formState.projectType]?.label}
SURFACE: ${formState.landArea} hectares
DATE: ${new Date().toLocaleDateString('fr-FR')}

========================================
DÉTAIL DES COÛTS
========================================

${results.selectedNetworks.includes('electricity') ? `Électricité:
${breakdown.electricity.details.join('\n')}
Sous-total: ${formatDH(breakdown.electricity.total)}

` : ''}${results.selectedNetworks.includes('water') ? `Eau Potable:
${breakdown.water.details.join('\n')}
Débit estimé: ${breakdown.water.estimatedFlow} m³/jour
Sous-total: ${formatDH(breakdown.water.total)}

` : ''}${results.selectedNetworks.includes('wastewater') ? `Assainissement:
${breakdown.wastewater.details.join('\n')}
Sous-total: ${formatDH(breakdown.wastewater.total)}

` : ''}${results.selectedNetworks.includes('stormwater') ? `Eaux Pluviales:
${breakdown.stormwater.details.join('\n')}
Sous-total: ${formatDH(breakdown.stormwater.total)}

` : ''}========================================
RÉSUMÉ FINANCIER
========================================

Sous-total HT:      ${formatDH(totals.subtotalHT)}
TVA (20%):          ${formatDH(totals.tva)}

TOTAL TTC:          ${formatDH(totals.totalTTC)}

========================================
IMPORTANT
========================================

Cette estimation est indicative et non
contractuelle.

Seul le devis établi par la SRM, après
traitement du dossier complet et sur la
base des plans approuvés "Ne Varietur",
est définitif.

Pour plus d'informations:
Email: contact@srm-marrakech.ma
Tél: +212 5XX XXX XXX

========================================
`;

    // Create blob and download
    const blob = new Blob([content], { type: 'text/plain; charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Estimation_${formState.projectName || 'SRM'}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ===========================
// EVENT LISTENERS
// ===========================

/**
 * Initialize event listeners
 */
function initializeEventListeners() {
    // Form changes in Step 1
    document.getElementById('projectName').addEventListener('change', saveFormState);
    document.getElementById('location').addEventListener('change', saveFormState);

    document.querySelectorAll('input[name="projectType"]').forEach(radio => {
        radio.addEventListener('change', saveFormState);
    });

    document.getElementById('landArea').addEventListener('change', saveFormState);
    document.getElementById('stormwaterExemption').addEventListener('change', saveFormState);

    document.querySelectorAll('input[name="networks"]').forEach(checkbox => {
        checkbox.addEventListener('change', saveFormState);
    });

    // Form changes in Step 2
    document.getElementById('alimentation').addEventListener('change', saveFormState);
    document.getElementById('power').addEventListener('change', saveFormState);
    document.getElementById('floorArea').addEventListener('change', saveFormState);
    document.getElementById('numberOfUnits').addEventListener('change', saveFormState);
    document.getElementById('hotelRooms').addEventListener('change', saveFormState);
    document.getElementById('waterFlow').addEventListener('change', saveFormState);
    document.getElementById('numberHousing').addEventListener('change', saveFormState);
    document.getElementById('basementArea').addEventListener('change', saveFormState);
    document.getElementById('networkLength').addEventListener('change', saveFormState);
}

// ===========================
// INITIALIZATION
// ===========================

/**
 * Initialize simulator
 */
function initSimulator() {
    console.log('🏗️ SRM Marrakech Infrastructure Participation Simulator Initialized');
    initializeEventListeners();
    goToStep(1);
}

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSimulator);
} else {
    initSimulator();
}

// ===========================
// GLOBAL API
// ===========================

window.SRMSimulator = {
    goToStep,
    nextStep,
    previousStep,
    getFormState: () => formState,
    getResults: () => calculationResults,
    downloadEstimate
};
