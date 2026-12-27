# Highest Clearance 0.5.1

Nieoficjalny moduł po polsku dla Foundry VTT 14 i systemu deltagreen 2.x. Prototyp przygotowany na podstawie kodu systemu af4e26d. Wymaga testu w działającym świecie.

## Instalacja w Foundry VTT 14

Wybierz Add-on Modules → Install Module. W polu Manifest URL wklej poniższy adres i kliknij Install. Następnie włącz moduł w świecie Delta Green. Logowanie do GitHuba nie jest wymagane.

`https://github.com/V-Cancrosa/DeltaGreen_HighestClearance/raw/main/module.json`

## Instalacja ręczna

Rozpakuj ZIP do katalogu danych Foundry tak, aby powstał plik
`Data/modules/dg-highest-clearance/module.json`. Uruchom Foundry ponownie i włącz Highest Clearance w zarządzaniu modułami świata. Moduł zmienia wygląd standardowej karty DGAgentSheet automatycznie. Wyłączenie przywraca wygląd systemu.

## Rekrutacja

Wybierz „Kreator postaci” w powitaniu lub w katalogu aktorów. Przy tworzeniu pustego agenta przez Foundry kreator otwiera się automatycznie u twórcy. Zamknięcie pozostawia pustego aktora. Wróć przyciskiem nad zdjęciem na jego karcie. Szkic jest lokalny, osobny dla użytkownika, świata i aktora.

Wybierz rok i zawód. Delta Green otwiera kolejne fikcyjne strony w oknie gry. Każdy przycisk „Pobierz wpis” dołącza informacje do teczki i otwiera następne źródło. „Wstecz” pozwala poprawić dane. Zmiana zawodu czyści pola specyficzne dla poprzedniego profilu.

| Zawód | Pierwsze źródło | Źródło prywatne |
| --- | --- | --- |
| Antropolog | Katedra antropologii | Wydawnictwo |
| Historyk | Instytut historii | Antykwariat |
| Agent federalny | Agencja i wydział | Biuro podróży |
| Lekarz | Katalog szpitala | Dostawca sprzętu |
| Naukowiec | Instytut badawczy | Laboratorium |
| Siły specjalne | Jednostka i funkcja | Dostawca wyposażenia |

Wspólnym źródłem jest stanowy rejestr kierowców. Wiek liczony jest na koniec roku kampanii. Rok zmienia oprawę, nie filtruje historycznej dostępności instytucji. Strony to lokalna symulacja, bez połączeń z rejestrami. Wprowadzaj fikcyjne dane. Informacje i zdjęcie są dostępne posiadaczom dostępu do danych aktora.

Po zatwierdzeniu akt moduł uruchamia konfigurację profesji z kompendium Delta Green, jeśli ma do niej dostęp. System oferuje dwie odmiany wspólnej profesji antropologa i historyka. Antropolog korzysta z wariantu Anthropology, historyk z Archeology. Jeśli kreator systemowy zostanie anulowany, aktor pozostanie zapisany. Profesję można przeciągnąć na jego kartę. W istniejących aktach zachowano edycję dokumentów i import JSON prawa jazdy.

[Demo HTML](https://github.com/V-Cancrosa/DeltaGreen_HighestClearance/raw/main/demo.html) zawiera symulację API z przykładowymi cechami i sprzętem. Sprawdź przed sesją w Foundry powiązanie profesji, zapis i rzuty. W ustawieniach przycisk Highest Clearance przywraca ekran powitalny.

## Kontrola wersji 0.5.1

Test lokalny z katalogu repozytorium wymaga Playwright dla Pythona i Chromium w /usr/bin/chromium. Uruchom `python tests/smoke.py`. Test obejmuje sześć zawodów, utworzenie pustego aktora w symulacji i wznowienie uszkodzonego szkicu.

Opcjonalne grafiki powitania można wskazać w module.json w polach `flags.art.logo` i `flags.art.banner` jako ścieżki względem modułu. Domyślnie działa wbudowany znak.
