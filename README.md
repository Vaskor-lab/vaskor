# VASKOR technische proef

Kaartloze technische proef voor de gescheiden kennislaag, verbindingslaag en presentatielaag. De proef gebruikt uitsluitend synthetische data uit `examples/synthetic-v1.0.json`; er is geen echte kennisinhoud toegevoegd.

## Uitgangspunt

`knowledge/model-v1.0.md` en `knowledge/validator.mjs` blijven de bestaande modelbasis. De validatie-eenheid is de v1.0-dataset met typebeschrijvingen, kennisobjecten, bronrepresentaties, beweringen en relaties. De validator controleert structuur en verwijzingen, niet de waarheid of actualiteit van beweringen. De legacy objectbestanden en relations JSON blijven als historische referentie aanwezig en worden niet door de demo geladen.

De lagen hebben in deze proef een minimaal contract:

- **Kennislaag:** levert een v1.0-dataset; validatie gebeurt met de bestaande validator.
- **Verbindingslaag:** ontvangt een tijdelijke tekstinvoer en dataset. De technische proef zoekt alleen op exacte tokens in objectlabels en geeft bestaande directe relaties met hun ondersteuning terug. Er wordt geen kennis of relatie afgeleid.
- **Presentatielaag:** toont geselecteerde objecten, beweringen, bronverwijzingen en bestaande relaties; zij wijzigt de dataset niet.

Tekstinvoer is hier een tijdelijke externe representatie, geen opgeslagen intentieobject. Dit is een beperkte technische proef, geen semantische zoekfunctie of definitieve contractversie.

## Lokaal draaien

Vereist Node.js met ingebouwde modules; er zijn geen pakketafhankelijkheden.

```powershell
node scripts/serve.mjs
```

Open vervolgens `http://127.0.0.1:8000`. Zoek bijvoorbeeld op `watervoorziening` of `klimlocatie`.

## Validatie en tests

```powershell
node knowledge/validator.mjs examples/synthetic-v1.0.json
node --test
```

De validator geeft bij de synthetische fixture verwachte kwaliteitswaarschuwingen over tegenstrijdige testclaims en een claim zonder bron.

## Traceability en publicatie

Zie [`docs/traceability.md`](docs/traceability.md) voor de relatie met bestaande VASKOR-documenten en de voorlopige keuzes in deze proef. `CNAME` is behouden. Domeinpublicatie, privacy en toegangsbeveiliging zijn niet aangepast en moeten worden bepaald voordat publicatie wordt ingericht.

## Statische productieomgeving

De presentatie gebruikt alleen lokale ES-modules en JSON, zonder buildstap, framework of externe runtimebibliotheek. Op GitHub Pages worden de bestaande bestanden via de host geleverd; de app heeft geen lokale ontwikkelserver nodig zodra hij gepubliceerd is. `file://` openen is niet ondersteund, omdat de browser modules en de dataset via HTTP(S) laadt. Paden zijn relatief aan de module zodat ze ook onder een repository-subpad werken. `CNAME` blijft `vaskor.org`.

De huidige inhoud is nadrukkelijk alleen synthetische demonstratiedata. Dit is dus een statisch publiceerbare demonstratie, nog geen inhoudelijk gevulde VASKOR-kennisdienst. Controleer vóór livegang in GitHub of Pages uit de bedoelde branch en map publiceert en of domein, HTTPS, toegang en privacy-instellingen kloppen; die repository-instellingen zijn hier niet gewijzigd of geverifieerd.
