# Mitt Akademiet – test av forsider

Et lite nettsted der elever og ansatte ser fire forslag til forside i Akademiets egen læringsplattform og gir en vurdering. Forslagene er skisser. Navn og innhold er oppdiktet.

- Dette settet («vgs-1») er laget for elever på videregående, 16–19 år.
- Åpnes testen i et vindu som er minst 1200 punkter bredt, vises Mac-utgaven av forsidene. Ellers vises mobilutgaven. Den som tester, ser bare én av utgavene.
- Forsidene vises i tilfeldig rekkefølge for hver person.
- Per forside: to vurderinger fra 1 til 5 og en valgfri kommentar.
- Til slutt: favoritt, den man helst ikke vil ha, hva som er viktigst, og hva som mangler.
- Svarene er anonyme. Nettsiden spør ikke om navn, skole eller klasse.

## Slik kobler du nettsiden til et Google-regneark

Så lenge `config.js` er tom, kjører siden i testmodus og lagrer ingenting.

1. Lag et nytt Google-regneark.
2. Velg Utvidelser > Apps Script. Slett det som står der, og lim inn innholdet i `google/Code.gs`.
3. Velg funksjonen `oppsett` og trykk Kjør. Godkjenn tilgangen når Google spør.
4. Velg Implementer > Ny implementering > Nettapp. Sett «Kjør som» til deg selv og «Hvem har tilgang» til «Alle».
5. Kopier nettapp-adressen og lim den inn i `config.js`.

Svarene kommer i arket «Svar». Kolonnen «visning» viser om testeren så mobilutgaven eller Mac-utgaven. Arket «Oppsummering» oppdateres ved hvert svar og viser snitt per forside og tall per gruppe, hver for seg for de to utgavene, og hva testerne mener er viktigst. Grupper med færre enn fem svar vises ikke med snitt.

Har du limt inn en eldre utgave av skriptet i et regneark, lager du et nytt, tomt regneark og gjør trinnene over på nytt. Kolonnene er endret.

## Slik publiseres siden

Settings > Pages > Deploy from a branch > `main` og `/ (root)`. Adressen blir `https://kjetileide65.github.io/mitt-akademiet/`.

## Verdt å vite

- Nettapp-adressen er offentlig. Hvem som helst kan sende inn svar, også flere ganger. Se etter uvanlige mønstre før tallene brukes.
- Svarene lagres på Google-kontoen som eier regnearket, ikke i Akademiets Microsoft 365.
- Be elevene om ikke å skrive navn i fritekstfeltene.
- Siden ber søkemotorer om ikke å indeksere den, men alle med lenken kan åpne den.

Skrifter: Inter og Space Grotesk, begge under SIL Open Font License.
