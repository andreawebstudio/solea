/* =========================================================================
   SOLEA PILATES STUDIO — CONFIGURAZIONE CENTRALIZZATA DEL SITO
   -------------------------------------------------------------------------
   Questo è l'unico file da modificare per passare dalla fase di
   preapertura allo studio operativo. Nessun dato qui sotto è inventato:
   tutti i campi non ancora confermati sono lasciati vuoti, e il sito
   mostra automaticamente gli stati di attesa corrispondenti.
   ========================================================================= */

window.SOLEA_CONFIG = {

  /* Stato del sito: "preapertura" | "operativo" */
  status: "preapertura",

  /* ---------------------------------------------------------------------
     SISTEMA DI PRENOTAZIONE
     active:      true solo quando il sistema è realmente configurato.
     mode:        "external" → gestionale esterno scelto da Solea
                  "internal" → backend + database dedicati (da sviluppare
                               solo su richiesta espressa)
     externalUrl: pagina di prenotazione del gestionale esterno. Se è
                  presente il segnaposto {id}, viene sostituito con l'id
                  della lezione.
     apiBase:     endpoint del backend interno (modalità "internal").
     --------------------------------------------------------------------- */
  booking: {
    active: false,
    mode: "external",
    externalUrl: "",
    apiBase: ""
  },

  /* ---------------------------------------------------------------------
     RECAPITI E INDIRIZZO (da compilare solo con dati ufficiali)
     --------------------------------------------------------------------- */
  contact: {
    city: "Cusano Milanino, Milano",
    address: "",          // es. "Via …, n. …" — solo quando ufficiale
    email: "",            // recapito ufficiale dello studio
    phone: "",
    openingHours: [],     // es. [{ days: "Lun–Ven", hours: "7:00–21:00" }]
    mapEmbedUrl: "",      // URL embed della mappa, solo con indirizzo ufficiale
    /* Endpoint che riceve il form (POST JSON). Finché è vuoto il form
       resta in modalità preattivazione e NON simula alcun invio. */
    formEndpoint: ""
  },

  /* Account social verificati dello studio (vuoto finché non esistono) */
  studioSocial: [
    // { label: "Instagram", url: "https://www.instagram.com/…" }
  ],

  /* Profilo personale di Francesca (non è l'account ufficiale di Solea) */
  francescaInstagram: "https://www.instagram.com/francesca__cappa/",

  /* ---------------------------------------------------------------------
     CORSI — id usati da calendario e abbonamenti
     maxCapacity: null = capienza non ancora confermata
     --------------------------------------------------------------------- */
  courses: [
    { id: "reformer", name: "Reformer Pilates", maxCapacity: 5 },
    { id: "matwork",  name: "Matwork Pilates",  maxCapacity: null },
    { id: "yoga",     name: "Yoga",             maxCapacity: null }
  ],

  /* ---------------------------------------------------------------------
     INSEGNANTI AGGIUNTIVI
     Francesca Cappa è già presente nella pagina. Aggiungere qui altri
     insegnanti SOLO con foto, biografia e qualifiche confermate.
     { name, role, photo, photoAlt, bio: ["paragrafo", …], instagram }
     --------------------------------------------------------------------- */
  extraTeachers: [],

  /* ---------------------------------------------------------------------
     CALENDARIO — vuoto = stato di attesa elegante
     { id, date: "AAAA-MM-GG", time: "HH:MM", courseId, teacher,
       durationMin, level, capacity, booked }
     --------------------------------------------------------------------- */
  schedule: [],

  /* ---------------------------------------------------------------------
     PREZZI E ABBONAMENTI — vuoto = stato di attesa elegante
     { name, type: "Lezione singola" | "Pacchetto" | "Abbonamento" | …,
       price: "€ …", lessons: "…", disciplines: ["reformer", …],
       validity: "…", conditions: "…", cta: { label, url } }
     --------------------------------------------------------------------- */
  pricing: [],

  /* ---------------------------------------------------------------------
     PILATES RETREATS — vuoto = stato di attesa nel modal
     { title, dates: "12–15 giugno 2027", location, description,
       spots: numero posti disponibili (null se non gestito),
       bookingUrl: pagina di iscrizione reale }
     --------------------------------------------------------------------- */
  retreats: [],

  /* ---------------------------------------------------------------------
     AREA LEGALE — URL dei documenti ufficiali, quando redatti
     --------------------------------------------------------------------- */
  legal: {
    privacyUrl: "",
    cookieUrl: "",
    bookingTermsUrl: "",
    companyInfo: ""       // ragione sociale, P. IVA — solo dati ufficiali
  }
};
