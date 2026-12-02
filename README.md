# GWSW-dataconversie: website

Statische website van https://www.gwsw-dataconversie.nl. Eén pagina: `index.html` met `css/styles.css` en de bestanden in `assets/`. Er is geen build-stap en geen JavaScript; tekst wijzigen is `index.html` bewerken.

## Lokaal bekijken

```
python3 -m http.server 8766
```

De site staat dan op http://localhost:8766.

Schermafbeelding maken (de server hierboven moet draaien, Node 22 of hoger en Google Chrome nodig):

```
node tests/shot.mjs http://localhost:8766/index.html tests/shots/hero.png 1440 900 1500
```

## Run (Docker)

```
docker build -t gwsw-conversie .
docker run --rm -p 8080:80 gwsw-conversie
```

De site staat dan op http://localhost:8080.

## Deploy

De site draait op de server `185.223.163.155` achter Traefik, naast infralytics.org en fluvius-connect.nl.

**Nieuwe versie live zetten**

1. Push naar `main`. De workflow `image` bouwt de image en zet hem op GHCR als `ghcr.io/woutervriel/gwsw-conversie:latest`. Volg de build met `gh run watch`.
2. Haal op de server de nieuwe image op:
   ```
   cd ~/apps/gwsw-conversie && docker compose pull && docker compose up -d
   ```

**Eerste keer opzetten**

1. Kopieer het compose-bestand naar de server:
   ```
   ssh app@185.223.163.155 mkdir -p apps/gwsw-conversie
   scp deploy/docker-compose.yml app@185.223.163.155:~/apps/gwsw-conversie/
   ```
2. Start de container met het commando hierboven. De server is al ingelogd bij GHCR.
3. Test op de server, nog vóór de DNS naar deze server wijst:
   ```
   curl -k --resolve www.gwsw-dataconversie.nl:443:127.0.0.1 https://www.gwsw-dataconversie.nl
   ```
   De HTML van de site betekent dat de labels kloppen. Een 404 betekent dat een naam in het compose-bestand (`proxy`, `production`, `letsencrypt`, `security-headers@file`) afwijkt van de Traefik-configuratie.
4. Zet de DNS om. Nu wijst het domein naar GitHub Pages.

   | Record | Waarde |
   |---|---|
   | A `gwsw-dataconversie.nl` | `185.223.163.155` |
   | AAAA `gwsw-dataconversie.nl` | `2a10:8c80:0:177::1` |
   | CNAME `www` | `gwsw-dataconversie.nl` |

   Verwijder eerst de A-records van GitHub Pages (`185.199.108.153` t/m `185.199.111.153`) en vervang de bestaande CNAME `www` → `woutervriel.github.io`. Laat het MX-record en de twee TXT-records (SPF, Google-verificatie) staan: die zijn voor de mail.

   Het certificaat: Traefik vraagt er zelf een aan bij Let's Encrypt zodra de DNS rechtstreeks naar de server wijst. Loopt de DNS via de Cloudflare-proxy, zoals bij fluvius-connect.nl, dan krijgen bezoekers het certificaat van Cloudflare.
5. Controleer vanaf je eigen computer:
   ```
   curl -I https://www.gwsw-dataconversie.nl    # 200
   curl -I https://gwsw-dataconversie.nl        # 301 naar https://www.gwsw-dataconversie.nl/
   ```
6. Zet daarna GitHub Pages uit (Settings → Pages). De branch `gh-pages` met de oude site kan blijven staan.

**Terug naar een vorige versie**

Elke build krijgt ook een tag `sha-<volledige commit-hash>`. Zet die tag in `image:` in het compose-bestand op de server en draai `docker compose up -d`.

## Structuur

```
index.html          de pagina, met alle tekst
css/styles.css      opmaak
assets/             lettertypen, favicon, de twee dataviewer-afbeeldingen
Dockerfile          nginx met de drie onderdelen hierboven
deploy/             compose-bestand voor de server (Traefik-labels)
tests/shot.mjs      schermafbeeldingen via Chrome
docs/superpowers/   het ontwerp
```
