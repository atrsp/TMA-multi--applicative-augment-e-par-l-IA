# TMA multi-applicative augmentée par l'IA

Projet Commande Entreprise 2026-2027 (IMT Atlantique), en partenariat avec Sopra Steria.

**Copilote RUN** lit les tickets Jira d'une équipe de TMA, détecte les problèmes récurrents,
chiffre leur coût, repère les pics anormaux et estime le gain à traiter leur cause.
Un copilote conversationnel rend ces analyses lisibles et propose des plans d'action,
que l'équipe RUN valide.

> Le code calcule, le LLM rédige, l'humain valide. L'application ne modifie jamais Jira.

## Lancer l'application

La version à utiliser est dans [`code_version_finalisee/`](code_version_finalisee/).
Python 3.11 ou plus récent :

```bash
cd code_version_finalisee
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python3 -m uvicorn app.main:app
```

Puis ouvrir <http://localhost:8000>. Sans fichier `.env`, l'application démarre en mode
démonstration, sans LLM. Configuration, architecture et limites :
[`code_version_finalisee/README.md`](code_version_finalisee/README.md).
Guide pour l'équipe RUN : [`code_version_finalisee/docs/guide_utilisation.md`](code_version_finalisee/docs/guide_utilisation.md).

## Organisation du dépôt

| Dossier ou fichier | Contenu |
|---|---|
| `code_version_finalisee/` | **L'application livrée** : moteur d'analyse, copilote, interface web, tests, documentation |
| `tma-data/` | Les données de démonstration (`data/tickets.json`, vérité terrain), leur génération et les premières analyses |
| `tickets_jira_fictifs.csv` | Second jeu de test : 315 tickets avec les temps Jira (version sans temps à côté) |
| `ajouter_temps_tickets.py` | Ajoute les colonnes de temps au CSV fictif |
| `chatbot/` | Premier prototype de tableau de bord et de chatbot, en Streamlit (non maintenu) |
| `V1_model.py`, `V1_Bertopic.py` | Premiers modèles : TF-IDF + forêt aléatoire, puis BERTopic (non maintenus) |
| `jira_client.py`, `ticket.py`, `main.py` | Premier client de l'API Jira (non maintenu) |

Pour analyser le CSV de test, mettre dans `code_version_finalisee/.env` :

```
SOURCE=fichier
FICHIER_TICKETS=../tickets_jira_fictifs.csv
```

## Tests et recette

- **Tests automatisés** : 42 tests `pytest` (moteur, API, outils du copilote avec un faux LLM).
  Depuis `code_version_finalisee/` : `python3 -m pytest -q`.
- **Recette du 7 décembre 2026** : 27 cas de test reliés aux exigences F1 à F8 et C1 à C5
  du cahier des charges. 23 réussis, 2 partiels, 0 échoué, 2 non testés.

| Point | Résultat |
|---|---|
| Regroupement, récurrences, pics, gain | Validés sur le jeu de démonstration (ARI 0,89, pic du batch en S9) |
| Copilote (`gpt-6-luna`) | 7 questions, 7 réponses justes, aucun ticket inventé, 4,9 s en moyenne |
| Lecture d'un CSV | 315 tickets lus ; regroupement moins net sur ces tickets plus variés |
| Partiel | Catégories définies par l'équipe RUN (F2), test avec un utilisateur (C4) |
| Non testé | Jira réel (aucune instance disponible), consommation de tokens (C1) |

Le détail est dans le cahier de tests et de validation, livré avec la soutenance.

## Activer le copilote (LLM)

Dans `code_version_finalisee/`, copier `.env.example` en `.env` puis compléter :

```
AZURE_OPENAI_ENDPOINT=<adresse de la passerelle fournie par Sopra Steria>
AZURE_OPENAI_KEY=<clé fournie par Sopra Steria>
AZURE_OPENAI_DEPLOYMENT=gpt-6-luna
```

Redémarrer l'application. Le fichier `.env` est ignoré par Git (`code_version_finalisee/.gitignore`) :
la clé ne doit jamais être versionnée.

## Équipe

<!-- À valider par l'équipe : rôles repris du cahier des charges -->
- Quentin Thibaux — import des tickets (F1), documents du projet
- Skander Amor — jeu de tickets, classement et regroupement (F2, F3)
- Zainab Ramsis — récurrences et indicateurs (F4, F5), application finale
- Malak Milib — copilote et justification des réponses (F6, F7), lien avec le client
- Nathan Lunven — performances et intégration (F8)
- Ana Tereza Pereira — interface et tableau de bord, coordination