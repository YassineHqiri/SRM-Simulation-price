/**
 * SRM-Marrakech Infrastructure Participation Simulator
 * Calculation Engines for Electricity, Water, Wastewater, Stormwater
 */

// ===========================
// ELECTRICITY CALCULATION
// ===========================

/**
 * Calculate electricity participation fee
 * @param {string} projectType - Project type key
 * @param {number} area - Floor area in m² (or 0 for power-based)
 * @param {number} power - Power in kVA (or 0 for area-based)
 * @param {string} alimentation - 'bt' or 'hta'
 * @param {object} tariffs - Tariff object from CONFIG
 * @returns {object} - { baseNetwork, htaTariff, transformerTariff, btTariff, total, details }
 */
function calculateElectricity(projectType, area, power, alimentation, tariffs) {
    if (!tariffs.electricity) return { total: 0, details: 'No tariff data' };

    // Determine calculation method
    let baseNetwork = 0;
    let details = [];

    if (area && area > 0) {
        // Area-based calculation
        const te = tariffs.electricity.te[projectType] || 0;
        baseNetwork = te * area;
        details.push(`Base: ${te} DH/m² × ${area} m² = ${baseNetwork.toFixed(2)} DH`);
    } else if (power && power > 0) {
        // Power-based calculation
        baseNetwork = tariffs.powerTariff * power;
        details.push(`Base: ${tariffs.powerTariff} DH/kVA × ${power} kVA = ${baseNetwork.toFixed(2)} DH`);
    } else {
        // Auto-calculate power from area or type defaults
        const areaToUse = area || 1000; // Default 1000 m² if neither provided
        const te = tariffs.electricity.te[projectType] || 0;
        baseNetwork = te * areaToUse;
        details.push(`Base: ${te} DH/m² × ${areaToUse} m² = ${baseNetwork.toFixed(2)} DH`);
    }

    // Add network component tariffs based on alimentation mode
    let htaTariff = 0;
    let transformerTariff = 0;
    let btTariff = 0;

    if (alimentation === 'hta' || alimentation === 'auto') {
        // Add HTA surcharge
        const tmt = tariffs.electricity.tmt[projectType] || 0;
        const tpt = tariffs.electricity.tpt[projectType] || 0;
        htaTariff = tmt * (area || 1000);
        transformerTariff = tpt * (area || 1000);
        details.push(`HTA: ${tmt} DH/m² × ${(area || 1000)} m² = ${htaTariff.toFixed(2)} DH`);
        details.push(`Transformer: ${tpt} DH/m² × ${(area || 1000)} m² = ${transformerTariff.toFixed(2)} DH`);
    }

    if (alimentation === 'bt' || alimentation === 'auto') {
        // Add BT surcharge
        const tbt = tariffs.electricity.tbt[projectType] || 0;
        btTariff = tbt * (area || 1000);
        details.push(`BT: ${tbt} DH/m² × ${(area || 1000)} m² = ${btTariff.toFixed(2)} DH`);
    }

    const total = baseNetwork + htaTariff + transformerTariff + btTariff;

    return {
        baseNetwork: parseFloat(baseNetwork.toFixed(2)),
        htaTariff: parseFloat(htaTariff.toFixed(2)),
        transformerTariff: parseFloat(transformerTariff.toFixed(2)),
        btTariff: parseFloat(btTariff.toFixed(2)),
        total: parseFloat(total.toFixed(2)),
        details: details
    };
}

// ===========================
// WATER CALCULATION
// ===========================

/**
 * Calculate water participation fee
 * @param {string} projectType - Project type key
 * @param {number} area - Floor area in m² (or 0)
 * @param {number} units - Number of units (or 0)
 * @param {number} flow - Water flow in m³/day (or 0)
 * @param {object} tariffs - Tariff object from CONFIG
 * @returns {object} - { estimatedFlow, baseCost, total, details }
 */
