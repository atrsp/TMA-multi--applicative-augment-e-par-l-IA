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

| Dossier | Contenu |
|---|---|
| `code_version_finalisee/` | **L'application** : moteur d'analyse, copilote, interface web, tests, documentation |
| `tma-data/` | Les données : génération des tickets fictifs, jeux de tickets, vérité terrain, premières analyses |
| `explorations/` | Le cheminement du projet, conservé pour mémoire (voir ci-dessous) |

### Explorations

Ces travaux ont servi à choisir l'approche finale. Ils ne sont plus maintenus et leurs
chemins de fichiers peuvent devoir être ajustés pour les relancer.

| Dossier | Ce qui a été testé |
|---|---|
| `explorations/classification_rf/` | Classement supervisé des tickets : TF-IDF + forêt aléatoire |
| `explorations/bertopic/` | Regroupement non supervisé avec BERTopic (SBERT, UMAP, HDBSCAN), comparaison ARI / NMI |
| `explorations/prototype_streamlit/` | Premier tableau de bord et chatbot, en Streamlit |
| `explorations/import_jira_v1/` | Premier client de l'API Jira (lecture et création de tickets) |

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

## Configuration et secrets

Les clés (Jira, LLM) se mettent dans un fichier `.env` local, ignoré par Git
(`code_version_finalisee/.gitignore`). Le modèle `.env.example` décrit toutes les variables.

## Équipe

<!-- À valider par l'équipe : rôles repris du cahier des charges -->
- Quentin Thibaux — import des tickets (F1), documents du projet
- Skander Amor — jeu de tickets, classement et regroupement (F2, F3)
- Zainab Ramsis — récurrences et indicateurs (F4, F5), application finale
- Malak Milib — copilote et justification des réponses (F6, F7), lien avec le client
- Nathan Lunven — performances et intégration (F8)
- Ana Tereza Pereira — interface et tableau de bord, coordination