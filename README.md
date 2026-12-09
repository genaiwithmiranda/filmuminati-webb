# Filmuminati – webbplats

## ▶ Se demon här

**[Öppna demon av Filmuminatis webbplats](https://genaiwithmiranda.github.io/filmuminati-webb/)**

Länken öppnar sajten direkt i webbläsaren. Inget behöver laddas ner.

---

Webbplats för Filmuminati, filmproduktion i Sundsvall. Statisk sajt utan byggsteg.

## Köra sidan på egen dator

Dubbelklicka på `Starta Filmuminati.command` (Mac), eller kör:

```bash
python3 serve.py 4173
```

Öppna sedan http://localhost:4173 i webbläsaren.

## Innehåll

| Mapp/fil | Vad |
|---|---|
| `ring/` | Sidorna: startsida, filmer, om oss, kontakt, på svenska och engelska |
| `assets/` | Filmer, bilder och logotyp |
| `vendor/` | three.js, som driver filmringen på startsidan |
| `style.css` | Gemensam grundstil |
| `tools/build_en.py` | Skapar de engelska sidorna från de svenska |

De engelska sidorna (`index-en.html`, `films.html`, `about.html`, `contact.html`) skapas av skriptet. Ändra i de svenska sidorna och kör sedan:

```bash
cd ring && python3 ../tools/build_en.py
```

Filmer, bilder och logotyp tillhör Filmuminati.
