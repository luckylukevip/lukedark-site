# Strona Luke Dark

Osobista strona TikTokera i muzyka Luke Dark (@lukedark). Cel: więcej osób słucha jego muzyki i go obserwuje.
Strona na żywo: https://luckylukevip.github.io/lukedark-site/

## Jak rozmawiać

- Odpowiadaj po polsku, prosto i krótko.
- Rób małe, dosłowne zmiany. Nie przerabiaj rzeczy, o które nikt nie prosił.
- Zmieniaj tylko wskazany element. Resztę zostaw dokładnie tak, jak była.
- Nie twórz dokumentów projektowych. Krótka rozmowa wystarczy, także gdy skill `brainstorming` każe napisać dokument albo plan.

## Pliki

| Plik | Co zawiera |
|---|---|
| `index.html` | cała strona: HTML, CSS, JavaScript i rysunki SVG |
| `game.js` | mini gra „Ucieczka po koronę” |
| `swiper.js` | gotowa biblioteka Swiper 14.6.0 (MIT), nie edytuj jej |
| `intro.m4a` | 28 sekund intro bez słów |
| `*.woff2` | fonty Unbounded i Shantell Sans |

Nie ma frameworka, instalacji ani budowania. Pierwsza wersja strony: `git show 8b38f14:index.html`.

## Styl

- Animowany komiks nocą: czerń i zieleń, złoto jako akcent, neony, skate i korony.
- Cztery strony: Start, Sklep, Sesja, VIP. Menu to korony. Kropki ma tylko korona aktywnej strony.
- Tytuł „Luke Dark” ma złoty gradient, czarny kontur i zielony cień 3D, bez poświaty. Nie zmieniaj jego kształtu.
- Sesja mówi o terapii. Tam jest spokojnie: bez muzyki i bez efektów „BACH!”. Nie usuwaj numerów pomocy 116 123 i 116 111.

## Zasady działania

- Muzyka gra tylko po kliknięciu „Zagraj intro”. Nigdy sama i nigdy po kliknięciu Luke'a.
- Nie dodawaj całej piosenki „VIP” ani jej tekstu, dopóki Luke Dark jej nie wyda.
- Strony zmieniają się tylko w prawo i w lewo. Robi to Swiper, także dla menu.
- Jedno kliknięcie Luke'a poprawia koronę. Dwa kliknięcia w ciągu 0,7 sekundy włączają grę.
- Przy ustawieniu „ogranicz ruch” w telefonie animacje strony są wyłączone.

## Gra

- Luke zaczyna bez korony. Małe korony leżą na trasie, każda daje 10 punktów.
- Co 5 małych koron pojawia się jedna korona na górze, najwyżej 3. Po pierwszej Luke dostaje koronę na głowę.
- 15 małych koron to jedna główna korona.
- Gra przyspiesza razem z wynikiem.
- Dotknięcie to skok. Przesunięcie palcem w dół to kucnięcie pod UFO. Kucnięcie trwa tyle co skok.
- Ustawienia prędkości i skoku są na początku `game.js` oraz w funkcjach `tick` i `spawn`.

## Sprawdzanie zmian

1. Uruchom serwer w folderze projektu: `python3 -m http.server 8765` (na Windows: `py -m http.server 8765`).
2. Otwórz http://localhost:8765 i sprawdź konsolę przeglądarki.
3. Sprawdź telefon (390x844 i 320x568), telefon poziomo (844x390) i komputer (1280x800).
4. Sprawdź menu, przesuwanie palcem, jedno i dwa kliknięcia Luke'a oraz to, że muzyka nie włącza się sama.
5. Powiedz wprost, czego nie dało się sprawdzić, na przykład prawdziwego iPhone'a.

## Zapis i publikacja

- Pracujemy na gałęzi `main`, bez pull requestów.
- Każdy push do `main` od razu publikuje stronę. Przed commitem i pushem pokaż zmiany i zapytaj o zgodę.
- Po pushu sprawdź, czy strona na żywo ma nową wersję. Trwa to zwykle około minuty, a telefon może trzymać starą do 10 minut.
- Repozytorium jest publiczne. Nie zapisuj w nim haseł, prywatnych adresów ani nazwisk.
- Do pusha potrzebne jest konto GitHub `luckylukevip` (`gh auth login`).

## Skille

- `frontend-design`: wygląd i styl strony.
- `brainstorming`: rozmowa o nowych pomysłach.

Claude czyta je z `.claude/skills`, a Codex z `.agents/skills`. Oba foldery mają te same pliki, więc zmieniaj je razem.
Źródła: frontend-design 1.1.1 od Anthropic (Apache 2.0) i superpowers 7.0.2, autor Jesse Vincent (MIT). Licencje leżą obok skilli.