function calculateWater(projectType, area, units, flow, tariffs) {
    if (!tariffs.water) return { total: 0, details: 'No tariff data' };

    let estimatedFlow = 0;
    let baseCost = 0;
    let details = [];

    // Determine calculation method
    if (flow && flow > 0) {
        // Direct flow provided
        estimatedFlow = flow;
        details.push(`Débit fourni: ${flow} m³/jour`);
    } else if (units && units > 0) {
        // Calculate from number of units
        const flowPerUnit = tariffs.waterFlow[projectType] || 1.0;
        estimatedFlow = flowPerUnit * units;
        details.push(`Débit: ${flowPerUnit} m³/jour/unité × ${units} unités = ${estimatedFlow.toFixed(2)} m³/jour`);
    } else if (area && area > 0) {
        // Calculate from floor area (40 liters/m²/day average)
        estimatedFlow = (area * 0.04) / 1000; // Convert to m³
        details.push(`Débit estimé: ${area} m² × 0.04 m³/m²/jour = ${estimatedFlow.toFixed(2)} m³/jour`);
    } else {
        // Default allocation
        const defaultFlow = tariffs.waterFlow[projectType] || 1.0;
        estimatedFlow = defaultFlow;
        details.push(`Débit par défaut: ${defaultFlow} m³/jour`);
    }

    // Calculate cost based on area or flow
    if (area && area > 0) {
        const to = tariffs.water.to[projectType] || 0;
        baseCost = to * area;
        details.push(`Base: ${to} DH/m² × ${area} m² = ${baseCost.toFixed(2)} DH`);
    } else {
        // Use flow-based calculation (generic)
        const flowTariff = 2500; // Default DH/m³
        baseCost = flowTariff * estimatedFlow;
        details.push(`Base: ${flowTariff} DH/m³ × ${estimatedFlow.toFixed(2)} m³/jour = ${baseCost.toFixed(2)} DH`);
    }

    const total = parseFloat(baseCost.toFixed(2));

    return {
        estimatedFlow: parseFloat(estimatedFlow.toFixed(2)),
        baseCost: parseFloat(baseCost.toFixed(2)),
        total: total,
        details: details
    };
}

// ===========================
// WASTEWATER CALCULATION
// ===========================

/**
 * Calculate wastewater participation fee
 * @param {string} projectType - Project type key
 * @param {number} area - Floor area in m² (or 0)
 * @param {number} housing - Number of housing units (or 0)
 * @param {number} flow - Wastewater flow in m³/day (or 0)
 * @param {object} tariffs - Tariff object from CONFIG
 * @returns {object} - { baseCost, flow, total, details }
 */
function calculateWastewater(projectType, area, housing, flow, tariffs) {
    if (!tariffs.wastewater) return { total: 0, details: 'No tariff data' };

    let baseCost = 0;
    let details = [];

    // Determine calculation method
    if (housing && housing > 0) {
        // Based on housing units - estimate area at 100 m²/unit
        const estimatedArea = housing * 100;
        const ta = tariffs.wastewater.ta[projectType] || 0;
        baseCost = ta * estimatedArea;
        details.push(`Estimation: ${housing} logements × 100 m²/logement = ${estimatedArea} m²`);
        details.push(`Base: ${ta} DH/m² × ${estimatedArea} m² = ${baseCost.toFixed(2)} DH`);
    } else if (area && area > 0) {
        // Based on floor area
        const ta = tariffs.wastewater.ta[projectType] || 0;
        baseCost = ta * area;
        details.push(`Base: ${ta} DH/m² × ${area} m² = ${baseCost.toFixed(2)} DH`);
    } else if (flow && flow > 0) {
        // Based on flow (industrial)
        const tAutre = tariffs.wastewater.tAutre || 3500;
        baseCost = tAutre * flow;
        details.push(`Base: ${tAutre} DH/m³ × ${flow} m³/jour = ${baseCost.toFixed(2)} DH`);
    } else {
        // Default calculation
        const ta = tariffs.wastewater.ta[projectType] || 0;
        baseCost = ta * 1000; // Default 1000 m²
        details.push(`Base: ${ta} DH/m² × 1000 m² (défaut) = ${baseCost.toFixed(2)} DH`);
    }

    const total = parseFloat(baseCost.toFixed(2));

    return {
        baseCost: parseFloat(baseCost.toFixed(2)),
        flow: flow || 0,
        total: total,
        details: details
    };
}

// ===========================
// STORMWATER CALCULATION
// ===========================

/**
 * Calculate stormwater participation fee
 * @param {number} landArea - Land area in hectares
 * @param {boolean} exemption - Whether exemption applies
 * @param {number} stormwaterRate - Rate per hectare
 * @returns {object} - { landArea, rate, exemption, total, details }
 */
function calculateStormwater(landArea, exemption, stormwaterRate) {
    let total = 0;
    let details = [];

    if (exemption) {
        details.push('Exonération pour drainage naturel');
    } else if (landArea && landArea > 0) {
        total = stormwaterRate * landArea;
        details.push(`Base: ${stormwaterRate.toFixed(0)} DH/ha × ${landArea} ha = ${total.toFixed(2)} DH`);
    }

    return {
        landArea: landArea || 0,
        rate: stormwaterRate,
        exemption: exemption,
        total: parseFloat(total.toFixed(2)),
        details: details
    };
}

// ===========================
// COST AGGREGATION
// ===========================

/**
 * Aggregate all network costs and calculate totals
 * @param {object} costs - Object with electricity, water, wastewater, stormwater costs
 * @param {number} tvaRate - TVA rate (default 0.20)
 * @returns {object} - { subtotalHT, tva, totalTTC, breakdown }
 */
