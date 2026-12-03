# TMA multi-applicative augmentée par l'IA

Projet Commande Entreprise 2026 (IMT Atlantique), en partenariat avec Sopra Steria.

Le livrable est le **Copilote RUN** : une application web qui lit les tickets Jira d'une équipe
de TMA, détecte les problèmes récurrents et les pics anormaux, mesure la charge restante,
estime le gain et le retour sur investissement d'une correction de fond, et propose, avec un
copilote conversationnel, des plans d'action que l'équipe RUN valide.

## Contenu du dépôt

| Dossier ou fichier | Contenu |
|---|---|
| [`code_version_finalisee/`](code_version_finalisee/) | **L'application livrée** : installation, lancement et architecture dans son [README](code_version_finalisee/README.md), guide d'utilisation dans `docs/` |
| `tma-data/data/` | Jeu de démonstration : 1 440 tickets synthétiques et leur vérité terrain (utilisé par le mode `demo`) |
| `tickets_jira_fictifs.csv` | Second jeu de test : 315 tickets au format CSV, avec les temps Jira (consigné, restant) |
| `ajouter_temps_tickets.py` | Script qui génère les colonnes de temps de ce CSV (l'original est dans `tickets_jira_fictifs_sans_temps.csv`) |
| `archives/` | Travaux exploratoires du groupe : premiers modèles (BERTopic, TF-IDF), premier chatbot, scripts d'analyse et de génération des données |

## Démarrage rapide

```bash
cd code_version_finalisee
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app
```

Puis ouvrir <http://localhost:8000>. Sans configuration, l'application démarre sur le jeu de
démonstration. Pour analyser le CSV de test, mettre dans `code_version_finalisee/.env` :

```
SOURCE=fichier
FICHIER_TICKETS=../tickets_jira_fictifs.csv
```
