# 🛒 Spesa Comune

App per gestire in gruppo spesa, pagamenti, pasti e turni dei piatti. Disponibile come APK per Android e come sito web per iPhone.

## Funzioni

- **Profilo** con nome e avatar animale (20 disponibili)
- **Liste condivise** con codice invito
- **Spesa:** aggiungi ingredienti e segnali come comprati
- **Pagamenti:** dividi un conto in parti uguali; i debiti tra due persone si compensano
- **Calendario:** più piatti a pranzo e cena
- **Turni:** chi lava i piatti a ogni pasto

## Installazione

**Android:** apri `SpesaComune.apk` e consenti l'installazione da origini sconosciute.

**iPhone:** apri il sito in Safari, tocca **Condividi → Aggiungi alla schermata Home**, poi apri l'app dall'icona.

## Come si usa

1. Crea il tuo profilo.
2. Crea una lista, tocca **Invita** e poi **Condividi invito**.
3. Chi riceve il messaggio lo copia per intero e lo incolla in **Ho un codice invito**.

Sul sito si possono condividere liste nuove solo dopo essere entrati con un codice invito.

## Tecnologie

HTML, CSS e JavaScript, con una WebView Java per Android e Firebase Realtime Database per la sincronizzazione.

## Sicurezza

- Chi ha il codice invito può leggere e modificare la lista.
- Non ci sono account con password: non inserire dati sensibili.
- L'app registra solo chi deve quanto, non sposta denaro.