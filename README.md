# Binder builder — terre base di Magic

App web statica per decidere quali set di terre base di *Magic: The Gathering* collezionare e simulare la loro disposizione nei raccoglitori fisici (pagine, facciate, tasche), con tracciamento della collezione carta per carta.

**Online:** https://federicospc.github.io/binder-builder/

## Sviluppo locale

Nessuna build e nessuna dipendenza: solo HTML, CSS e JavaScript. Basta servire la cartella `app/`:

```bash
python3 -m http.server 8000 -d app
```

Poi apri http://localhost:8000 (aprire `index.html` con un doppio clic non funziona, perché la pagina legge `sets.json`).

Le scelte restano nel browser (`localStorage`); "Esporta / Importa CSV" le sposta tra browser o dispositivi.

## Rigenerare i dati

`app/sets.json` è generato dai dati di Scryfall; non va modificato a mano. Il censimento completo delle terre base è in `data/terre-base.jsonl.gz` (estratto dai bulk di Scryfall). Per ricostruire il JSON dell'app e verificarlo:

```bash
python3 scripts/build_sets.py && python3 scripts/controlla.py
```

Per ripartire dai bulk di Scryfall (`default-cards` e `all-cards`):

```bash
python3 scripts/estrai_terre.py default-cards.jsonl.gz all-cards.jsonl.gz
```

## Crediti

- Simboli dei set: font [Keyrune](https://keyrune.andrewgioia.com/) di Andrew Gioia.
- Dati e immagini delle carte: [Scryfall](https://scryfall.com/).
