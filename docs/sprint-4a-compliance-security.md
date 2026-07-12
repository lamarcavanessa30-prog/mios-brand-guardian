# Sprint 4A - Compliance, Security and Reliability

Questo documento definisce i vincoli trasversali obbligatori per Brand Guardian prima di introdurre UI operative, persistenza, AI reale, immagini, autenticazione o pagamenti.

Brand Guardian V1 e' un prodotto di revisione marketing. Integra nello stesso flusso:

- Brand consistency.
- Anti-slop validation.
- Pre-flight content quality.

Non prende decisioni su persone, non garantisce risultati commerciali e non deve essere usato per ambiti high-risk.

## 1. Mappa dei dati

| Categoria | Finalita' | Necessita' | Origine | Destinazione | Persistenza | Retention | Cancellazione | Rischio privacy | Terze parti |
|---|---|---|---|---|---|---|---|---|---|
| Dati account | Identificare utente, accesso, piano | Necessari solo quando sara' introdotto login | Utente | Sistema account | Si, quando esistera' auth | Finche' account attivo, poi cancellazione o retention legale minima | Cancellazione account | Medio | Provider auth futuro |
| Brand Profile | Calibrare lo standard del Guardian | Necessario per valore core | Utente | Review flow | Si, se utente salva il profilo | Configurabile; default minimo | Modifica e cancellazione sempre disponibili | Medio | Nessuna nella V1 senza AI remota |
| Contenuti testuali | Eseguire audit del contenuto | Necessario per analisi | Utente | Review engine | No per default | Sessione corrente, salvo scelta esplicita | Cancellabile subito; storico opt-in | Alto | Provider AI futuro, solo se AI attiva |
| Immagini e screenshot | Audit di creativita' visuale futuro | Non necessario per V1 minima | Utente | Modulo futuro | No per default | Da definire prima della feature | Cancellazione esplicita | Alto | Storage/AI visuale futuri |
| Obiettivo e canale | Contestualizzare audit | Necessario | Utente | Review flow | Solo se storico o template salvato | Come audit associato | Cancellabile con audit | Basso/medio | Provider AI futuro, se attivo |
| Risultati AI | Produrre verdict, score, problemi, suggerimenti | Necessari quando AI sara' attiva | Sistema AI | Report | No per default; storico opt-in | Configurabile | Cancellabile con audit | Medio/alto | Provider AI futuro |
| Storico audit | Recuperare audit precedenti | Non essenziale per primo uso; utile per Pro | Utente/sistema | Area storico | Solo su scelta utente | Configurabile | Cancellazione audit singolo e totale | Alto | Storage futuro |
| Dati tecnici e log | Affidabilita', debug, sicurezza | Necessari in forma minimizzata | Sistema | Logging/monitoring | Si, ma senza contenuti o PII | Breve, proporzionata | Secondo policy log | Basso se minimizzati, alto se errati | Provider monitoring futuro |
| Metadati pagamento | Gestire abbonamento e accesso Pro | Necessari solo con pagamenti | Stripe/futuro PSP | Billing state | Si, solo metadati minimi | Secondo obblighi fiscali/contrattuali | Nei limiti legali | Medio | Stripe o PSP futuro |

## 2. Requisiti GDPR by design

### Ruoli privacy

- Titolare del trattamento: da definire formalmente prima del lancio pubblico.
- Responsabili del trattamento: da individuare per ogni fornitore che trattera' dati per conto del titolare.
- Sub-responsabili: da verificare nei DPA dei responsabili scelti.
- Registro fornitori: mantenere un elenco aggiornato di fornitori, ruolo privacy, dati trattati, finalita', paese di trattamento e sub-responsabili dichiarati.

Principi obbligatori:

- Minimizzazione: chiedere solo i dati necessari al controllo.
- Nessun salvataggio del contenuto per impostazione predefinita.
- Storico audit solo su scelta esplicita dell'utente.
- Cancellazione account, Brand Profile, contenuti e audit salvati.
- Cancellazione sicura dei dati quando vengono rimossi dall'utente o scadono i tempi di conservazione.
- Esportazione dei dati in formato leggibile.
- Retention configurabile per storico e risultati; i tempi definitivi saranno stabiliti in base a infrastruttura, obblighi legali e impostazioni utente.
- Nessun contenuto, dato personale o Brand Profile nei log.
- Cifratura in transito sempre quando applicabile.
- Cifratura a riposo per dati account, Brand Profile, contenuti salvati, storico e billing metadata.
- Segreti esclusivamente server-side.
- Separazione logica tra account, contenuti e pagamenti.
- Elenco aggiornato di responsabili e sub-responsabili.
- Screening DPIA prima del lancio pubblico.
- Processo di gestione incidenti e data breach.
- Gestione delle richieste degli interessati: accesso, cancellazione, portabilita', rettifica e opposizione.
- Verifica di DPA, trasferimenti extra SEE e clausole contrattuali dei provider prima del lancio.

