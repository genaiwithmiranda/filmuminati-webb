#!/usr/bin/env python3
"""Bygger de engelska sidorna (index-en, films, about, contact) av de svenska i site/ring.
Kör igen efter varje ändring i de svenska sidorna:  python3 site/tools/build_en.py"""
import os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ring')
PAGES = {'index.html': 'index-en.html', 'filmer.html': 'films.html', 'om.html': 'about.html', 'kontakt.html': 'contact.html'}

# Text som står mellan taggar eller i attribut, samma på alla sidor
T = {
 'Hoppa till innehållet': 'Skip to content', 'Filmuminati, till toppen': 'Filmuminati, back to top', 'Filmuminati, till startsidan': 'Filmuminati, to the home page',
 'Huvudmeny': 'Main menu', 'Startsida': 'Home', 'Filmer': 'Films', 'Om oss': 'About', 'Hör av dig': 'Get in touch',
 'Filmuminati. Prisvinnande filmproduktion.': 'Filmuminati. Award-winning film production.', 'Se filmerna': 'See the films',
 'Scrolla in i ringen · dra för att snurra': 'Scroll into the ring · drag to spin', 'Visningsläge': 'View mode', 'Närbild': 'Close-up', 'Översikt': 'Overview',
 'Föregående film': 'Previous film', 'Se filmen': 'Watch the film', 'Nästa film': 'Next film', 'Välj film': 'Choose a film',
 'Filmens styrka är att väcka känslor.': 'The power of film is to stir emotions.', 'Mer om oss': 'More about us', 'Det här gör vi': 'What we do', 'Läs mer om vad vi gör': 'Read more about what we do',
 'Filmuminati är en prisvinnande filmproduktion i Sundsvall.': 'Filmuminati is an award-winning film production company in Sundsvall, Sweden.',
 'år i branschen': 'years in the industry', 'internationella filmfestivaler': 'international film festivals', 'priser': 'awards',
 'Kunder i urval': 'Selected clients', 'Vill du göra film?': 'Want to make a film?', 'Mejla eller ring, så pratar vi om din film.': 'Email or call, and we’ll talk about your film.',
 'E-post': 'Email', 'Telefon': 'Phone', 'Adress': 'Address', 'Kopiera mejladressen': 'Copy email address', 'Kopiera': 'Copy',
 'Filmvisning': 'Film viewer', 'Stäng ✕': 'Close ✕', 'Välj': 'Select', 'Spela': 'Play', 'Alla filmer': 'All films', 'Kontakt': 'Contact', 'Till startsidan': 'To the home page',
 # Om oss
 'Filmteam i motljus på en teaterscen under en inspelning': 'Film crew backlit on a theatre stage during a shoot',
 'Prisvinnande filmproduktion i Sundsvall.': 'Award-winning film production in Sundsvall, Sweden.', 'Om Filmuminati': 'About Filmuminati',
 'En film ska göra något med den som tittar.': 'A film should do something to the person watching.',
 'Filmuminati är ett filmproduktionsbolag i Sundsvall. En bra film visar en plats du aldrig har varit på, eller får dig att se din egen vardag med nya ögon. Med brett kontaktnät och egen teknisk maskinpark skräddarsyr vi varje produktion, stor som liten.':
   'Filmuminati is a film production company in Sundsvall, Sweden. A good film shows you a place you have never been, or makes you see your own everyday life with new eyes. With a wide network and our own technical equipment, we tailor every production, large or small.',
 'Porträtt i svartvitt: filmfotograf med filmkamera på ett fält': 'Black and white portrait: cinematographer with a film camera in a field',
 'Regissör, manusförfattare och filmfotograf': 'Director, screenwriter and cinematographer',
 'I 20 år har Måns arbetat som regissör, manusförfattare och filmfotograf. Han är utbildad dokumentärfilmare och har gått Alma Manusutbildning i Sunne.':
   'For 20 years Måns has worked as a director, screenwriter and cinematographer. He is a trained documentary filmmaker and studied at Alma Manusutbildning in Sunne.',
 'År i branschen': 'Years in the industry', 'Filmfestivaler': 'Film festivals', 'Priser': 'Awards', 'Meriter': 'Credits', 'Produktion': 'Production', 'Brett kontaktnät och egen teknisk maskinpark, för stora och små produktioner': 'A wide network and our own technical equipment, for productions large and small',
 '”Mammons Tempel”, gjord helt utan budget': '“Temple of Mammon”, made with no budget at all', 'Premiär': 'Premiere', 'I tävlan': 'In competition', 'Fotopris': 'Cinematography',
 'Två priser för bästa foto för dokumentären ”Oh it Hertz”, bland dem FNF/Nordic Docs pris ”Beste Dokumentarfilmfoto”': 'Two awards for best cinematography for the documentary “Oh it Hertz”, including the FNF/Nordic Docs award “Best Documentary Cinematography”',
 'Ur ”Oh, it Hertz!”': 'From “Oh, it Hertz!”', 'Prisad för bästa dokumentärfilmfoto av FNF/Nordic Docs.': 'Awarded best documentary cinematography by FNF/Nordic Docs.',
 # Filmer
 'Reklamfilm, dokumentärfilm och trailers.': 'Commercials, documentaries and trailers.', 'Ur ”Norrlands trä”': 'From “Norrlands trä”', 'Från idé till färdig film': 'From idea to finished film',
 'Här är ett urval av våra produktioner: reklamfilm, företagsfilm, dokumentärfilm och trailers för företag, myndigheter och kommuner i hela Sverige.':
   'Here is a selection of our productions: commercials, corporate films, documentaries and trailers for companies, public agencies and municipalities across Sweden.',
 # Kontakt
 'Filmproduktion i Sundsvall, för kunder i hela Sverige.': 'Film production in Sundsvall, for clients across Sweden.',
 'Vill du göra reklamfilm, företagsfilm eller dokumentärfilm? Mejla eller ring, så pratar vi om din film.': 'Want to make a commercial, a corporate film or a documentary? Email or call, and we’ll talk about your film.',
}
# Sidtitel och beskrivning per sida
META = {
 'index.html': ('Film production in Sundsvall, Sweden · Commercials and documentaries · Filmuminati', 'Filmuminati is an award-winning film production company in Sundsvall, Sweden. We make commercials, corporate films, documentaries and trailers for clients across Sweden.'),
 'om.html': ('About Filmuminati · Måns Berthas, director and cinematographer', 'Filmuminati is a film production company in Sundsvall, Sweden, run by Måns Berthas, director, screenwriter and cinematographer with 20 years in the industry and more than 30 awards.'),
 'filmer.html': ('Commercials, documentaries and trailers · Filmuminati', 'Watch films by Filmuminati in Sundsvall, Sweden: commercials, corporate films, documentaries and trailers for Luftfartsverket, the Swedish Police, Sundsvall Municipality and more.'),
 'kontakt.html': ('Contact Filmuminati · Film production in Sundsvall, Sweden', 'Contact Filmuminati, film production in Sundsvall, Sweden. Email mans@filmuminati.com or call +46 70 6865248 about commercials, corporate films or documentaries.'),
}
# Bitar med taggar inuti, ersätts som de står
RAW = [
 ('<p>Vi gör <b>reklamfilm</b>, <b>företagsfilm</b>, <b>dokumentärfilm</b> och <b>trailers</b> för företag, myndigheter och kommuner i hela Sverige, från manus och regi till filmfoto.</p>',
  '<p>We make <b>commercials</b>, <b>corporate films</b>, <b>documentaries</b> and <b>trailers</b> for companies, public agencies and municipalities across Sweden, from script and directing to cinematography.</p>'),
 ('Ur ”Välkomna!”<br>', 'From “Välkomna!”<br>'),
 ('"name": "Filmer från Filmuminati"', '"name": "Films by Filmuminati"'),
 ('Prisvinnande filmproduktion i Sundsvall. Filmuminati gör reklamfilm, dokumentärfilm och andra filmer som engagerar och skapar ett avtryck hos tittarna.', 'Award-winning film production in Sundsvall, Sweden. Filmuminati makes commercials, documentaries and other films that engage and leave a mark on the viewer.'),
 ('<html lang="sv">', '<html lang="en">'), ('content="sv_SE"', 'content="en_GB"'),
]
missing = []
for sv, en in PAGES.items():
    h = open(os.path.join(R, sv), encoding='utf-8').read()
    # språkknappen pekar tillbaka på den svenska sidan
    m = re.search(r'<a class="lang"[^>]*>.*?</a>', h, re.S); assert m, 'språkknapp saknas i ' + sv
    h = h[:m.start()] + '<a class="lang" data-cur="en" href="%s" hreflang="sv" lang="sv" aria-label="Byt till svenska"><span aria-hidden="true">SV</span><span aria-hidden="true">EN</span></a>' % sv + h[m.end():]
    keep = {}                                    # hreflang-länkarna ska stå kvar orörda
    def stash(mm): k = '@@%d@@' % len(keep); keep[k] = mm.group(0); return k
    h = re.sub(r'<link rel="alternate" hreflang[^>]*>|<a class="lang"[^>]*>', stash, h)
    title, desc = META[sv]
    h = re.sub(r'<title>.*?</title>', '<title>%s</title>' % title, h, 1)
    for pat in (r'(<meta name="description" content=")[^"]*', r'(<meta property="og:description" content=")[^"]*', r'(<meta name="twitter:description" content=")[^"]*'):
        h = re.sub(pat, lambda mm: mm.group(1) + desc, h)
    for pat in (r'(<meta property="og:title" content=")[^"]*', r'(<meta name="twitter:title" content=")[^"]*'):
        h = re.sub(pat, lambda mm: mm.group(1) + title, h)
    for a, b in RAW: h = h.replace(a, b)
    for a in sorted(T, key=len, reverse=True):
        h = h.replace('>' + a + '<', '>' + T[a] + '<').replace('"' + a + '"', '"' + T[a] + '"')
    # länkar och adresser till de engelska sidorna
    h = h.replace('https://www.filmuminati.com/"', 'https://www.filmuminati.com/index-en.html"')
    for a, b in PAGES.items():
        h = h.replace('href="%s' % a, 'href="%s' % b).replace('filmuminati.com/%s' % a, 'filmuminati.com/%s' % b)
    for k, v in keep.items(): h = h.replace(k, v)
    open(os.path.join(R, en), 'w', encoding='utf-8').write(h)
    # kontroll: svenska bokstäver som finns kvar i synlig text
    body = re.sub(r'<style.*?</style>|<script.*?</script>|<!--.*?-->', '', h, flags=re.S)
    for s in re.findall(r'>([^<>]*[åäöÅÄÖ][^<>]*)<|(?:aria-label|alt|content)="([^"]*[åäöÅÄÖ][^"]*)"', body):
        s = (s[0] or s[1]).strip()
        if s: missing.append((en, s[:90]))
for m in missing: print('KVAR:', m)
print('klart:', ', '.join(PAGES.values()))
