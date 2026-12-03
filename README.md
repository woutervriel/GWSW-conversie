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
2. Watchtower op de server haalt de nieuwe image vanzelf op en herstart de container. Op de server hoef je niets te doen; na een paar minuten staat de nieuwe versie live.

**Eerste keer opzetten**

1. Kopieer het compose-bestand naar de server:
   ```
   ssh app@185.223.163.155 mkdir -p apps/gwsw-conversie
   scp deploy/docker-compose.yml app@185.223.163.155:~/apps/gwsw-conversie/
   ```
2. Start de container. De server is al ingelogd bij GHCR. Daarna houdt Watchtower hem bij.
   ```
   cd ~/apps/gwsw-conversie && docker compose pull && docker compose up -d
   ```
3. Test op de server, nog vóór de DNS naar deze server wijst:
   ```
   curl -k --resolve www.gwsw-dataconversie.nl:443:127.0.0.1 https://www.gwsw-dataconversie.nl
   ```
   De HTML van de site betekent dat de labels kloppen. Een 404 betekent dat een naam in het compose-bestand (`proxy`, `production`, `letsencrypt`, `security-headers@file`) afwijkt van de Traefik-configuratie.
4. Laat de DNS naar de server wijzen, met de proxy-vinkjes uit:

   | Record | Waarde |
   |---|---|
   | A `gwsw-dataconversie.nl` | `185.223.163.155` |
   | AAAA `gwsw-dataconversie.nl` | `2a10:8c80:0:177::1` |
   | CNAME `www` | `gwsw-dataconversie.nl` |

   Laat het MX-record en de twee TXT-records (SPF, Google-verificatie) staan: die zijn voor de mail.
5. Controleer vanaf je eigen computer:
   ```
   curl -I https://www.gwsw-dataconversie.nl    # 200
   curl -I https://gwsw-dataconversie.nl        # 301 naar https://www.gwsw-dataconversie.nl/
   ```

**Certificaat en Cloudflare-proxy**

De DNS loopt via de nameservers van Cloudflare, maar de proxy staat voor dit domein uit. Traefik heeft zelf een Let's Encrypt-certificaat en verlengt dat automatisch.

- Krijg je een certificaatwaarschuwing (`TRAEFIK DEFAULT CERT`), dan is de aanvraag mislukt. Traefik probeert het pas opnieuw als de container opnieuw wordt aangemaakt:
  ```
  cd ~/apps/gwsw-conversie && docker compose up -d --force-recreate
  ```
  De oorzaak staat in `docker logs proxy 2>&1 | grep -i acme`.
- Zet de proxy-vinkjes alleen aan als de SSL/TLS-modus van het domein bij Cloudflare op "Full" staat. In de modus "Flexible" krijgen bezoekers een omleidingslus. Die instelling beheert de hostingpartij.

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
