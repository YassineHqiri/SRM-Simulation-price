/**
 * SRM-Marrakech Infrastructure Participation Simulator
 * Configuration: Tariffs, Project Types, Field Definitions
 */

// ===========================
// OPERATORS & REGIONS
// ===========================

const OPERATORS = {
    srm_marrakech: {
        code: 'SRM-MK',
        name: 'SRM Marrakech-Safi',
        regions: ['Marrakech', 'Tensift', 'El Kelaa des Sraghna', 'Essaouira', 'Safi'],
        tvaRate: 0.20
    }
};

// ===========================
// PROJECT TYPES HIERARCHY
// ===========================

const PROJECT_TYPES = {
    // HABITAT CATEGORY
    hab: {
        label: 'Logements ou lots d\'habitat',
        category: 'Habitat',
        description: 'Logements collectifs, petits immeubles, lots d\'habitat',
        icon: '🏢'
    },
    villa: {
        label: 'Villas',
        category: 'Habitat',
        description: 'Villas individuelles ou groupements de villas',
        icon: '🏠'
    },
    social: {
        label: 'Habitat social agréé',
        category: 'Habitat',
        description: 'Habitat social subventionné, économique',
        icon: '🏘️'
    },
    rural: {
        label: 'Habitat rural ou périphérique',
        category: 'Habitat',
        description: 'Habitat rural, quartiers périphériques',
        icon: '🌾'
    },

    // ACTIVITÉS CATEGORY
    com: {
        label: 'Commerces, bureaux et services',
        category: 'Activités',
        description: 'Commerces, bureaux, services privés',
        icon: '🏪'
    },
    equip: {
        label: 'Équipement public ou collectif',
        category: 'Activités',
        description: 'Mosquées, écoles, équipements collectifs',
        icon: '🏛️'
    },
    adm: {
        label: 'Administration publique',
        category: 'Activités',
        description: 'Bâtiments administratifs',
        icon: '🏢'
    },

    // TOURISME & INDUSTRIE CATEGORY
    tour: {
        label: 'Tourisme',
        category: 'Tourisme & Industrie',
        description: 'Résorts, centres de loisirs (hors hôtels)',
        icon: '🏖️'
    },
    hotel: {
        label: 'Hôtel ou établissement touristique',
        category: 'Tourisme & Industrie',
        description: 'Hôtels, maisons d\'hôtes, riads',
        icon: '🏨'
    },
    indlot: {
        label: 'Lots industriels ou logistiques',
        category: 'Tourisme & Industrie',
        description: 'Lots en zone industrielle, parcs logistiques',
        icon: '🏭'
    },
    ind: {
        label: 'Unité industrielle ou artisanale',
        category: 'Tourisme & Industrie',
        description: 'Usines, ateliers d\'artisanat',
        icon: '⚙️'
    }
};

// ===========================
// TARIFF STRUCTURE (SRM-CS adapted for Marrakech)
// ===========================