function aggregateCosts(costs, tvaRate = 0.20) {
    // Sum all network costs
    const electricityCost = costs.electricity || 0;
    const waterCost = costs.water || 0;
    const wastewaterCost = costs.wastewater || 0;
    const stormwaterCost = costs.stormwater || 0;

    const subtotalHT = electricityCost + waterCost + wastewaterCost + stormwaterCost;
    const tva = subtotalHT * tvaRate;
    const totalTTC = subtotalHT + tva;

    return {
        electricityCost: parseFloat(electricityCost.toFixed(2)),
        waterCost: parseFloat(waterCost.toFixed(2)),
        wastewaterCost: parseFloat(wastewaterCost.toFixed(2)),
        stormwaterCost: parseFloat(stormwaterCost.toFixed(2)),
        subtotalHT: parseFloat(subtotalHT.toFixed(2)),
        tva: parseFloat(tva.toFixed(2)),
        totalTTC: parseFloat(totalTTC.toFixed(2)),
        tvaRate: tvaRate
    };
}

// ===========================
// MAIN CALCULATION ORCHESTRATOR
// ===========================

/**
 * Main calculation function - processes all form data
 * @param {object} formData - Complete form data
 * @param {object} tariffs - Tariff data from config
 * @returns {object} - Complete calculation results
 */
function calculateParticipation(formData, tariffs) {
    const costs = {};
    const breakdown = {};

    // Extract form data
    const projectType = formData.projectType || 'hab';
    const selectedNetworks = formData.networks || ['electricity', 'water', 'wastewater'];
    const area = parseFloat(formData.floorArea) || 0;
    const landArea = parseFloat(formData.landArea) || 0;
    const units = parseFloat(formData.numberOfUnits) || 0;
    const housing = parseFloat(formData.numberHousing) || 0;
    const power = parseFloat(formData.power) || 0;
    const flow = parseFloat(formData.waterFlow) || 0;
    const alimentation = formData.alimentation || 'auto';
    const stormwaterExemption = formData.stormwaterExemption || false;

    // Calculate each network
    if (selectedNetworks.includes('electricity')) {
        const electricityCalc = calculateElectricity(
            projectType,
            area,
            power,
            alimentation,
            tariffs
        );
        costs.electricity = electricityCalc.total;
        breakdown.electricity = electricityCalc;
    }

    if (selectedNetworks.includes('water')) {
        const waterCalc = calculateWater(
            projectType,
            area,
            units,
            flow,
            tariffs
        );
        costs.water = waterCalc.total;
        breakdown.water = waterCalc;
    }

    if (selectedNetworks.includes('wastewater')) {
        const wastewaterCalc = calculateWastewater(
            projectType,
            area,
            housing,
            flow,
            tariffs
        );
        costs.wastewater = wastewaterCalc.total;
        breakdown.wastewater = wastewaterCalc;
    }

    if (selectedNetworks.includes('stormwater')) {
        const stormwaterCalc = calculateStormwater(
            landArea,
            stormwaterExemption,
            tariffs.stormwater
        );
        costs.stormwater = stormwaterCalc.total;
        breakdown.stormwater = stormwaterCalc;
    }

    // Aggregate and calculate totals
    const totals = aggregateCosts(costs, tariffs.srm_marrakech.tvaRate);

    return {
        projectType,
        selectedNetworks,
        formData,
        costs,
        breakdown,
        totals,
        timestamp: new Date().toISOString()
    };
}

// ===========================
// UTILITY FUNCTIONS
// ===========================

/**
 * Format currency value
 */
function formatDH(value) {
    return `${parseFloat(value).toFixed(2)} DH`;
}

/**
 * Calculate estimated water flow based on project type
 */
function estimateWaterFlow(projectType, area, units, tariffs) {
    const waterFlow = tariffs.waterFlow[projectType] || 1.0;

    if (units && units > 0) {
        return waterFlow * units;
    } else if (area && area > 0) {
        return (area * 0.04) / 1000;
    }

    return waterFlow;
}

/**
 * Calculate estimated power based on project type
 */
function estimatePower(projectType, area, tariffs) {
    const allocation = tariffs.powerAllocation[projectType] || 1.5;

    if (area && area > 0) {
        // For industrial: W/m² conversion
        if (projectType === 'ind' || projectType === 'indlot') {
            return (area * allocation) / 1000; // Convert W to kW
        }
    }

    return allocation;
}

// ===========================
// EXPORT FUNCTIONS
// ===========================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        calculateElectricity,
        calculateWater,
        calculateWastewater,
        calculateStormwater,
        aggregateCosts,
        calculateParticipation,
        formatDH,
        estimateWaterFlow,
        estimatePower
    };
}
