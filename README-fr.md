# dsh-attendance-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de rapprochement de présence et d'heures supplémentaires pour DeepSeek Harness : contrôle les heures journalières, plafonds d'heures supplémentaires, pointages manquants et pauses courtes depuis un CSV, puis génère des synthèses mensuelles et des exports CSV vérifiés par SHA-256.**

![Carte de résultat de l'outil dsh-attendance-check dans l'interface Web DeepSeek Harness](docs/assets/dsh-attendance-check-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zéro dépendance d'exécution

## Présentation

`dsh-attendance-check` audite hors ligne des fichiers CSV de pointage locaux (≤ 20 Mo) selon des paramètres configurables : journée standard (8 h par défaut), plafond journalier d'heures supplémentaires (3 h), plafond mensuel (36 h) et pause minimale (60 min). Il produit une liste d'anomalies classées par gravité, des synthèses mensuelles par salarié et des exports CSV avec empreinte SHA-256 sans modifier les fichiers sources.

> **Avis de statut** : Actuellement en version `alpha` et validé uniquement sur des jeux synthétiques publics ; ne contient aucune donnée réelle de salarié et n'offre aucune garantie de production, paie, juridique ou d'audit.

## Démarrage rapide

1. Installer le plugin :

```sh
dsh plugin --profile <profile> add dsh-attendance-check
```

2. Vérifier l'enregistrement et exécuter le jeu de test de référence :

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-attendance-check
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-attendance-check
node samples/quickstart/run.mjs --check
```

3. Interroger l'agent avec votre CSV de pointage :

```text
Contrôle ce CSV de pointage de 6 salariés sur 5 jours ouvrés avec une journée standard de 8 h, un plafond journalier de 3 h et mensuel de 36 h, liste les anomalies et exporte le CSV de rapprochement.
```

![Sortie de démarrage rapide de dsh-attendance-check](docs/assets/quickstart.png)

Pour désinstaller, exécutez `dsh plugin --profile <profile> remove dsh-attendance-check`.

## Capacités principales

- **Heures journalières et travail de nuit** : Calcule `clock_out - clock_in - break_minutes`, avec prise en charge des horaires de nuit notés `次日 HH:MM` ou `24:00`–`29:59`.
- **Détection des plafonds journalier et mensuel** : Signale les heures supplémentaires au-delà de 3 h/jour (`over_limit`, moyen) et de 36 h / 2 160 min/mois (`over_limit`, élevé).
- **Suivi non bloquant des anomalies** : Enregistre les pointages manquants (`E_ATT_MISSING_PUNCH`) et pauses courtes (`E_ATT_REST_SHORT`) classés par gravité (pointage manquant 30 > plafond mensuel 25 > plafond journalier 20 > pause courte 10).
- **Synthèses mensuelles et export CSV** : Agrège jours prévus/travaillés et heures supplémentaires par salarié-mois, et exporte un CSV à en-têtes chinois avec `sha256`.

## Fonctionnement

![Diagramme de flux dsh-attendance-check](docs/assets/dsh-attendance-check-flow-v5-light.svg)

Chaque ligne de pointage traverse un pipeline prioritaire en six étapes (week-end ignoré → pointage manquant → plafond journalier → pause courte → jour férié → heures sup → normal), alimentant la liste d'anomalies et le compteur mensuel avant `attendance_summary` et `attendance_export`.

## Commandes, outils et interface

| Outil | Risque | Rôle |
|---|---|---|
| `attendance_check` | R0 lecture seule | Contrôle les heures journalières, heures sup, pointages manquants, pauses courtes et anomalies classées |
| `attendance_summary` | R0 lecture seule | Agrège jours prévus/travaillés, totaux d'heures sup, anomalies et alertes de plafond mensuel |
| `attendance_export` | R1 écriture locale | Exporte le CSV quotidien de rapprochement dans `$DSH_HOME/dsh-attendance-check/exports/` avec `sha256` |

## Configuration

Aucune clé de configuration Cordis au niveau du profil n'est requise ; toutes les règles sont passées à chaque appel d'outil. Consultez [docs/configuration.md](docs/configuration.md) pour la table complète des paramètres, alias d'en-têtes CSV et règles.

```yaml
- insert:
    - id: dsh-attendance-check
      name: dsh-attendance-check
```

## Limites de sécurité, permissions et restrictions connues

- **Périmètre lecture/écriture hors ligne** : Lit uniquement le CSV spécifié (≤ 20 Mo) et écrit uniquement dans `$DSH_HOME/dsh-attendance-check/exports/`. Zéro appel réseau, zéro appel de modèle, zéro modification de la source.
- **Limites fonctionnelles** : Identifie uniquement les week-ends (pas de calendrier des jours fériés) ; gère une paire entrée/sortie par salarié et par jour ; ne calcule ni soldes de congés, ni salaires, ni impôts/cotisations et ne lit pas directement PDF/Excel.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js** : `^24.22.3 || >=26.13.1` (zéro dépendance d'exécution)
- **Peer Dependencies** : `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## Extensions et utilisation avancée

Personnalisez `standard_hours`, `daily_overtime_cap_hours`, `monthly_overtime_cap_hours`, `min_break_minutes` et `include_holidays` par appel, et exécutez `pnpm run quickstart` pour valider le jeu de référence de 6 salariés × 5 jours ouvrés.

## FAQ

- **Comment saisir les horaires de nuit ?**
  Indiquez la sortie comme `次日 01:30` ou `25:30` ; saisir `01:30` est interprété comme antérieur à l'entrée du même jour et lève `E_ATT_TIME_INVALID`.
- **Pourquoi un pointage manquant est-il enregistré comme anomalie plutôt que comme erreur bloquante ?**
  Les oublis de pointage sont courants en RH ; enregistrer `E_ATT_MISSING_PUNCH` avec 0 heure permet de terminer proprement l'audit du reste du fichier.
- **Comment sont gérés les week-ends et jours fériés ?**
  Les week-ends sont ignorés par défaut ; passez `include_holidays=true` pour comptabiliser tout travail de week-end en heures supplémentaires (soumis au plafond journalier).

## Écosystème et interopérabilité

S'associe à `dsh-payroll-audit` et `dsh-labor-contract` dans la famille RH et finance PerryLink. Consultez le catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

- Vérification locale : `pnpm run check` (exécute `lint`, `typecheck`, `test`, `check:readmes` et `gate`)
- Licence : Apache-2.0 (voir [LICENSE](LICENSE))

© PerryLink · Apache-2.0
