// Page « Tableau de bord » : indicateurs, alerte de pic, problèmes les plus coûteux,
// volume hebdomadaire, derniers tickets et panneau du copilote.
import { api, esc, nb, cle, cles, tendance, jauge, etiquettePlan, etiquetteStatut, graphique, optionsGraphique, ATTENTE, COULEURS } from "../outils.js";
import { monterChat } from "../chat.js";

/** Les 4 cartes d'indicateurs du haut de page : uniquement des chiffres CONSTATÉS.
 *  Le gain et le ROI, qui reposent sur des hypothèses, restent dans la page « Gain estimé ». */
function indicateurs(d) {
  const i = d.indicateurs, s = i.semaine, ref = d.periode.semaine_ref;
  const origine = texte => `<span class="origine">${texte}</span>`;
  const ecart = s.ecart_pct == null ? "pas assez d'historique pour comparer"
    : `${s.ecart_pct > 0 ? "+" : ""}${nb(s.ecart_pct)} % par rapport à l'habituel (${nb(s.habituel, 1)} / sem.)`;
  const classeEcart = s.ecart_pct != null && s.ecart_pct >= 30 ? "orange" : "";
  const principal = s.probleme_principal
    ? `<a href="#/problemes/${s.probleme_principal.id}">${esc(s.probleme_principal.nom)}</a>
       (${nb(s.probleme_principal.heures, 1)} h, ${nb(s.probleme_principal.tickets)} ticket(s))`
    : "aucun problème connu cette semaine";
  return `
    <div class="grille g4">
      <div class="carte indicateur"><p class="discret">Volume de la semaine ${origine("Jira")}</p>
        <p class="valeur">${nb(s.volume)}<small> tickets</small></p>
        <p class="petit ${classeEcart || "discret"}">${s.partielle ? "semaine en cours · " : ""}${ecart}</p></div>
      <div class="carte indicateur"><p class="discret">Charge restante ${origine("Jira")}</p>
        <p class="valeur">${nb(s.restant_total, 1)}<small> h</small></p>
        <p class="discret petit">temps restant estimé sur ${nb(s.tickets_en_cours)} ticket(s) en cours</p></div>
      <div class="carte indicateur"><p class="discret">Tickets récurrents ${origine("calculé")}</p>
        <p class="valeur">${nb(i.part_tickets_recurrents)}<small> %</small></p>
        <p class="discret petit">des tickets relèvent de ${i.nb_problemes} problème(s) connu(s)${i.nb_a_verifier ? ` · ${i.nb_a_verifier} groupe(s) à vérifier` : ""}</p></div>
      <div class="carte indicateur"><p class="discret">Nouveaux sujets ${origine("calculé")}</p>
        <p class="valeur ${s.nouveaux_sujets ? "orange" : ""}">${nb(s.nouveaux_sujets)}</p>
        <p class="discret petit">ticket(s) de S${ref.numero} sans problème connu · <a href="#/nouveaux">voir</a></p></div>
    </div>
    <div class="carte ligne-semaine">
      <span><strong>${nb(s.heures, 1)} h</strong> consignées en S${ref.numero}, dont ${nb(s.part_heures_recurrentes)} % sur des problèmes récurrents</span>
      <span>Problème n° 1 de la semaine : ${principal}</span>
      <span>Plans : <strong>${i.plans.propose}</strong> à valider · ${i.plans.valide} validé(s)</span>
      <a href="#/gain">Gain et ROI estimés →</a>
    </div>`;
}

/** Le bandeau d'alerte : pic de la semaine de référence, ou rappel des pics passés. */
function bandeauPic(d) {
  const a = d.alerte, ref = d.periode.semaine_ref;
  if (a) {
    return `<div class="bandeau pic"><span class="rond">!</span>
      <div><strong>Pic anormal détecté · ${esc(a.nom)}</strong> — ${a.observe} tickets en semaine S${a.semaine}
        pour ${nb(a.attendu, 1)} attendus (p ${a.p_valeur < 0.001 ? "< 0,001" : "= " + nb(a.p_valeur, 3)}).
        ${a.autres ? `${a.autres} autre(s) pic(s) cette semaine.` : ""}</div>
      <a class="bouton" href="#/pics">Voir l'analyse</a></div>`;
  }
  if (d.hebdo.nb_pics) {
    return `<div class="bandeau info"><div>Aucun pic en semaine S${ref.numero}. ${d.hebdo.nb_pics} pic(s) détecté(s) plus tôt
      dans la période (${d.hebdo.pics.map(s => "S" + s).join(", ")}).</div><a class="bouton" href="#/pics">Voir</a></div>`;
  }
  return "";
}

/** Le tableau des problèmes récurrents les plus coûteux. */
function tableauProblemes(d) {
  if (!d.problemes.length) return '<p class="vide">Aucun problème récurrent sur la période.</p>';
  const premiere = d.hebdo.numeros[0];
  const lignes = d.problemes.map(p => `
    <tr class="cliquable" data-lien="#/problemes/${p.id}">
      <td><strong>${esc(p.nom)}</strong><span class="sous">${esc(p.application)} · ${esc(p.type)}</span></td>
      <td class="droite chiffres">${nb(p.tickets)}</td>
      <td>${tendance(p.serie, p.pics.map(s => s - premiere))}</td>
      <td class="droite chiffres">${nb(p.heures_total)} h</td>
      <td class="droite chiffres">${nb(p.restant_total || 0, 1)} h</td>
      <td>${etiquettePlan(p.plan)}</td>
    </tr>`).join("");
  return `<div class="defilant"><table>
    <thead><tr><th>Problème</th><th class="droite">Tickets</th><th>Tendance</th><th class="droite">Heures</th>
      <th class="droite" title="Temps restant estimé dans Jira sur les tickets en cours">Restant</th><th>Plan</th></tr></thead><tbody>${lignes}</tbody></table></div>`;
}

