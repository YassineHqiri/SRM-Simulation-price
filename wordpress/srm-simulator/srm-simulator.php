<?php
/**
 * Plugin Name: SRM Simulateur d'équipements
 * Description: Simulateur indicatif des coûts de raccordement. Insérez le code [srm_simulator] dans n'importe quelle page.
 * Version: 1.0.0
 * Requires at least: 5.8
 * Requires PHP: 7.4
 * License: Proprietary
 */

if (!defined('ABSPATH')) {
    exit; // No direct access.
}

define('SRM_SIM_VERSION', '1.0.0');

add_shortcode('srm_simulator', 'srm_simulator_render');

/**
 * Outputs the simulator as an iframe. The simulator runs entirely in the visitor's browser
 * (Rust engine compiled to WebAssembly); WordPress only serves the files.
 */
function srm_simulator_render($atts = array()) {
    $app_url = plugin_dir_url(__FILE__) . 'app/V2.html?v=' . SRM_SIM_VERSION;

    // Only load the resizing script on pages that actually use the shortcode.
    wp_enqueue_script(
        'srm-simulator-embed',
        plugin_dir_url(__FILE__) . 'assets/embed.js',
        array(),
        SRM_SIM_VERSION,
        true
    );

    $frame_id = wp_unique_id('srm-sim-');

    return '<div class="srm-simulator-wrap">'
        . '<iframe id="' . esc_attr($frame_id) . '" class="srm-simulator-frame"'
        . ' src="' . esc_url($app_url) . '"'
        . ' title="' . esc_attr__("Simulateur d'équipements SRM", 'srm-simulator') . '"'
        . ' loading="lazy" scrolling="no"'
        . ' style="width:100%;height:900px;border:0;display:block"></iframe>'
        . '</div>';
}
