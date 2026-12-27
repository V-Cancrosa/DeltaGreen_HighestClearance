# Highest Clearance 0.4.0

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
3. Sprawdź kartę agenta. Po zatwierdzeniu powstaje aktor. Wybór profesji uruchamia kreator systemu w jego języku. Anulowanie tego kroku pozostawia aktora w świecie. Wróć przez przycisk nad zdjęciem lub przeciągnij profesję na kartę.
4. Pseudonim, epoka i kontakt trafiają do flag aktora. Nie wpisuj tam tajnych notatek MG. Edycja akt bez przypisywania profesji aktualizuje tylko dane osobowe i flagi.

## Test po instalacji

Sprawdź na kopii świata widoczność profesji dla gracza, naliczanie więzi i zasobów, zwykłe rzuty, otwarcie akt po ponownym zalogowaniu i zachowanie istniejących agentów. Integracja profesji używa wewnętrznego pliku systemu profession-setup-flow.js, którego ścieżka może się zmienić.

Plik demo.html w repozytorium jest samodzielną symulacją formularza bez systemu. Nie wymaga instalacji.

## Powitanie

Po wczytaniu świata możesz potwierdzić odbiór lub przejść do tworzenia postaci, jeśli masz uprawnienia. Opcja ukrywania powitania jest zapisywana w przeglądarce osobno dla świata i użytkownika. Aby przywrócić okno, kliknij Highest Clearance w panelu ustawień i odznacz opcję.

Moduł próbuje wczytać opcjonalny plik banner.png obok module.json (proporcje 3:1). Jeśli go brakuje, wyświetla wbudowany znak i tytuł. Demo korzysta z wbudowanej wersji.

## Dokumenty rekrutacyjne

W katalogu aktorów wybierz „Załóż akta agenta”. Ustaw rok przed rozpoczęciem. Zakładki pozwalają przechodzić między dokumentami w dowolnej kolejności. „Dołącz do akt” zatwierdza dokument. Zmiana danych wymaga ponownego zatwierdzenia, a zmiana roku otwiera ponownie wszystkie trzy dokumenty.

1. Prawo jazdy dostarcza danych osobowych i portretu. Możesz wczytać JSON z Driver Card Studio lub wyeksportować sam dokument. Portret do 330 KB. Wiek liczony na koniec roku kampanii.
2. Wyciąg z akt kadrowych określa pracodawcę, wykształcenie i opcjonalnie profesję.
3. Raport terenowy zawiera kryptonim, sekcję, legendę i uwagi.
4. Karta agenta zbiera dokumenty. Po utworzeniu agenta wybrana profesja uruchamia konfigurację w Delta Green. Otwórz ponownie akta nad zdjęciem, aby zobaczyć bieżące statystyki, umiejętności i wyposażenie.

Rok wybiera styl teczki. Do 1989 są to akta papierowe, w latach 1990–2001 wyświetlacz Outlaw, od 2002 widok mobilny. Wygląd nawiązuje do epoki. Nie zapewnia szyfrowania. Wpisuj wyłącznie fikcyjne dane dostępne dla osób mających dostęp do aktora. Portret dokumentu przechowywany jest osobno od awatara.

[Demo HTML](https://github.com/V-Cancrosa/DeltaGreen_HighestClearance/raw/main/demo.html) uruchamia się lokalnie i symuluje aktora z przykładowymi cechami oraz sprzętem. Wymaga testu w Foundry przed sesją.
