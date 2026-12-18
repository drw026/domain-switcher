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

Een eerder opgeslagen platte lijst met knoppen wordt automatisch als groep "Standaard" overgenomen.
