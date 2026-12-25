=== SRM Simulateur d'équipements ===
Contributors: srm
Requires at least: 5.8
Requires PHP: 7.4
Stable tag: 1.0.0
License: Proprietary

Simulateur indicatif des coûts de raccordement aux réseaux (électricité, eau potable, assainissement, pluvial).

== Installation ==

1. Dans WordPress : Extensions > Ajouter > Téléverser une extension.
2. Choisissez le fichier `srm-simulator.zip`, puis cliquez sur Installer, puis sur Activer.
3. Ouvrez la page où le simulateur doit apparaître (ou créez-en une).
4. Ajoutez le code :

    [srm_simulator]

   Avec Elementor : ajoutez le widget « Shortcode » (et non « HTML ») et collez le code dedans.

== Notes ==

* Les calculs sont faits dans le navigateur du visiteur (moteur Rust compilé en WebAssembly). Aucune donnée n'est envoyée au serveur et aucune base de données n'est utilisée.
* Les tarifs actuellement inclus sont des valeurs de test, à remplacer par les tarifs validés par SRM avant publication.
* Le serveur doit servir les fichiers `.wasm` avec le type `application/wasm`. La plupart des hébergeurs WordPress le font déjà.
* Si la page contient un cache ou une extension d'optimisation, videz le cache après une mise à jour.

== Mise à jour des tarifs ==

Les tarifs et la liste des composantes se trouvent dans `app/data/sample/catalog.test.json` à l'intérieur de l'extension. Pour les changer, modifiez ce fichier puis publiez une nouvelle version de l'extension (les visiteurs recevront les nouveaux montants grâce au numéro de version).

== Changelog ==

= 1.0.0 =
* Première version : shortcode [srm_simulator], simulateur en 3 étapes, dossier d'estimation, export CSV et impression.
