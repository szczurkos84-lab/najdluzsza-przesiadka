# Najdłuższa przesiadka

Aplikacja dla przyjaciół, którzy chcą spędzić przesiadkę razem w barze na lotnisku. Podajecie do trzech miast startu, cel i datę. Aplikacja układa loty z jedną przesiadką według wspólnego czasu przy barze.

## Instalacja na Androidzie

1. Otwórz na telefonie [najnowsze wydanie](../../releases/latest) i pobierz `przesiadka.apk`.
2. Otwórz pobrany plik i zezwól przeglądarce na instalowanie aplikacji.

To wersja testowa, podpisana kluczem tymczasowym. Przed instalacją nowszej usuń starą; zapisane plany znikną razem z nią.

## Skąd dane

- Loty i ceny: publiczny serwer wyszukiwania Kiwi.com (`mcp.kiwi.com`).
- Punktualność: flightrights.net, Quiescence.eu, Eurocontrol. Źródła są opisane w aplikacji.

## Budowa

Każda zmiana w gałęzi `main` uruchamia GitHub Actions: test wyszukiwania na żywo, budowę APK, test na emulatorze i nowe wydanie.

```
npm install
npm run build
npx cap add android   # albo: npx cap add ios (wymaga komputera Mac)
```

Aplikacja jest dla osób pełnoletnich. Linia może odmówić wejścia na pokład osobie nietrzeźwej.
