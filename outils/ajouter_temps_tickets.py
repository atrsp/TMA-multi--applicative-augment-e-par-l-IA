"""Ajoute à donnees/csv_fictif/tickets_jira_fictifs.csv les temps que Jira (extension Tempo) donne pour chaque ticket.

Colonnes ajoutées, comme dans le « Suivi temporel » de Jira :
    statut                   Résolu ou En cours
    temps_consigne_h         « Consigné » : temps déjà travaillé (somme des saisies), en heures
    temps_restant_estime_h   « Restant »  : temps que l'équipe estime devoir encore passer (0 si résolu)

Les valeurs sont FICTIVES mais réalistes pour une TMA :
  - le temps dépend de la catégorie technique (une demande de droits ~1,5 h, un batch ~5 h) ;
  - les tickets d'une même catégorie et d'une même application ont des temps proches ;
  - les tickets récents sont plutôt en cours (avec du temps restant), les anciens résolus.
Le tirage est reproductible (graine fixe). Le fichier d'origine est gardé en « _sans_temps.csv ».

Lancer depuis la racine du dépôt :  python3 outils/ajouter_temps_tickets.py
"""
import csv
import math
import random
import shutil
import zlib
from datetime import datetime
from pathlib import Path

FICHIER = Path(__file__).resolve().parent.parent / "donnees" / "csv_fictif" / "tickets_jira_fictifs.csv"
ORIGINAL = FICHIER.with_name("tickets_jira_fictifs_sans_temps.csv")

# Effort total habituel d'un ticket (analyse + correction ou contournement), en heures.
EFFORT_PAR_CATEGORIE = {
    "Assistance utilisateur": 1.0,
    "Accès/authentification": 1.5,
    "Configuration": 2.5,
    "Réseau/connectivité": 3.0,
    "Fonctionnement applicatif": 4.0,
    "Données": 5.0,
    "Traitements batch": 5.0,
    "Performance": 6.0,
    "Interface partenaire": 6.0,
    "Sécurité": 8.0,
    "Demande d’évolution": 12.0,
}
EFFORT_PAR_DEFAUT = 3.0


def quart_d_heure(h):
    """Arrondi au quart d'heure, comme une saisie Tempo (minimum 15 minutes)."""
    return max(0.25, round(h * 4) / 4)


def facteur_stable(texte, bas=0.8, haut=1.25):
    """Un multiplicateur fixe par (catégorie, application) : la même famille a des temps proches."""
    return bas + (haut - bas) * (zlib.crc32(texte.encode()) % 1000) / 999


def main():
    if not ORIGINAL.exists():
        shutil.copy(FICHIER, ORIGINAL)          # on garde toujours le fichier d'origine
    with open(ORIGINAL, encoding="utf-8-sig", newline="") as f:
        lignes = list(csv.DictReader(f))
    colonnes = [c for c in lignes[0].keys()
                if c not in ("statut", "temps_consigne_h", "temps_restant_estime_h")]

    lire = lambda d: datetime.fromisoformat(d.replace("Z", "+00:00"))
    fin = max(lire(l["date_creation"]) for l in lignes)
    hasard = random.Random(2026)

    for l in lignes:
        base = EFFORT_PAR_CATEGORIE.get(l["categorie_technique"], EFFORT_PAR_DEFAUT)
        effort = base * facteur_stable(l["categorie_technique"] + l["application"])
        effort *= math.exp(hasard.gauss(0, 0.35))               # variation d'un ticket à l'autre

        age = (fin - lire(l["date_creation"])).days
        p_en_cours = 0.8 if age < 14 else 0.3 if age < 45 else 0.04
        if hasard.random() < p_en_cours:
            deja_fait = hasard.uniform(0.2, 0.7)                 # part déjà travaillée
            l["statut"] = "En cours"
            l["temps_consigne_h"] = quart_d_heure(effort * deja_fait)
            l["temps_restant_estime_h"] = max(0.5, round(effort * (1 - deja_fait) * 2) / 2)
        else:
            l["statut"] = "Résolu"
            l["temps_consigne_h"] = quart_d_heure(effort)
            l["temps_restant_estime_h"] = 0

    with open(FICHIER, "w", encoding="utf-8", newline="") as f:
        ecriture = csv.DictWriter(f, fieldnames=colonnes + ["statut", "temps_consigne_h",
                                                            "temps_restant_estime_h"],
                                  quoting=csv.QUOTE_ALL)
        ecriture.writeheader()
        ecriture.writerows(lignes)

    en_cours = [l for l in lignes if l["statut"] == "En cours"]
    print(f"{len(lignes)} tickets : {len(en_cours)} en cours, {len(lignes) - len(en_cours)} résolus")
    print(f"Consigné total : {sum(float(l['temps_consigne_h']) for l in lignes):.0f} h ; "
          f"restant total : {sum(float(l['temps_restant_estime_h']) for l in lignes):.0f} h")


if __name__ == "__main__":
    main()
