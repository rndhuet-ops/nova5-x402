// Input: one JSON array on stdin, restricted to an explicitly chosen time window.
// Use anonymized buyer IDs and unique settlement event IDs. No network access.
import { readFileSync } from "node:fs";
const days=Number(process.argv[2]);
if (!Number.isSafeInteger(days) || days<1) throw Error("Provide the window length in whole days");
const rows=JSON.parse(readFileSync(0,"utf8"));
if (!Array.isArray(rows)) throw Error("Expected an array");
const seen=new Map(), buyers=new Map();
let total=0n, duplicates=0;
for (const row of rows) {
  if (row.status!=="settled" || row.network!=="eip155:8453" || row.asset!=="USDC" || row.external!==true) continue;
  const {event,buyer,microUSDC}=row;
  if (![event,buyer].every(v=>typeof v==="string" && v.trim()) ||
      !Number.isSafeInteger(microUSDC) || microUSDC<=0) throw Error("Invalid settlement");
  const signature=JSON.stringify([buyer,microUSDC]);
  if(seen.has(event)) {
    if(seen.get(event)!==signature) throw Error("Contradictory duplicate settlement");
    duplicates++;
    continue;
  }
  seen.set(event,signature);
  buyers.set(buyer,(buyers.get(buyer)||0)+1);
  total+=BigInt(microUSDC);
}
const fmt=n=>String(n/1000000n)+"."+String(n%1000000n).padStart(6,"0");
console.log(JSON.stringify({days,settlements:seen.size,duplicates,buyerIds:buyers.size,
  repeatBuyerIds:[...buyers.values()].filter(n=>n>1).length,
  grossUSDC:fmt(total),grossPerDayUSDC:fmt(total/BigInt(days))},null,2));
