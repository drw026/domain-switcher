# Domain Switcher

Opent de huidige pagina op een ander domein in een nieuw tabblad.
`https://www.dtc-lease.nl/voorraad/2671850` → `http://localhost:3000/voorraad/2671850`

## Installeren in Vivaldi (of Chrome)

1. Pak de zip uit naar een vaste map (niet verwijderen, de extensie laadt vanuit die map).
2. Ga naar `vivaldi://extensions` (of `chrome://extensions`).
3. Zet **Ontwikkelaarsmodus** aan (rechtsboven).
4. Klik **Uitgepakte extensie laden** en kies de map `domain-switcher`.
5. Klik op het extensie-icoon in de werkbalk en kies **Dev** of **Staging**.

## Instellingen

Klik in de popup op **Instellingen** (of rechtermuisklik op het icoon → Opties).
Daar kun je groepen en knoppen (label + domein) toevoegen, wijzigen of verwijderen.
Instellingen worden via `chrome.storage.sync` bewaard.

Domeinen mogen met of zonder `https://` worden ingevuld; `localhost` krijgt automatisch `http://`.
Pad, querystring en `#hash` van de huidige pagina blijven behouden.

## Groepen

Knoppen staan in groepen, bijvoorbeeld één groep per project (Local, Staging, Production).
De popup toont alleen de knoppen van de groep waarin het domein van de huidige pagina voorkomt
(exacte match op protocol, host en poort). Komt het domein in meerdere groepen voor, dan worden
alle die groepen getoond, elk met een kopje. Komt het domein in geen enkele groep voor, dan toont
de popup **Geen URL beschikbaar**.

### URL's zonder knop

Per groep kun je ook URL's toevoegen die géén knop opleveren, maar alleen bepalen wanneer de groep
getoond wordt. Elke URL heeft een type:

| Type | Vergelijkt met | Voorbeeld |
| --- | --- | --- |
| Exact domein | protocol + host + poort | `https://testing.dtc-lease.nl` |
| Begint met | volledige URL (zonder `https://` als je die weglaat) | `https://dtc-dealer-portaal` matcht `https://dtc-dealer-portaal-git-fix-…-bikkelhart.vercel.app` |
| Eindigt op | hostnaam | `-bikkelhart.vercel.app` |
| Bevat | volledige URL | `dealer-portaal` |

Vergelijkingen zijn niet hoofdlettergevoelig. Een groep wordt getoond als het huidige domein bij een
van de knoppen hoort **of** als een van de URL's zonder knop overeenkomt.

Een eerder opgeslagen platte lijst met knoppen wordt automatisch als groep "Standaard" overgenomen.
