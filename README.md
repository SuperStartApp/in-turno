# SuPeR InTurno
Registro personale di entrate, uscite e turni spezzati. Next.js, Supabase, PWA online-first.
## Avvio
Node 24. npm ci; npm run dev. Impostare NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY come InVino e InGiro. Importare in Vercel come Next.js.
## Database
Progetto condiviso wpelmwygixoqmvcijpqf; migrazioni canoniche nel repository SuperStartApp/in-vino. Le tabelle turno_profiles e turno_days sono isolate per auth.uid() con RLS. Nessun accesso anonimo. Creare un account nell'area Auth di Supabase, poi accedere e impostare il cognome e nome. Nessuna registrazione pubblica nella UI.
Timbrature registrate dal server con precisione al minuto, fuso immutabile Europe/Rome. Giorno di inizio anche nei turni notturni. Solo intervalli chiusi contribuiscono ai totali. Le correzioni manuali richiedono conferma di salvataggio, con rilevazione delle modifiche concorrenti. Riposo, ferie, malattia e permesso rappresentano giornate intere senza timbrature. Il negozio è a testo libero, uno per giornata.
## Report
PDF A4 orizzontale, foglio Excel mensile con ore effettive, domeniche in tinta tenue; intervalli multipli, nome dipendente, store, assenze, note, totale mensile. Sessione persistente, PWA installabile, connessione necessaria per timbrare. Nessuna risposta privata in cache. Il registro è personale e non trasmette automaticamente dati al datore di lavoro.

Correzione rapida: nella schermata Timbra, aprire Correggi orario sull’ultima timbratura oppure toccare un orario di oggi. La modifica è atomica, ricalcola i totali e conserva il valore precedente e quello nuovo in turno_punch_corrections, isolato per proprietario. Nessuna correzione automatica o modifica dei turni fissi.

## Statistiche personali
Scheda mensile e annuale, totali e media delle ore chiuse, weekend e festività nazionali italiane (escluse patronali locali), giornate con almeno due intervalli chiusi, assenze registrate, negozi (raggruppati senza distinzione di maiuscole/minuscole), andamento settimanale o mensile e cinque giornate più lunghe con accesso alla modifica. Il confronto del periodo in corso usa gli stessi giorni di calendario del periodo precedente, se disponibili. PDF dedicato. Le categorie weekend/festivi possono sovrapporsi. Nessun nuovo accesso o tabella: calcolo dai dati personali già caricati, nessuna stima di straordinari.

## SuPeR Life
La pagina /life raccoglie le applicazioni personali e la guida PWA per Android e iPhone. La pagina /account offre registrazione e recupero password con Supabase Auth; per usare le email con utenti esterni occorrono registrazione consentita, provider SMTP configurato e redirect URL autorizzati per /account?mode=confirmed e /account?mode=reset sui domini di produzione. Non sono introdotti nuovi privilegi o tabelle; ogni applicazione mantiene la propria sessione e le policy RLS.
