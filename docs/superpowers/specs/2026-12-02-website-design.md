# gwsw-dataconversie.nl: nieuwe website (design)

## Waarom

De huidige site is een Jekyll-pagina met het Cayman-thema op GitHub Pages. Naast infralytics.org en fluvius-connect.nl oogt hij verouderd, en de tekst zegt minder dan wat er over deze dienst op infralytics.org staat.

GWSW-dataconversie is advies plus conversie per opdracht: eenmalig, of meerdere keren op verzoek. Fluvius-Connect is het platform voor wie het doorlopend en automatisch wil. De site moet dat onderscheid in één oogopslag duidelijk maken.

## Doelen

- Eén pagina die er even verzorgd uitziet als de twee zustersites en herkenbaar bij infralytics hoort.
- Tekst die uitlegt wat je krijgt, hoe het gaat, voor wie het al gedaan is en wie het doen.
- Draait op de eigen server, naast de andere twee sites, met dezelfde manier van uitrollen.

## Niet-doelen

- Geen Django, geen admin, geen database, geen contactformulier (mailto en telefoon volstaan).
- Geen meerdere pagina's, geen blog, geen Engelse versie.
- Geen animaties zoals de rivier van Fluvius-Connect. Hooguit een rustige reveal bij scrollen, uit bij `prefers-reduced-motion`.

## Anti-doelen

- De site mag niet lezen als concurrent of kopie van Fluvius-Connect.
- Geen verzonnen cijfers of klantnamen: alleen wat al op infralytics.org of de huidige site staat.

## Aanpakken

| | Aanpak | Afweging |
|---|---|---|
| A | Eén handgeschreven `index.html` + één CSS-bestand | Geen build-stap, niets dat kan verouderen. Tekst wijzigen = HTML bewerken. |
| B | Zoals Fluvius-Connect: `content/site.yaml` + template + `build.py` | Tekst los van opmaak, maar een Python-build, een gegenereerd bestand dat mee moet in de commit en tests om dat te bewaken. |
| C | Jekyll houden met eigen layout | Vervalt: de site verhuist naar de eigen server, dus de GitHub Pages-build is weg. |

**Gekozen: A** (akkoord van Wouter). De tekst verandert zelden en het is één pagina.

## Ontwerp

**Vorm** (bijgesteld na de eerste schermafbeeldingen, akkoord van Wouter): verwant aan infralytics.org, maar met een eigen gezicht: diepblauwe banden (hero, dataviewer, contact), koppen in IBM Plex Sans 600 (eerder Space Grotesk; vervangen bij de unslop-ronde), ronde kaarten en knoppen, een stippenraster. Het schema in de hero staat op een donkere kaart. De punten hieronder beschrijven het eerste voorstel.
- Lichte "blauwdruk"-achtergrond met tekenraster, IBM Plex Sans en Mono (zelf gehost, overgenomen uit infralytics), dezelfde kaartstijl, mono-labels boven koppen.
- Eigen accent: het heldere blauw uit het bestaande conversieschema (`#29abe2`-familie), zodat het een eigen site is en geen kopie.
- Eén donkere "nacht"-band voor de dataviewer-afbeeldingen.
- Aanspreekvorm "je", net als infralytics.org.

**Secties, van boven naar beneden**

1. **Kop**: woordmerk "GWSW dataconversie", navigatie (Hoe het werkt, Wat je krijgt, Referenties, Contact).
2. **Hero**: kop, twee zinnen, knoppen "Neem contact op" en "Zo werkt het". Rechts het conversieschema als SVG.
3. **Hoe het werkt**: vijf stappen (export uit beheerpakket/GIS/spreadsheet/AutoCAD → mapping → conversie naar OROX/.ttl → upload naar de GWSW-server → optioneel PDOK of dataviewer), plus de aftakking naar een rekenmodel via HydX.
4. **Wat je krijgt**: kaarten. Onafhankelijk van beheersoftware; mapping naar wens; meer uitvoerformaten (.ttl, .xml, .shp); nulmeting; HydX-rekenbestanden; dataset bruikbaar als onderlegger in andere systemen.
5. **Dataviewer** (nacht-band): de twee bestaande schermafbeeldingen met een korte toelichting.
6. **Voor wie we dit deden**: de lijst gemeenten en waterschappen van de projectpagina op infralytics.org, als rustige mono-lijst.
7. **Doorlopend in plaats van per opdracht?**: één blok dat naar fluvius-connect.nl verwijst.
8. **Contact**: Wouter van Riel (infralytics) en Marco van Bijnen, elk met e-mailadres; telefoonnummer van Wouter zoals op fluvius-connect.nl.
9. **Voet**: links naar infralytics.org, fluvius-connect.nl, data.gwsw.nl.

**Tekst**: herschreven op basis van de huidige `index.md` en de projectpagina "GWSW-conversie" op infralytics.org. Externe links openen in een nieuw tabblad.

**Afbeeldingen**: de twee dataviewer-PNG's zijn overgenomen van de oude site. Het conversieschema wordt opnieuw getekend als inline SVG in de nieuwe stijl.

## Hosting

Zelfde opzet als Fluvius-Connect:

- De site staat op `main`. De branch `gh-pages` met de oude Jekyll-site is na de verhuizing verwijderd en GitHub Pages staat uit.
- `Dockerfile`: `nginx:1.27-alpine` met `index.html`, `css/`, `assets/`.
- `.github/workflows/image.yml`: bij een push naar `main` de image bouwen en naar `ghcr.io/woutervriel/gwsw-conversie` sturen (`latest` en `sha-<hash>`).
- `deploy/docker-compose.yml`: Traefik-labels voor `www.gwsw-dataconversie.nl` en `gwsw-dataconversie.nl`; het kale domein verwijst door naar `www`, omdat bestaande links (onder meer op infralytics.org) naar `www` wijzen.
- `README.md`: lokaal draaien, uitrollen, DNS omzetten, terugdraaien.

Uitgevoerd op 2 december 2026: de container draait in `~/apps/gwsw-conversie` en de DNS wijst rechtstreeks naar de server, zonder Cloudflare-proxy. Traefik heeft een eigen Let's Encrypt-certificaat. Bij de zustersites staat de proxy wel aan; voor dit domein gaf dat een omleidingslus (zie de README).

## Controle

- `tests/shot.mjs` overgenomen uit Fluvius-Connect voor schermafbeeldingen op 1440 en 390 breed.
- Geen unit-tests: er is geen logica.

## Open

- Geen. Het bedrijf van Marco heet "M. van Bijnen Advies B.V." (bevestigd door Wouter), zonder link, net als op fluvius-connect.nl.

## Aan de bouwer

Exacte teksten, de SVG van het schema, maatvoering en kleurnuances binnen het hierboven beschreven kader.
