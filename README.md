# personal-portfolio

Mijn portfolio op [zschaeken.com](https://zschaeken.com). Eén pagina, in het Nederlands en het Engels.

## Bestanden

| Bestand | Wat |
|---|---|
| `index.html` | De hele pagina. Nederlands staat in de HTML, Engels in `data-en` op hetzelfde element. |
| `style.css` | Alle opmaak. |
| `script.js` | Taalknop, scroll-animaties en de golflijnen in de hero. Geen bibliotheken. |
| `images/` | Foto en schermafbeeldingen van de projecten. |
| `_redirects` | Stuurt de adressen van de oude pagina's door naar deze pagina. |
| `wrangler.jsonc` | Instellingen voor Cloudflare. |

## Een tekst aanpassen

Pas de Nederlandse tekst aan in het element en de Engelse in `data-en` van datzelfde element.
Vergeet je `data-en`, dan blijft die tekst Nederlands op de Engelse pagina.

`https://zschaeken.com/?lang=en` opent de pagina meteen in het Engels.

## Lokaal bekijken

```powershell
python -m http.server 4321
```

Open daarna http://localhost:4321.

## Online zetten

```powershell
npx wrangler deploy
```
