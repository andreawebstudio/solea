# Solea Pilates Studio — sito web

Sito statico (HTML + CSS + JS, nessuna dipendenza). Aprire `index.html` tramite un qualsiasi web server.

## Struttura
- `index.html` — pagina unica con le 14 sezioni nell'ordine richiesto
- `assets/css/style.css` — design system (palette in variabili CSS, tipografia fluida)
- `assets/js/config.js` — **configurazione centralizzata**: stato del sito, prenotazioni, recapiti, insegnanti, calendario, prezzi, area legale
- `assets/js/main.js` — menu, FAQ, calendario, prezzi, form
- `assets/img/` — logo e fotografia originali, non modificati

## Passaggio a "studio operativo"
Tutto da `config.js`:
1. `status: "operativo"` → nasconde le etichette "Prossima apertura"
2. `schedule: [...]` → il calendario si attiva (settimane, giorni, filtri, posti). Reformer limitato a 5 posti.
3. `pricing: [...]` → le card prezzi sostituiscono lo stato di attesa
4. `booking.active: true` + `externalUrl` → pulsanti "Prenota" e CTA header "Prenota una lezione"
5. `contact.formEndpoint` → il form invia davvero (POST JSON); conferma mostrata solo con risposta OK
6. `contact.address` + `mapEmbedUrl` → mappa nella sezione Lo studio
7. `legal.*` → link a Privacy, Cookie Policy, condizioni, dati societari

Anteprima dati dimostrativi (solo localhost): `http://localhost:PORT/?demo=1`.

## Prima della pubblicazione
- Rimuovere `noindex` in `index.html` e il blocco in `robots.txt`; attivare `canonical`, `og:image` assoluta e creare `sitemap.xml` con il dominio ufficiale
- Sostituire le immagini di ispirazione (Unsplash, licenza gratuita) con foto reali dello studio, scaricate e ottimizzate in WebP/AVIF
- Ospitare i font in locale (oggi da Google Fonts) per la privacy
- Fornire il file del monogramma S (`SOLEA LOGO1.png`) per il favicon definitivo e, se possibile, il logo in PNG trasparente
- Redigere Informativa privacy e Cookie Policy con i dati ufficiali
- Il backend del form deve validare lato server e includere antispam (il form ha già un honeypot)
