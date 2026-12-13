// Page « Gain estimé » : les heures économisées par an si l'on traite la cause de chaque
// problème récurrent, selon trois scénarios.
import { api, esc, nb, graphique, optionsGraphique, ATTENTE, COULEURS, texteRoi } from "../outils.js";

export async function afficher(zone) {
  const d = await api("gain");
  if (!d.pret) { zone.innerHTML = ATTENTE; return; }
  const pct = t => nb(t * 100) + " %";

  zone.innerHTML = `
    <div class="pile">
      ${d.avertissements.map(a => `<div class="bandeau attention"><div>${esc(a)}</div></div>`).join("")}
      <div class="grille g3">
        ${[["pessimiste", "Scénario pessimiste"], ["median", "Scénario médian"], ["optimiste", "Scénario optimiste"]].map(([cle, titre]) => `
          <div class="carte indicateur"><p class="discret">${titre}</p>
            <p class="valeur">${nb(d.total[cle])} h<small> / an</small></p>
            <p class="discret petit">${pct(d.taux[cle])} des tickets évités une fois la cause traitée</p></div>`).join("")}
      </div>
      <div class="carte">
        <h3>Comment le gain est-il calculé ?</h3>
        <p class="discret">Gain annuel = heures consommées par semaine × 52 semaines × part des tickets évités.
          Les heures par semaine sont mesurées sur les ${d.nb_semaines} semaine(s) analysées. Les trois parts
          (${pct(d.taux.pessimiste)}, ${pct(d.taux.median)}, ${pct(d.taux.optimiste)}) sont des hypothèses, modifiables dans
          « Connecteurs et seuils ». Seuls les problèmes récurrents sont comptés.</p>
        <h3 style="margin-top:12px">Et le ROI ?</h3>
        <p class="discret">ROI = gain annuel médian ÷ effort de la correction de fond : le nombre d'heures gagnées chaque
          année pour une heure investie. « Remboursé en » = effort ÷ heures évitées par semaine. L'effort vient du plan
          d'action quand l'équipe l'a estimé ; sinon, l'hypothèse par défaut de ${nb(d.effort_defaut)} h (≈ ${nb(d.effort_defaut / 8, 1)} jours)
          s'applique, marquée d'un astérisque. Les problèmes sont triés du meilleur ROI au moins bon.</p>
        <p class="discret">Charge restante actuelle sur ces problèmes : <strong>${nb(d.restant_total, 1)} h</strong>
          (temps restant estimé dans Jira sur les tickets en cours).</p>
      </div>
      <div class="carte">
        <div class="titre-carte"><h2>Gain par problème</h2><span class="discret petit">trié par ROI de la correction</span></div>
        ${d.problemes.length ? `
        <div class="hauteur-graphique" style="height:${60 + 34 * d.problemes.length}px"><canvas id="graphique-gain"></canvas></div>
        <div class="defilant"><table style="margin-top:14px">
          <thead><tr><th>Problème</th><th class="droite">Tickets</th><th class="droite">Heures consommées</th>
            <th class="droite">Heures / semaine</th><th class="droite">Restant</th><th class="droite">Gain médian / an</th><th class="droite">Effort correction</th><th class="droite">ROI</th></tr></thead>
          <tbody>${d.problemes.map(p => `<tr class="cliquable" data-lien="#/problemes/${p.id}">
            <td><strong>${esc(p.nom)}</strong><span class="sous">${esc(p.application)}</span></td>
            <td class="droite chiffres">${nb(p.tickets)}</td><td class="droite chiffres">${nb(p.heures_total)} h</td>
            <td class="droite chiffres">${nb(p.heures_par_semaine, 1)} h</td>
            <td class="droite chiffres">${nb(p.restant_total, 1)} h<span class="sous">${nb(p.tickets_en_cours)} en cours</span></td>
            <td class="droite chiffres">${nb(p.gain.median)} h<span class="sous">${nb(p.gain.pessimiste)} – ${nb(p.gain.optimiste)} h</span></td>
            <td class="droite chiffres">${p.roi ? nb(p.roi.effort_h) + " h" + (p.roi.effort_origine === "plan" ? "" : " *") : "—"}</td>
            <td class="droite chiffres fort">${texteRoi(p.roi)}</td></tr>`).join("")}</tbody>
        </table></div>
        <p class="discret petit" style="margin-top:8px">* effort par défaut (${nb(d.effort_defaut)} h) : à remplacer par l'estimation de l'équipe sur le plan d'action.</p>` : '<p class="vide">Aucun problème récurrent : pas de gain à estimer.</p>'}
      </div>
    </div>`;

  zone.querySelectorAll("[data-lien]").forEach(l => l.addEventListener("click", () => { location.hash = l.dataset.lien; }));
  if (!d.problemes.length) return;
  // Barres horizontales : du scénario pessimiste (foncé) à l'optimiste (clair).
  const court = nom => nom.length > 46 ? nom.slice(0, 44) + "…" : nom;
  graphique(document.getElementById("graphique-gain"), {
    type: "bar",
    data: { labels: d.problemes.map(p => court(p.nom)), datasets: [
      { label: "pessimiste", data: d.problemes.map(p => p.gain.pessimiste), backgroundColor: COULEURS.accent },
      { label: "médian", data: d.problemes.map(p => p.gain.median), backgroundColor: COULEURS.accentMoyen },
      { label: "optimiste", data: d.problemes.map(p => p.gain.optimiste), backgroundColor: COULEURS.accentPale }] },
    options: { ...optionsGraphique, indexAxis: "y",
               scales: { x: { beginAtZero: true, title: { display: true, text: "heures par an" } }, y: { grid: { display: false } } } },
  });
}
