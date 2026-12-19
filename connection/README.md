# Verbindingslaag

`connectKnowledge(dataset, externalRepresentation)` voert ACTIE → VERBINDING uit voor de minimale v1.0-proef.

1. Normaliseert gebruikersinvoer (Unicode, hoofdletters en leestekens) en filtert algemene Nederlandse functiewoorden.
2. Vergelijkt alle overgebleven termen letterlijk met het label van bestaande kennisobjecten. Er is geen synoniemenmodel, fuzzy match of semantische interpretatie.
3. Volgt uitsluitend expliciete bestaande relaties die een geselecteerd object als eindpunt hebben.
4. Haalt claims op van geselecteerde en via die relaties verbonden kennisobjecten, plus claims die een relatie expliciet ondersteunen.
5. Haalt alleen bronrepresentaties op waarnaar die claims verwijzen of die als bestaand relatie-eindpunt zijn vastgelegd.

De functie retourneert verwijzingen naar records uit de invoerdataset en muteert die dataset niet. Ontbrekende gegevens blijven ontbrekend. De presentatielaag formatteert de selectie, maar verzint geen inhoud.

## Relatie met historische Toprope-prototypes

De historische v0.4/v0.5-proeven scheidden ACTIE, directe objectherkenning en REACTIE; gebruikten stopwoorden en normalisatie; laadden kennis apart; en volgden alleen relaties uit de relatieset. De huidige connector hergebruikt die werkingsvolgorde en literal matching. Historische Toprope-synoniemen zijn bewust niet naar de nieuwe dataset overgezet.

De oude `TOP-0001` is een v0.1-object zonder eigenschappen of gekoppelde objecten en de actieve `knowledge/relations/relations.json` is leeg. Die bestanden zijn referentie, geen v1.0-invoer. De eerdere v0.4/v0.5 relation IDs `R-001` enzovoort zijn historische voorbeeldrelaties met generieke labels en vormen geen huidige kennisdata.