Basi giuridiche da distinguere:

- Esecuzione del contratto: analisi contenuti, gestione account, accesso al servizio.
- Consenso: eventuale salvataggio storico facoltativo, comunicazioni marketing, uso di contenuti per miglioramento prodotto se mai previsto.
- Legittimo interesse: sicurezza, prevenzione abuso, log tecnici minimizzati.
- Obbligo legale: conservazione dati fiscali e pagamenti.

Divieti progettuali:

- Non usare i contenuti degli utenti per training o benchmark senza base giuridica esplicita e separata.
- Non inviare contenuti a terze parti non dichiarate.
- Non mantenere contenuti grezzi nei log, negli errori o negli analytics.

## 3. Classificazione preliminare AI Act

Intended purpose:

Brand Guardian assiste creator, professionisti e aziende nella revisione di contenuti marketing. Non prende decisioni su persone e non garantisce risultati commerciali.

Classificazione preliminare:

- Uso previsto: assistente di produttivita' e revisione contenuti marketing.
- Classificazione preliminare: il prodotto non e' progettato per impieghi high-risk ai sensi dell'AI Act.
- Decisioni automatizzate su persone: escluse.
- Output: raccomandazioni e giudizi editoriali non vincolanti.
- Brand Guardian fornisce supporto alla revisione; il risultato non e' una decisione automatica vincolante.
- Supervisione umana: obbligatoria; la decisione finale resta sempre all'utente.

Requisiti obbligatori:

- Indicare chiaramente che il controllo utilizza AI quando l'AI sara' attiva.
- Descrivere limiti, possibilita' di errore e natura non garantita del verdetto.
- Non presentare score o verdict come certezza.
- Tracciare versione del modello e versione del prompt/metodo.
- Validare output strutturati prima di mostrarli.
- Gestire output incompleti, invalidi o incoerenti.
- Valutare prima del lancio i requisiti di marcatura degli output AI.
- Esplicitare usi vietati e fuori perimetro.

Usi vietati o fuori perimetro:

- Selezione del personale.
- Valutazione credito o assicurazioni.
- Istruzione, esami o accesso a percorsi formativi.
- Salute, diagnosi, terapia o supporto psicologico.
- Giustizia, legal scoring o valutazioni probatorie.
- Accesso a servizi essenziali.
- Profilazione sensibile o valutazione di persone.
- Promessa di performance commerciali garantite.

## 4. Registro iniziale dei rischi

| Rischio | Impatto | Probabilita' | Mitigazione |
|---|---:|---:|---|
| Salvataggio involontario di contenuti sensibili | Alto | Media | Default no-save, log scrubber, storico opt-in |
| Output AI percepito come certezza | Medio/alto | Alta | Copy di limitazione, supervisione umana, verdict motivato |
| Prompt/model drift | Medio | Media | Versionamento prompt e modello |
| Output AI invalido o non strutturato | Medio | Alta | Validazione schema, fallback, errore leggibile |
| Dati personali nei log | Alto | Media | Logging policy, test, monitoraggio |
| Uso fuori perimetro high-risk | Alto | Bassa/media | Terms, warning, intended purpose chiaro |
| Dipendenza da provider AI | Medio | Media | Gateway futuro provider-agnostic |
| Storico audit troppo invasivo | Alto | Media | Opt-in, retention, cancellazione |
| Pagamenti non sincronizzati | Medio | Media | Webhook verificati, idempotenza, riconciliazione |
| Segreti nel frontend/repo | Alto | Bassa | Secret scanning, env server-side only |
| Input malevoli o prompt injection | Medio/alto | Media | Validazione input, limiti dimensionali, regole di isolamento del prompt |
| File caricati non validi o pericolosi | Alto | Media futura | Validazione file, limiti dimensione, tipi consentiti |
| Richieste duplicate o doppi addebiti | Alto | Media futura | Idempotenza, controllo stato, riconciliazione pagamenti |

## 5. Requisiti di sicurezza

