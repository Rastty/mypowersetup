// Owner reported final programme day 2026-12-31 (Europe/Prague).
// Stop refreshing immediately on rollout; stale cached purchase offers expire
// at the latest at midnight local time. Historical technical proofs remain
// independent of whether the merchant still pays a commission.
export const RETIRED_AFFILIATE_MERCHANTS=Object.freeze(["svetkaravanu","padabo","padabo_sk","padabo_pl","padabo_hu"]);
export const AFFILIATE_RETIREMENT_CUTOFF=Date.parse("2026-12-31T23:00:00Z");
export function isRetiredAffiliateMerchant(merchant){return RETIRED_AFFILIATE_MERCHANTS.includes(merchant);}
export function affiliateProgramEnded(merchant,now=Date.now()){
 return isRetiredAffiliateMerchant(merchant)&&Number.isFinite(now)&&now>=AFFILIATE_RETIREMENT_CUTOFF;
}
export function retiredAffiliateSource(merchant){
 if(!isRetiredAffiliateMerchant(merchant))throw Error("AFFILIATE_RETIREMENT_UNKNOWN_MERCHANT");
 return {status:"disabled",reason:"affiliate_program_ends_2026-12-31",recommendationsDisabled:true};
}
