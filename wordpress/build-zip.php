<?php
/**
 * Builds wordpress/dist/srm-simulator.zip, ready to upload in WordPress.
 * Run from the wordpress folder:  C:\xampp\php\php.exe build-zip.php
 *
 * The zip contains one folder, srm-simulator/, with the plugin files and the simulator
 * under app/ (same relative paths as in the Semulator folder, so V2.html works unchanged).
 */

$wp_dir = __DIR__;
$root = dirname(__DIR__);                 // the Semulator folder
$plugin_dir = $wp_dir . '/srm-simulator';
$dist_dir = $wp_dir . '/dist';
$zip_path = $dist_dir . '/srm-simulator.zip';

// Files from the plugin folder (paths relative to srm-simulator/).
$plugin_files = ['srm-simulator.php', 'readme.txt', 'assets/embed.js'];

// Files from the simulator (source path => path inside app/).
$app_files = [
    'V2.html' => 'V2.html',
    'css/v2.css' => 'css/v2.css',
    'engine/pkg/srm_engine.js' => 'engine/pkg/srm_engine.js',
    'engine/pkg/srm_engine_bg.wasm' => 'engine/pkg/srm_engine_bg.wasm',
    'data/sample/catalog.test.json' => 'data/sample/catalog.test.json',
];

$errors = [];
foreach ($plugin_files as $f) {
    if (!is_file("$plugin_dir/$f")) $errors[] = "plugin: $f";
}
foreach ($app_files as $src => $_) {
    if (!is_file("$root/$src")) $errors[] = "simulator: $src (run wasm-pack build in engine/ first)";
}
if ($errors) {
    fwrite(STDERR, "Missing files:\n  " . implode("\n  ", $errors) . "\n");
    exit(1);
}

// Version from the plugin header, so the zip name matches the release.
$header = file_get_contents("$plugin_dir/srm-simulator.php");
if (!preg_match('/^\s*\*\s*Version:\s*(\S+)/m', $header, $m)) {
    fwrite(STDERR, "No Version: line found in srm-simulator.php\n");
    exit(1);
}
$version = $m[1];

if (!is_dir($dist_dir)) mkdir($dist_dir, 0777, true);
if (is_file($zip_path)) unlink($zip_path);

$zip = new ZipArchive();
if ($zip->open($zip_path, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
    fwrite(STDERR, "Cannot create $zip_path\n");
    exit(1);
}
foreach ($plugin_files as $f) {
    $zip->addFile("$plugin_dir/$f", "srm-simulator/$f");
}
foreach ($app_files as $src => $dest) {
    $zip->addFile("$root/$src", "srm-simulator/app/$dest");
}
$zip->close();

echo "Built $zip_path (version $version, " . filesize($zip_path) . " bytes)\n";
