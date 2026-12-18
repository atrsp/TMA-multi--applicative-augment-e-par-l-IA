# TMA multi-applicative augmentée par l'IA

Projet Commande Entreprise 2026-2027 (IMT Atlantique), en partenariat avec Sopra Steria.

Le livrable est le **Copilote RUN** : une application web qui lit les tickets Jira d'une équipe
de TMA, détecte les problèmes récurrents et les pics anormaux, mesure la charge restante,
estime le gain et le retour sur investissement d'une correction de fond, et propose, avec un
copilote conversationnel, des plans d'action que l'équipe RUN valide.

> Le code calcule, le LLM rédige, l'humain valide. L'application ne modifie jamais Jira.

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

Python 3.11 ou plus récent (3.12 conseillé). Depuis la racine du dépôt :

```bash
cd copilote-run
python3 -m venv .venv
source .venv/bin/activate          # Windows : .venv\Scripts\activate
pip install -r requirements.txt
python3 -m uvicorn app.main:app
```

Puis ouvrir <http://localhost:8000>. Sans configuration, l'application démarre sur le jeu de
démonstration, sans LLM : tout fonctionne sauf le chat. Au premier lancement, le modèle
d'embeddings (environ 470 Mo) est téléchargé une fois. Détails et configuration : voir le
[README de l'application](copilote-run/README.md#installation).

## Tests et recette

- **Tests automatisés** : 43 tests `pytest` (moteur, API, outils du copilote avec un faux LLM).
  Depuis `copilote-run/` : `python3 -m pytest -q`.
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

Dans `copilote-run/`, copier `.env.example` en `.env` puis compléter :

```
AZURE_OPENAI_ENDPOINT=<adresse de la passerelle fournie par Sopra Steria>
AZURE_OPENAI_KEY=<clé fournie par Sopra Steria>
AZURE_OPENAI_DEPLOYMENT=gpt-6-luna
```

Redémarrer l'application. Les fichiers `.env` sont ignorés par Git (`.gitignore` à la racine) :
la clé ne doit jamais être versionnée.

## Équipe


- Quentin Thibaux — copilote et justification des réponses (F6, F7), documents du projet
- Skander Amor — jeu de tickets, classement et regroupement (F2, F3)
- Zainab Ramsis — récurrences et indicateurs (F4, F5), interface et tableau de bord, application finale
- Malak Milib — import des tickets (F1), lien avec le client
- Nathan Lunven — performances et intégration (F8), chatbot
- Ana Tereza Pereira — jeu de tickets, coordination et tests

## Licences et maintenance

Ce projet a été réalisé par Malak MILIB, Quentin THIBAUX, Skander AMOR, Nathan LUNVEN, Ana Tereza RIBEIRO SOARES PEREIRA et Zainab RAMSIS, étudiants de IMT Atlantique, dans le cadre du projet commande d'entreprise pour Sopra Steria. Les membres de l'équipe sont les titulaires des droits sur l'ensemble des livrables.

### Ce que couvre chaque licence

| Livrable | Licence | Fichier / mention |
|---|---|---|
| Code source (ce dépôt Git) | MIT | `LICENSE` |
| Guide d'utilisation | Licence Ouverte 2.0 (Etalab) | `LICENSE-DOCS` + mention en première page du guide |
| Enregistrement de la présentation | Licence Ouverte 2.0 (Etalab), avec réserves sur l'image et la voix des personnes | `LICENSE-VIDEO` + mention dans la description ou au début de la vidéo |

Ces deux licences permettent à Sopra Steria d'utiliser, de modifier, d'adapter et de rediffuser librement le code, le guide et la vidéo selon ses besoins, à condition de mentionner les auteurs.

### Maintenance

Les livrables sont fournis en l'état, sans garantie. L'équipe de développement n'assure ni la maintenance, ni le support, ni les évolutions du logiciel après la livraison. Toute modification ou adaptation ultérieure relève de Sopra Steria.