const TARIFFS = {
    srm_marrakech: {
        // ELECTRICITY TARIFFS (DH/m²)
        electricity: {
            te: {  // Base tariff
                hab: 38,       // Logements
                villa: 36,     // Villas
                social: 33,    // Habitat social (reduced)
                rural: 30,     // Habitat rural (reduced)
                com: 99,       // Commerce
                equip: 21,     // Équipement public
                adm: 21,       // Administration
                tour: 41,      // Tourisme
                hotel: 50,     // Hôtel
                indlot: 35,    // Lots industriels
                ind: 45        // Unité industrielle
            },
            tmt: {  // Medium voltage (HTA) surcharge
                hab: 21,
                villa: 21,
                social: 15,
                rural: 12,
                com: 30,
                equip: 10,
                adm: 10,
                tour: 25,
                hotel: 35,
                indlot: 25,
                ind: 30
            },
            tpt: {  // Transformer station (MT/BT) surcharge
                hab: 24,
                villa: 24,
                social: 18,
                rural: 14,
                com: 35,
                equip: 15,
                adm: 15,
                tour: 30,
                hotel: 40,
                indlot: 28,
                ind: 35
            },
            tbt: {  // Low voltage (BT) surcharge
                hab: 14,
                villa: 14,
                social: 10,
                rural: 8,
                com: 20,
                equip: 8,
                adm: 8,
                tour: 15,
                hotel: 20,
                indlot: 15,
                ind: 20
            }
        },

        // POWER TARIFF (DH/kVA) - for industrial/large projects
        powerTariff: 685.70,

        // POWER ALLOCATIONS (kW) by project type
        powerAllocation: {
            hab: 1.5,      // Per unit average
            villa: 2.5,    // Per unit
            social: 1.0,   // Per unit (reduced)
            rural: 1.0,    // Per unit
            com: 3.0,      // Base, may increase
            equip: 2.0,
            adm: 2.0,
            tour: 5.0,
            hotel: 8.0,    // Per room
            indlot: 32.0,  // Per lot (HTA default)
            ind: 25.0      // W/m² converted to kW
        },

        // WATER TARIFFS (DH/m²)
        water: {
            to: {
                hab: 24,
                villa: 46,
                social: 20,
                rural: 15,
                com: 26,
                equip: 33,
                adm: 33,
                tour: 26,
                hotel: 50,
                indlot: 20,
                ind: 22
            }
        },

        // WATER FLOW (m³/day)
        waterFlow: {
            hab: 0.8,           // Per unit
            villa: 1.5,         // Per unit
            social: 0.6,        // Per unit
            rural: 0.5,         // Per unit
            com_small: 0.35,    // ≤16m²
            com_large: 0.5,     // >16m²
            equip: 1.0,
            adm: 1.0,
            tour: 10.0,         // Per hectare
            hotel: 2.0,         // Per room
            indlot: 40.0,       // Per hectare (minimum)
            ind: 25.0           // W/m² equivalent
        },

        // Water rendering coefficients (efficiency/peak)
        waterCoefficient: {
            ratio: 1.0,         // Ratio for base calculation
            peak: 1.0           // Peak coefficient
        },

        // WASTEWATER TARIFFS (DH/m²)
        wastewater: {
            ta: {
                hab: 52,
                villa: 114,
                social: 50,
                rural: 40,
                com: 65,
                equip: 81,
                adm: 81,
                tour: 114,
                hotel: 150,
                indlot: 60,
                ind: 70
            },
            // Industrial wastewater (DH/m³)
            tIndus: 25000,
            // Other uses (DH/m³)
            tAutre: 3500
        },

        // STORMWATER TARIFF (DH/hectare)
        stormwater: 300000,

        // Minimum allocations
        minimums: {
            industrial_zone: 40,        // m³/day per hectare
            sports_field: 50,           // m³/day per hectare
            hotel: 2,                   // m³/day per room
            hammam: 14                  // m³/day fixed
        }
    }
};

// ===========================
// DYNAMIC FIELD DEFINITIONS
// ===========================

