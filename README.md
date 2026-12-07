# TMA multi-applicative augmentée par l'IA

Projet Commande Entreprise 2026 (IMT Atlantique), en partenariat avec Sopra Steria.

Le livrable est le **Copilote RUN** : une application web qui lit les tickets Jira d'une équipe
de TMA, détecte les problèmes récurrents et les pics anormaux, mesure la charge restante,
estime le gain et le retour sur investissement d'une correction de fond, et propose, avec un
copilote conversationnel, des plans d'action que l'équipe RUN valide.

## Contenu du dépôt

```
├── copilote-run/      l'application livrée (code, tests, guide d'utilisation)
├── donnees/
│   ├── demo/          jeu de démonstration (mode « demo » par défaut)
│   └── csv_fictif/    second jeu de test, au format CSV
├── outils/            script annexe de préparation des données
└── archives/          travaux exploratoires du groupe (non maintenus)
```

| Dossier ou fichier | Contenu |
|---|---|
| [`copilote-run/`](copilote-run/) | **L'application livrée.** Installation, lancement, configuration et architecture : voir son [README](copilote-run/README.md). Guide d'utilisation illustré : [`copilote-run/docs/`](copilote-run/docs/guide_utilisation.md) |
| [`donnees/demo/`](donnees/demo/) | `tickets.json` : 1 440 tickets synthétiques au format de l'API Jira ; `verite_terrain.csv` : la vraie famille de chaque ticket, pour évaluer le regroupement ; `variantes_ollama.json` : les formulations qui ont servi à générer les tickets |
| [`donnees/csv_fictif/`](donnees/csv_fictif/) | `tickets_jira_fictifs.csv` : 315 tickets avec les temps Jira (consigné, restant) ; `tickets_jira_fictifs_sans_temps.csv` : le même fichier avant l'ajout des temps |
| [`outils/ajouter_temps_tickets.py`](outils/ajouter_temps_tickets.py) | Génère les colonnes de temps du CSV fictif à partir de la version « sans temps » (tirage reproductible) |
| [`archives/`](archives/) | Premiers modèles (TF-IDF, BERTopic), premier client Jira, premier chatbot, scripts de génération et d'analyse des données. Voir son [README](archives/README.md) |

## Démarrage

L'installation et le lancement sont décrits dans le [README de l'application](copilote-run/README.md#installation).
Sans configuration, l'application démarre sur le jeu de démonstration.

Pour analyser le CSV de test, mettre dans `copilote-run/.env` :

```
SOURCE=fichier
FICHIER_TICKETS=../donnees/csv_fictif/tickets_jira_fictifs.csv
```
