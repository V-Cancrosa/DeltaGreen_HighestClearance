# Highest Clearance 0.3.0

Nieoficjalny moduł po polsku dla Foundry VTT 14 i systemu deltagreen 2.x. Prototyp przygotowany na podstawie kodu systemu af4e26d. Wymaga testu w działającym świecie.

## Instalacja w Foundry VTT 14

Wybierz Add-on Modules → Install Module. W polu Manifest URL wklej poniższy adres i kliknij Install. Następnie włącz moduł w świecie Delta Green. Logowanie do GitHuba nie jest wymagane.

`https://github.com/V-Cancrosa/DeltaGreen_HighestClearance/raw/main/module.json`

## Instalacja ręczna

Rozpakuj ZIP do katalogu danych Foundry tak, aby powstał plik
`Data/modules/dg-highest-clearance/module.json`. Uruchom Foundry ponownie i włącz Highest Clearance w zarządzaniu modułami świata. Moduł zmienia wygląd standardowej karty DGAgentSheet automatycznie. Wyłączenie przywraca wygląd systemu.

## Pierwszy agent

1. W katalogu aktorów kliknij „Załóż akta agenta”. Wymagane uprawnienie do tworzenia aktorów.
2. Uzupełnij tożsamość, przydział i sposób kontaktu. Epoka zmienia podpowiedzi fabularne. Jeden szkic na użytkownika i świat jest zapisywany lokalnie do czasu utworzenia postaci.
3. Sprawdź spis akt. Po zatwierdzeniu powstaje aktor. Wybór profesji uruchamia kreator systemu w jego języku. Anulowanie tego kroku pozostawia aktora w świecie. Wróć przez przycisk nad zdjęciem lub przeciągnij profesję na kartę.
4. Pseudonim, epoka i kontakt trafiają do flag aktora. Nie wpisuj tam tajnych notatek MG. Edycja akt bez przypisywania profesji aktualizuje tylko dane osobowe i flagi.

## Test po instalacji

Sprawdź na kopii świata widoczność profesji dla gracza, naliczanie więzi i zasobów, zwykłe rzuty, otwarcie akt po ponownym zalogowaniu i zachowanie istniejących agentów. Integracja profesji używa wewnętrznego pliku systemu profession-setup-flow.js, którego ścieżka może się zmienić.

Plik demo.html w repozytorium jest samodzielną symulacją formularza bez systemu. Nie wymaga instalacji.

## Powitanie

Po wczytaniu świata możesz potwierdzić odbiór lub przejść do tworzenia postaci, jeśli masz uprawnienia. Opcja ukrywania powitania jest zapisywana w przeglądarce osobno dla świata i użytkownika. Aby przywrócić okno, kliknij Highest Clearance w panelu ustawień i odznacz opcję.

Moduł próbuje wczytać opcjonalny plik banner.png obok module.json (proporcje 3:1). Jeśli go brakuje, wyświetla wbudowany znak i tytuł. Demo korzysta z wbudowanej wersji.

## Driver Card Studio

Nowe akta zaczynają się od fikcyjnej karty kierowcy. „Wróć do akt” pomija ten dokument lub odrzuca jego niezapisane zmiany. „Dołącz kartę” przenosi dane do formularza i zapisuje je w szkicu nowej postaci. Wiek liczony jest na koniec roku kampanii. W formularzu można go poprawić. Rok i styl zmienisz ponownie przez edycję karty. JSON studia obejmuje kartę bez ustawień kampanii.

- 1940–1989 — papier, sepia i maszynopis
- 1990–2001 — chłodne barwy i raster
- Od 2002 — współczesna karta w kolorach stanu

Portret dołączany do akt powinien mieć do 330 KB. Używaj danych fikcyjnych. Karta i portret są zapisywane we flagach aktora, niezależnie od awatara Foundry.

Opcjonalne logo.png w katalogu modułu zastępuje symbol w nagłówku powitania. Pełny banner.png ma pierwszeństwo.

## Wydanie testowe

[Manifest instalacyjny Foundry](https://github.com/V-Cancrosa/DeltaGreen_HighestClearance/raw/main/module.json) · [Pobierz demo HTML](https://github.com/V-Cancrosa/DeltaGreen_HighestClearance/raw/main/demo.html)

Demo uruchamia się lokalnie w przeglądarce. Testy wykonano w Chromium z symulacją API Foundry. Przed sesją sprawdź moduł na kopii świata.