- Segreti esclusivamente server-side.
- Cifratura in transito quando applicabile.
- Cifratura a riposo quando applicabile.
- Controllo degli accessi quando saranno introdotti account e aree private.
- Separazione tra account o tenant quando saranno introdotti piu' utenti.
- Principio del minimo privilegio per utenti, servizi e chiavi.
- Gestione sicura delle dipendenze e aggiornamenti periodici.
- Nessun segreto nel repository.
- Protezione da prompt injection e input malevoli quando sara' introdotta AI.
- Limiti di dimensione per testi e immagini.
- Validazione dei file caricati prima di elaborarli o salvarli.
- Cancellazione sicura dei dati.
- Webhook Stripe verificati quando saranno introdotti pagamenti.

## 6. Definition of Done sicurezza e affidabilita'

Ogni Sprint successivo e' completo solo se:

- Build TypeScript riuscita.
- Test automatici rilevanti superati o motivazione esplicita se non applicabili.
- Input validati.
- Schema validation degli output AI quando l'AI sara' introdotta.
- Errori gestiti senza schermate bianche.
- React Error Boundary previsto prima di schermate operative critiche.
- Fallback comprensibili per errori, indisponibilita' e output non validi.
- Nessun segreto nel frontend o nel repository.
- Nessun contenuto utente, dato personale o Brand Profile nei log.
- Percorso utente principale testato manualmente end-to-end.
- Stati vuoti, loading ed errore coperti dove presenti.
- Chiamate esterne con timeout quando introdotte.
- Retry limitati quando introdotti.
- Rate limit quando saranno introdotti endpoint o AI.
- Risposte AI invalide gestite quando l'AI sara' introdotta.
- Gestione dell'indisponibilita' del provider AI quando l'AI sara' introdotta.
- Monitoraggio errori previsto prima del lancio.
- Staging prima del deploy pubblico.
- Backup e ripristino quando verra' introdotto il database.
- Idempotenza delle operazioni critiche.
- Protezione da richieste duplicate e doppi addebiti quando saranno introdotti pagamenti.
- Rollback deploy possibile prima della pubblicazione.

## 7. Pagamenti futuri

- Usare Stripe Checkout o componente ospitato quando saranno introdotti pagamenti.
- Non salvare mai dati carta nell'app.
- Verificare la firma dei webhook.
- Usare idempotenza per operazioni di checkout, webhook e aggiornamento abbonamento.
- Prevenire doppi addebiti e richieste duplicate.
- Gestire pagamenti falliti e recupero dello stato.
- Gestire cancellazione e downgrade dell'abbonamento.
- Sincronizzare in modo sicuro lo stato dell'abbonamento.

## 8. Controlli obbligatori prima del lancio

- Privacy notice minima e chiara.
- Terms che definiscono intended purpose e usi vietati.
- Data processing map aggiornata.
- Registro sub-responsabili.
- DPIA screening documentato.
- Verifica assenza segreti nel repository.
- Verifica assenza contenuti nei log.
- Test cancellazione dati salvati.
- Test esportazione dati se account/storico sono attivi.
- Test output AI invalido quando AI sara' attiva.
- Test rate limit e timeout quando esisteranno chiamate esterne.
- Test gestione data breach e incident response.
- Verifica Stripe/webhook prima di qualsiasi pagamento reale.
- Verifica rollback deploy.

## 9. Attivita' per Sprint successivi

- Sprint 5: Brand Calibration deve indicare chiaramente cosa viene salvato e perche'.
- Sprint 6: New Check deve comunicare che il contenuto non viene salvato per default.
- Sprint 7: Review Rules deve produrre problemi senza loggare contenuti.
- Sprint 8: Score e Verdict devono evitare linguaggio assoluto o promesse di risultato.
- Sprint 9: Report deve distinguere evidenze, giudizio e suggerimenti.
- Sprint successivo allo storico: storico solo opt-in, con cancellazione.
- Sprint AI futura: versionare modello/prompt, validare output e gestire fallback.
- Sprint auth futura: separare account da contenuti.
- Sprint pagamenti futura: usare checkout ospitato, webhook verificati e idempotenza.

## 10. Punti per verifica legale professionale

- Base giuridica corretta per ogni finalita'.
- Privacy notice e Terms.
- DPIA screening e necessita' di DPIA completa.
- Data Processing Agreement con provider AI, hosting, monitoring, auth e pagamenti.
- Trasferimenti extra UE e SCC se applicabili.
- Retention legale per pagamenti e account.
- Requisiti AI Act applicabili alla versione pubblica.
- Marcatura o disclosure degli output generati/assistiti da AI.
- Limitazioni di responsabilita' su risultati marketing.
- Gestione richieste interessati: accesso, cancellazione, portabilita', opposizione.
