# ZAPNORIA · 0.1.1 — PRISM

**AIO — [aio.sdev.ch](https://aio.sdev.ch)** · [GitHub](https://github.com/sdev-ch/zapnoria) · [Actions](https://github.com/sdev-ch/zapnoria/actions) · [Releases](https://github.com/sdev-ch/zapnoria/releases) · [Web portal (after deployment)](https://sdev-ch.github.io/zapnoria/)


[English](../README.md) · [Audit (anglais)](AUDIT.md) · [Tests locaux](LOCAL-TEST.md) · [Publication](RELEASE.md)

**Votre TV, vos règles.** Lecteur IPTV personnel open source pour navigateur, Android et Android TV. Aucun abonnement, contenu, compte, publicité ni télémétrie n'est fourni par Zapnoria. Utilisez uniquement des sources autorisées.

![Interface Aurora](screenshots/Zapnoria-Aurora-TV.png)

## Démarrage local

Installez Node.js 22 et npm, ouvrez un terminal à la racine du projet :

```sh
npm run check
npm test
npm install --ignore-scripts
npm run vendor
npm start
```

Ouvrez `http://127.0.0.1:8080`. Cliquez sur **Launch demo** pour l'aperçu fictif. Le projet est en anglais par défaut. Sélectionnez **FR** dans la barre supérieure ou **Settings → Interface language → Français**. Le choix est enregistré localement sans recharger les abonnements privés. Les noms de chaînes et programmes du fournisseur ne sont pas traduits ; certains libellés de repli générés restent en anglais.

## Fonctionnalités

- M3U/M3U8 par URL, fichier ou texte ; abonnements Xtream compatibles (serveur, identifiant, mot de passe) ; import HTTP Basic.
- Direct, films Xtream, favoris, historique, catégories, recherche, tri, grille/liste, gestion des chaînes et guide XMLTV actuel/suivant.
- Quatre thèmes, animations, sons synthétiques désactivés par défaut, navigation directionnelle et réduction du mouvement.
- Sessions privées par défaut, coffre chiffré AES-256-GCM et sauvegarde manuelle ; transfert JSON des sources explicitement mémorisées uniquement.
- Interface web partagée intégrée à Android ; lecture native Media3 avec modules HLS, DASH et RTSP à valider sur téléviseur.

Le navigateur est soumis aux restrictions HTTPS, CORS et codecs. HTTP Basic ne couvre que l'import, pas la lecture vidéo protégée par en-tête. Pas de Stalker/MAG, Bearer, séries Xtream, replay/catch-up, enregistrement, multivue, PiP, casting, DRM personnalisé, grille horaire complète ou synchronisation distante automatique. Les identifiants ne doivent jamais être publiés. Le coffre protège les données enregistrées, pas une session déverrouillée. Les sources importées restent privées ; enregistrez le coffre avant fermeture. Préférez HTTPS.

## Android et GitHub

Java 17, Gradle 8.11.1, SDK Android 35. Après `npm install --ignore-scripts` et `npm run vendor` :

```sh
gradle -p android :app:assembleDebug :app:lintDebug
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

Le dépôt public GitHub peut héberger le portail statique via Pages et compiler via Actions. La publication est volontaire et conditionnée aux tests ; la release signée est créée en brouillon. Aucun flux vidéo ni secret n'est hébergé sur GitHub. Consultez les procédures détaillées en anglais dans [LOCAL-TEST.md](LOCAL-TEST.md) et [RELEASE.md](RELEASE.md).

**Statut :** candidat 0.1.1. Les téléchargements réellement publiés sont disponibles dans [GitHub Releases](https://github.com/sdev-ch/zapnoria/releases). Signature de production et tests physiques restent à valider. Licence Apache-2.0. Voir [PRISM](PRISM.md).

## Windows grand public

La distribution Windows 10/11 64 bits visée comprend un installateur graphique autonome (anglais/français) et un exécutable portable. Aucun Node.js ni terminal pour les utilisateurs. Les deux exécutables seront générés par GitHub Actions; ils ne sont pas inclus dans cette archive source. Pour découvrir l’interface immédiatement, double-cliquez sur `Zapnoria-Preview.html` ou `Start-Preview.cmd`. Les limites de lecture du navigateur demeurent. Le guide développeur et le contrôle avant publication sont dans [WINDOWS.md](WINDOWS.md).

## NOVA — 0.1.0

La [vitrine](https://sdev-ch.github.io/zapnoria/) précède désormais le [lecteur Web](https://sdev-ch.github.io/zapnoria/player.html). Le bouton de démonstration ouvre deux vidéos originales WebM intégrées, pas des chaînes tierces. Les listes suisses et les 61 pays EPG sont des choix facultatifs, jamais téléchargés automatiquement. Les listes opérateurs ne sont pas des abonnements gratuits et certains formats/réseaux ne sont pas compatibles avec ce lecteur. Anglais/français principaux, neuf langues supplémentaires partiellement traduites. Les fichiers XMLTV gzip sont limités et filtrés. Pour une source gzip sans CORS, importer le fichier localement. Les vidéos locales dépendent des codecs de l'appareil. [Détails techniques](NOVA.md).

**Crédits :** [AIO](https://aio.sdev.ch), [IPTV-CH WebTV](https://github.com/iptv-ch/iptv-ch.github.io), [catalogue XMLTV](https://ge.m3uiptv.com/epg-tv-xml/), [Mux HLS](https://test-streams.mux.dev/). Merci à GitHub pour l’hébergement, les compilations et Pages. Les sources restent facultatives et soumises aux droits et restrictions.

## PRISM 0.1.1

Multivue Web et Windows (1/2/4 sessions vidéo, sélection audio, fermeture et libération des lecteurs), panneaux transparents, signature vectorielle By AIO et transitions courtes. Android conserve la navigation native PULSE.
