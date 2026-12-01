// Bars with locally generated images (in /public/bars/)
export const LOCAL_IMAGES = new Set([
  "abbaubar","abbildbar","abdichtbar","abgrenzbar","abhoerbar","ableitbar","abrufbar","absehbar","absicherbar","abspielbar",
  "abstimmbar","abwaehlbar","abwandelbar","abwehrbar","abzeichenbar","achtsam-bar","aenderbar","ahnbar","akkumulierbar","adressierbar",
  "anrufbar","anschliessbar","ansprechbar","anwendbar","anzeigbar","anzweifelbar","auffindbar","aufblasbar","aufladbar","aufzeichenbar",
  "ausbaubar","ausblendbar","ausfuehrbar","aushaltbar","auslagerbar","ausloesbar","auslesbar","ausschaltbar","austauschbar","auswaehlbar",
  "auswertbar","auszahlbar","automatisierbar","bearbeitbar","bebaubar","bedienbar","bedruckbar","beeinflussbar","befahrbar","begehbar",
  "begrenzbar","behebbar","beheizbar","bekaempfbar","belastbar","beleuchtbar","bemerkbar","benutzbar","beobachtbar","berechenbar",
  "beschreibbar","besetzbar","bestellbar","bestechbar","besteuerbar","betreibbar","bewohnbar","bezahlbar","bezwingbar","biegbar",
  "brauchbar","buchbar","codierbar","darstellbar","datierbar","deaktivierbar","dehnbar","definierbar","delegierbar","denkbar",
  "digitalisierbar","dokumentierbar","druckbar","durchfuehrbar","einbaubar","eingrenzbar","einplanbar","einschaltbar","einstellbar","einteilbar",
  "erfahrbar","erfassbar","erfuellbar","erkennbar","erklaerbar","erlebbar","ermittelbar","erpressbar","erreichbar","ersetzbar",
  "erweiterbar","erzwingbar","essbar","exportierbar","faltbar","findbar","abzaehlbar","aktivierbar","analysierbar","anfechtbar",
  "angreifbar","anpassbar","anrechenbar","fahrbar","fassbar","filterbar","finanzierbar","fixierbar","formbar","formatierbar",
  "fuehlbar","generierbar","geniessbar","greifbar","haftbar","haltbar","handhabbar","haertbar","heilbar","heizbar",
  "herstellbar","herzeigbar","hoerbar","importierbar","installierbar","integrierbar","kategorisierbar","klappbar","klaerbar","klonbar",
  "kombinierbar","komprimierbar","konfigurierbar","kontrollierbar","konvertierbar","kopierbar","korrigierbar","korrumpierbar","kuendbar","kuessbar",
  "ladbar","lagerbar","lehrbar","lenkbar","lernbar","lesbar","lieferbar","lokalisierbar","loesbar","machbar",
  "manipulierbar","messbar","mietbar","mischbar","modifizierbar","nachvollziehbar","nachweisbar","navigierbar","nennbar","normierbar",
  "nutzbar","optimierbar","personalisierbar","pflegbar","planbar","portierbar","positionierbar","programmierbar","protokollierbar","pruefbar",
  "quantifizierbar","realisierbar","recycelbar","reduzierbar","referenzierbar","registrierbar","regelbar","reparierbar","reproduzierbar","rettbar",
  "rockbar","rollbar","rutschbar","sagbar","schaltbar","schaetzbar","scheinbar","schmelzbar","schneidbar","schreibbar",
  "schwimmbar","sicherbar","sichtbar","simulierbar","skalierbar","sonderbar","sortierbar","speicherbar","sperrbar","spielbar",
  "spuelbar","spuerbar","steuerbar","strafbar","suchbar","synchronisierbar","tastbar","tauschbar","teilbar","testbar",
  "tragbar","transportierbar","trennbar","trinkbar","uebersetzbar","uebertragbar","ueberwindbar","umgehbar","umkehrbar","umrechenbar",
  "umsetzbar","umwandelbar","unabsehbar","unberechenbar","unbrauchbar","unessbar","unfassbar","unhaltbar","unheilbar","unlenkbar",
  "unnahbar","unsagbar","unscheinbar","unschlagbar","unsichtbar","unspielbar","untrennbar","unumkehrbar","unvermeidbar","unvorstellbar",
  "unwaehlbar","unterscheidbar","validierbar","veraenderbar","verarbeitbar","verbesserbar","verdaubar","verdoppelbar","vereinbar","vereinfachbar",
  "vererbbar","verformbar","vergessbar","vergleichbar","verhandelbar","verhinderbar","verkaufbar","verknuepfbar","verkuerzbar","verlaengerbar",
  "vermeidbar","vermietbar","verrechenbar","verschiebbar","verschluesselbar","versicherbar","versetzbar","vertretbar","verwaltbar","verwechselbar",
  "verwendbar","verwertbar","verwundbar","vervielfaeltigbar","verzeihbar","verzichtbar","visualisierbar","vorstellbar","waehlbar","wandelbar",
  "waschbar","weiterleitbar","widerlegbar","wiederholbar","wiederverwendbar","wunderbar","zahlbar","zaehlbar","zerlegbar","zitierbar",
  "zumutbar","zuruecksetzbar","zurueckverfolgbar","zusammenlegbar","zuteilbar","zuweisbar",
]);

export function getBarImageUrl(bar) {
  const slug = typeof bar === "object" ? bar.slug : bar;
  if (slug && LOCAL_IMAGES.has(slug)) {
    return `/bars/${slug}.jpg`;
  }
  return null;
}