/** Un ticket récent avec son verdict « problème connu » ou « nouveau problème ». */
export function ticketEntrant(t) {
  const p = t.probleme;
  const verdict = !t.connu ? '<span class="etiquette gris">Nouveau problème</span>'
    : p.statut === "a_verifier" ? '<span class="etiquette jaune">Groupe à vérifier</span>'
    : '<span class="etiquette orange">Problème connu</span>';
  const suite = t.connu
    ? `<p class="petit" style="margin:8px 0 0"><a href="#/problemes/${p.id}">${esc(p.nom)}</a>
         ${p.solution ? `<br><strong>Solution habituelle (${p.solution_nb}/${p.tickets}) :</strong> ${esc(p.solution)}` : ""}</p>`
    : `<p class="petit discret" style="margin:8px 0 0">Sous le seuil de ${nb(t.seuil, 2)} : à traiter normalement.</p>`;
  return `<div class="ticket-entrant">
    <p class="petit discret">${cle(t.cle)} · ${esc(t.application)} · priorité ${esc(t.priorite)}</p>
    <p class="fort">${esc(t.titre)}</p>
    <div style="display:flex;gap:10px;align-items:center">${verdict}<div style="flex:1">${jauge(t.score, t.seuil)}</div></div>
    ${suite}</div>`;
}

/** Le graphique du volume hebdomadaire : barres = tous les tickets, courbe = groupe suivi. */
function dessinerVolume(canvas, h) {
  const couleurs = h.numeros.map(n => h.pics.includes(n) ? COULEURS.alertePale : COULEURS.accentPale);
  const series = [{ type: "bar", label: "tous tickets", data: h.total, backgroundColor: couleurs, borderRadius: 3, order: 2 }];
  if (h.suivi) {
    series.push({ type: "line", label: h.suivi.nom, data: h.suivi.serie, borderColor: COULEURS.alerte,
                  backgroundColor: COULEURS.alerte, borderWidth: 2, pointRadius: 2.5, tension: .25, order: 1 });
  }
  graphique(canvas, { data: { labels: h.etiquettes, datasets: series }, options: optionsGraphique });
}

export async function afficher(zone, _parametre, etat) {
  const d = await api("tableau-de-bord");
  if (!d.pret) { zone.innerHTML = ATTENTE; return; }
  const h = d.hebdo;
  const ecart = h.moyenne ? Math.round(100 * (h.valeur_ref - h.moyenne) / h.moyenne) : 0;

  zone.innerHTML = `
    <p class="discret" style="margin-top:-8px">Périmètre : ${d.periode.nb_applications} application(s) ·
      ${nb(d.periode.nb_tickets)} tickets analysés · ${d.periode.nb_semaines} semaine(s) depuis le
      ${d.periode.debut.split("-").reverse().join("/")}</p>
    ${indicateurs(d)}
    <div style="height:16px"></div>
    ${bandeauPic(d)}
    <div class="grille deux-colonnes">
      <div class="pile">
        <div class="carte">
          <div class="titre-carte"><h2>Problèmes récurrents les plus coûteux</h2>
            <span class="discret petit">regroupement automatique · trié par heures consommées</span></div>
          ${tableauProblemes(d)}
        </div>
        <div class="grille g2">
          <div class="carte">
            <div class="titre-carte"><h2>Volume hebdomadaire</h2></div>
            <div class="hauteur-graphique"><canvas id="graphique-volume"></canvas></div>
            <div class="grille g3" style="margin-top:12px;gap:8px">
              <div><p class="discret petit">Moyenne</p><p class="fort">${nb(h.moyenne)} / sem.</p></div>
              <div><p class="discret petit">Semaine S${d.periode.semaine_ref.numero}</p>
                <p class="fort ${Math.abs(ecart) >= 15 ? "orange" : ""}">${nb(h.valeur_ref)} (${ecart >= 0 ? "+" : ""}${ecart} %)</p></div>
              <div><p class="discret petit">Pics détectés</p><p class="fort">${h.nb_pics} sur ${d.periode.nb_semaines} sem.</p></div>
            </div>
          </div>
          <div class="carte">
            <div class="titre-carte"><h2>Derniers tickets de la semaine</h2><a class="petit" href="#/nouveaux">tout voir</a></div>
            ${d.nouveaux.length ? d.nouveaux.slice(0, 3).map(ticketEntrant).join("") : '<p class="vide">Aucun ticket cette semaine.</p>'}
          </div>
        </div>
      </div>
      <div class="carte">
        <div class="titre-carte"><h2>Copilote RUN</h2><span class="discret petit">propose · vous décidez</span></div>
        <div id="zone-chat"></div>
      </div>
    </div>`;

  zone.querySelectorAll("[data-lien]").forEach(l => l.addEventListener("click", () => { location.hash = l.dataset.lien; }));
  dessinerVolume(document.getElementById("graphique-volume"), h);
  monterChat(document.getElementById("zone-chat"), etat);
}