const FIELD_DEFINITIONS = {
    // PROJECT IDENTIFICATION
    projectName: {
        id: 'projectName',
        label: 'Nom du projet',
        type: 'text',
        required: false,
        placeholder: 'Ex: Lotissement Al-Baroudi'
    },
    location: {
        id: 'location',
        label: 'Localisation administrative',
        type: 'select',
        required: true,
        options: [
            { value: 'marrakech', label: 'Marrakech' },
            { value: 'tensift', label: 'Tensift' },
            { value: 'kelaa', label: 'El Kelaa des Sraghna' },
            { value: 'essaouira', label: 'Essaouira' },
            { value: 'safi', label: 'Safi' }
        ]
    },

    // LAND INFORMATION
    landArea: {
        id: 'landArea',
        label: 'Superficie totale du terrain',
        type: 'number',
        unit: 'ha',
        required: true,
        min: 0.01,
        max: 100,
        step: 0.01,
        placeholder: '1.5',
        helper: 'Utilisée pour le calcul des eaux pluviales'
    },
    stormwaterExemption: {
        id: 'stormwaterExemption',
        label: 'Exonération pour drainage naturel',
        type: 'checkbox',
        required: false,
        helper: 'Cochez si les eaux pluviales sont traitées par drainage naturel'
    },

    // ELECTRICITY COMPONENTS
    alimentation: {
        id: 'alimentation',
        label: 'Mode d\'alimentation électrique',
        type: 'select',
        required: false,
        options: [
            { value: 'bt', label: 'Basse tension (BT)' },
            { value: 'hta', label: 'Moyenne tension (HTA)' },
            { value: 'auto', label: 'Auto-déterminer' }
        ]
    },
    power: {
        id: 'power',
        label: 'Puissance demandée',
        type: 'number',
        unit: 'kVA',
        required: false,
        min: 0.6,
        max: 100,
        step: 0.1,
        placeholder: 'Ex: 6',
        helper: 'Laissez vide pour calcul automatique'
    },

    // WATER INFORMATION
    floorArea: {
        id: 'floorArea',
        label: 'Superficie totale bâtie',
        type: 'number',
        unit: 'm²',
        required: false,
        min: 0,
        step: 1,
        placeholder: 'Ex: 1000'
    },
    waterFlow: {
        id: 'waterFlow',
        label: 'Débit d\'eau journalier estimé',
        type: 'number',
        unit: 'm³/jour',
        required: false,
        min: 0,
        step: 0.1,
        placeholder: 'Ex: 10',
        helper: 'Laissez vide pour calcul automatique'
    },
    numberOfUnits: {
        id: 'numberOfUnits',
        label: 'Nombre de logements/unités',
        type: 'number',
        required: false,
        min: 1,
        step: 1,
        placeholder: 'Ex: 50'
    },
    hotelRooms: {
        id: 'hotelRooms',
        label: 'Nombre de chambres',
        type: 'number',
        required: false,
        min: 1,
        step: 1,
        placeholder: 'Ex: 150'
    },

    // WASTEWATER INFORMATION
    numberHousing: {
        id: 'numberHousing',
        label: 'Nombre de logements/foyers',
        type: 'number',
        required: false,
        min: 1,
        step: 1,
        placeholder: 'Ex: 100'
    },
    networkLength: {
        id: 'networkLength',
        label: 'Linéaire de réseau existant',
        type: 'number',
        unit: 'm',
        required: false,
        min: 0,
        step: 1,
        placeholder: 'Ex: 500',
        helper: 'Optionnel - pour affinage du calcul'
    },
    basementArea: {
        id: 'basementArea',
        label: 'Superficie des sous-sols',
        type: 'number',
        unit: 'm²',
        required: false,
        min: 0,
        step: 1,
        placeholder: 'Ex: 500'
    }
};

// ===========================
// FIELD VISIBILITY RULES
// ===========================

const FIELD_VISIBILITY = {
    // Which fields to show for each project type
    hab: ['numberOfUnits', 'floorArea', 'waterFlow', 'alimentation', 'power', 'networkLength'],
    villa: ['numberOfUnits', 'floorArea', 'waterFlow', 'alimentation', 'power', 'basementArea'],
    social: ['numberOfUnits', 'floorArea', 'waterFlow', 'alimentation', 'power', 'networkLength'],
    rural: ['numberOfUnits', 'floorArea', 'waterFlow', 'alimentation', 'power'],
    com: ['floorArea', 'waterFlow', 'alimentation', 'power', 'basementArea'],
    equip: ['floorArea', 'waterFlow', 'alimentation', 'power'],
    adm: ['floorArea', 'waterFlow', 'alimentation', 'power'],
    tour: ['floorArea', 'landArea', 'waterFlow', 'alimentation', 'power'],
    hotel: ['hotelRooms', 'floorArea', 'waterFlow', 'alimentation', 'power', 'basementArea'],
    indlot: ['landArea', 'alimentation', 'power', 'waterFlow', 'networkLength'],
    ind: ['floorArea', 'waterFlow', 'alimentation', 'power']
};

// ===========================
// NETWORKS & SERVICES
// ===========================

const NETWORKS = {
    electricity: {
        label: 'Électricité',
        icon: '⚡',
        icon_emoji: '⚡',
        required_fields: ['alimentation'],
        optional_fields: ['power']
    },
    water: {
        label: 'Eau Potable',
        icon: '💧',
        icon_emoji: '💧',
        required_fields: [],
        optional_fields: ['floorArea', 'numberOfUnits', 'waterFlow', 'hotelRooms']
    },
    wastewater: {
        label: 'Assainissement',
        icon: '🌊',
        icon_emoji: '🌊',
        required_fields: [],
        optional_fields: ['numberHousing', 'networkLength', 'basementArea', 'floorArea']
    },
    stormwater: {
        label: 'Eaux Pluviales',
        icon: '🌧️',
        icon_emoji: '🌧️',
        required_fields: ['landArea'],
        optional_fields: ['stormwaterExemption']
    }
};

// ===========================
// EXPORT CONFIGURATION
// ===========================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        OPERATORS,
        PROJECT_TYPES,
        TARIFFS,
        FIELD_DEFINITIONS,
        FIELD_VISIBILITY,
        NETWORKS
    };
}
