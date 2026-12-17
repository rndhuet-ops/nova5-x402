# NOVA5 · API Base et USDC

Ce dépôt contient le proxy public Cloudflare Workers. Le moteur de données est un service distinct. Le serveur décrit ses trois opérations dans [/openapi.json](./src/index.ts).

| Requête GET | Paramètres | Tarif configuré en USDC |
| --- | --- | ---: |
| /wallet | address | 0,001 |
| /wallet-decision | address | 0,01 |
| /x402-preflight | address, amount | 0,01 |

La configuration cible Base. Le proxy peut accorder une heure de session par cookie après paiement. Pour mesurer la demande, compter les règlements confirmés, sans assimiler une requête, un contrôle Sentinel, une réponse 402 ou un accès avec cookie à une vente.

## Essai gratuit

La page d'accueil propose une simulation locale en millionièmes d'USDC. Le bouton lit uniquement le catalogue public. Il ne valide pas les soldes réels, la disponibilité du moteur ou le paiement.

Tests hors ligne avec Node.js 22 ou supérieur, sans installation de dépendances.

```sh
node --test scripts/preview.test.mjs
```

## Mesurer les ventes

Préparer hors du dépôt un tableau JSON de règlements vérifiés reçus pour NOVA5 sur la période choisie, y compris les jours sans vente. Exemple fictif pour un événement de 0,001 USDC.

```json
[{"network":"eip155:8453","asset":"USDC","status":"settled","external":true,"event":"txA-log1","buyer":"client-A","microUSDC":1000}]
```

Utiliser un identifiant unique par règlement et un pseudonyme stable par payeur. Exclure les tests et transferts internes. Aucun secret, adresse réelle ou export de production dans Git. Pour sept jours complets, exécuter localement

```sh
node scripts/demand.mjs 7 < /chemin/prive/reglements.json
```

Le script déduplique les événements. Il compte les identifiants présents au moins deux fois et calcule les recettes brutes et la moyenne journalière tronquée à six décimales. Un payeur peut représenter plusieurs utilisateurs. Le script ne consulte pas la blockchain, ne vérifie pas le classement fourni et ne déduit ni frais ni change.

À 0,001 USDC par règlement, 5 USDC bruts par jour demandent 5 000 règlements. Au tarif de 0,01 USDC, il en faut 500. Ce sont des seuils arithmétiques. Aucune vente réelle ne se déduit de ces calculs.

## Exploitation

Voir [la configuration](wrangler.jsonc) et [le guide du modèle d'origine](AGENTS.md). Les exemples du guide générique peuvent différer de NOVA5. Garder JWT_SECRET dans les secrets du Worker. Ne jamais utiliser de clé privée pour la démonstration.
