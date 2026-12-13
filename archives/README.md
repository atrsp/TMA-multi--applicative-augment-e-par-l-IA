# Archives : travaux exploratoires

Ces dossiers retracent la démarche du groupe avant l'application finale
([`copilote-run/`](../copilote-run/)). **Ils ne sont plus maintenus** : depuis la
réorganisation du dépôt, certains chemins de fichiers qu'ils contiennent ne sont plus valides
(les données sont désormais dans [`donnees/`](../donnees/)).

| Dossier | Contenu |
|---|---|
| `v1_modeles/` | Premiers essais : classification TF-IDF + RandomForest (`V1_model.py`), thèmes BERTopic (`V1_Bertopic.py`) |
| `v1_client_jira/` | Premier client de l'API Jira (`jira_client.py`, `ticket.py`, `main.py`) |
| `chatbot_streamlit/` | Premier chatbot (Streamlit + LLM à outils) et son évaluation |
| `generation_et_analyse/generation/` | Génération du jeu de démonstration avec Ollama (aujourd'hui dans `donnees/demo/`) |
| `generation_et_analyse/analysis/` | Évaluation du regroupement (TF-IDF contre SBERT, ARI et NMI), premiers calculs de récurrences et de pics |

Ce qui a été retenu de ces essais (SBERT, HDBSCAN, c-TF-IDF, test de Poisson, agent à outils)
a été réécrit dans `copilote-run/app/`.
