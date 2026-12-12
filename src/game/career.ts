export type Skill='placement'|'power'|'curve'|'composure'|'delivery'|'stamina';
export type Drill={id:string;name:string;description:string;skill:Skill;target:number;xp:number};
export const DRILLS:Drill[]=[
{id:'corner-zones',name:'Corner zones',description:'Land deliveries in marked target zones.',skill:'delivery',target:3,xp:35},
{id:'curl-control',name:'Curve control',description:'Repeat a controlled bending shot.',skill:'curve',target:5,xp:30},
{id:'top-corner',name:'Top-corner placement',description:'Hit the upper target area.',skill:'placement',target:3,xp:40},
{id:'power-ladder',name:'Power ladder',description:'Reach three power bands with control.',skill:'power',target:3,xp:30},
{id:'pressure-finisher',name:'Pressure finisher',description:'Complete a short accuracy sequence.',skill:'composure',target:4,xp:45},
{id:'repeatability',name:'Repeatability',description:'Complete a consistent set of attempts.',skill:'stamina',target:6,xp:35}
];
export type SkillNode={id:Skill;requires:number;bonus:number};
export const SKILL_TREE:SkillNode[]=[
{id:'placement',requires:0,bonus:2},{id:'power',requires:100,bonus:2},{id:'curve',requires:150,bonus:2},
{id:'composure',requires:250,bonus:2},{id:'delivery',requires:350,bonus:2},{id:'stamina',requires:450,bonus:2}
];
export function unlockedSkills(xp:number):Skill[]{return SKILL_TREE.filter(n=>xp>=n.requires).map(n=>n.id);}
export function trainingReward(drillId:string,completedReps:number):number{const drill=DRILLS.find(d=>d.id===drillId);return drill&&completedReps>=drill.target?drill.xp:0;}

/**
 * Career-world domain rules. These functions are deterministic and easy to test.
 * They are NOT an authority boundary: online mutations, balances, transfers,
 * eligibility, rewards and rankings must be re-run by trusted server code.
 */
export type PlayerAttribute='power'|'placement'|'curve'|'technique'|'composure'|'weakFoot'|'stamina';
export type PlayerAttributes=Record<PlayerAttribute,number>;
export type CareerWallet={credits:number;legacyPoints:number};
export type PlayerContract={
  id:string;clubId:string;startSeason:number;endSeason:number;weeklyWage:number;
  signingBonus:number;releaseClause:number;status:'active'|'expired'|'terminated';
};
export type CareerProfile={
  playerId:string;clubId:string;season:number;reputation:number;overall:number;
  experience:number;wallet:CareerWallet;attributes:PlayerAttributes;contract:PlayerContract;
  completedTraining:string[];
};
export const ATTRIBUTE_CAP=95;
export const INITIAL_ATTRIBUTES:PlayerAttributes={power:45,placement:45,curve:40,technique:42,composure:40,weakFoot:35,stamina:50};
export function attributeUpgradeCost(current:number):number{
  if(!Number.isFinite(current)||current<1||current>=ATTRIBUTE_CAP)return Number.POSITIVE_INFINITY;
  return Math.round(80+Math.pow(current-35,1.55)*18);
}
export type UpgradeResult={ok:true;career:CareerProfile;cost:number}|{ok:false;reason:'max-level'|'invalid-attribute'|'insufficient-funds'};
export function upgradeAttribute(career:CareerProfile,attribute:PlayerAttribute):UpgradeResult{
  const current=career.attributes[attribute];
  if(!Number.isFinite(current))return {ok:false,reason:'invalid-attribute'};
  const cost=attributeUpgradeCost(current);
  if(!Number.isFinite(cost))return {ok:false,reason:'max-level'};
  if(career.wallet.credits<cost)return {ok:false,reason:'insufficient-funds'};
  return {ok:true,cost,career:{...career,wallet:{...career.wallet,credits:career.wallet.credits-cost},attributes:{...career.attributes,[attribute]:current+1}}};
}
export type TransferOffer={
  id:string;fromClubId:string;toClubId:string;transferFee:number;weeklyWage:number;
  signingBonus:number;releaseClause:number;contractSeasons:number;minimumReputation:number;
  minimumOverall:number;expiresAt:number;
};
export type TransferResult={ok:true;career:CareerProfile;contract:PlayerContract;historyEntry:{offerId:string;fromClubId:string;toClubId:string;season:number;fee:number}}|
{ok:false;reason:'expired'|'wrong-club'|'same-club'|'requirements-not-met'|'invalid-offer'};
export function acceptTransfer(career:CareerProfile,offer:TransferOffer,now:number):TransferResult{
  const values=[offer.transferFee,offer.weeklyWage,offer.signingBonus,offer.releaseClause,offer.expiresAt,offer.minimumReputation,offer.minimumOverall];
  if(!values.every(Number.isFinite)||offer.contractSeasons<1||offer.contractSeasons>5||offer.transferFee<0||offer.weeklyWage<0||offer.signingBonus<0||offer.releaseClause<0)return {ok:false,reason:'invalid-offer'};
  if(offer.expiresAt<=now)return {ok:false,reason:'expired'};
  if(offer.fromClubId!==career.clubId)return {ok:false,reason:'wrong-club'};
  if(offer.toClubId===career.clubId)return {ok:false,reason:'same-club'};
  if(career.reputation<offer.minimumReputation||career.overall<offer.minimumOverall)return {ok:false,reason:'requirements-not-met'};
  const contract:PlayerContract={id:offer.id,clubId:offer.toClubId,startSeason:career.season,endSeason:career.season+offer.contractSeasons,weeklyWage:offer.weeklyWage,signingBonus:offer.signingBonus,releaseClause:offer.releaseClause,status:'active'};
  return {ok:true,contract,historyEntry:{offerId:offer.id,fromClubId:career.clubId,toClubId:offer.toClubId,season:career.season,fee:offer.transferFee},career:{...career,clubId:offer.toClubId,contract,wallet:{...career.wallet,credits:career.wallet.credits+offer.signingBonus}}};
}
export type NationalEligibility={countryCode:string;declared:boolean;seniorCaps:number;lockedToAnotherNation:boolean};
export type NationalCallUp={countryCode:string;minimumOverall:number;minimumReputation:number;minimumSeason:number};
export function isNationallyEligible(eligibility:NationalEligibility):boolean{
  return /^[A-Z]{2,3}$/.test(eligibility.countryCode)&&eligibility.declared&&eligibility.seniorCaps===0&&!eligibility.lockedToAnotherNation;
}
export function qualifiesForCallUp(career:CareerProfile,eligibility:NationalEligibility,criteria:NationalCallUp):boolean{
  return isNationallyEligible(eligibility)&&eligibility.countryCode===criteria.countryCode&&career.overall>=criteria.minimumOverall&&career.reputation>=criteria.minimumReputation&&career.season>=criteria.minimumSeason;
}
export type SeasonResult={playerId:string;season:number;points:number;validated:boolean;verifiedAt:string|null};
export function buildSeasonLeaderboard(results:SeasonResult[],season:number):Array<{playerId:string;points:number;rank:number}>{
  const totals=new Map<string,number>();
  for(const result of results){if(result.season!==season||!result.validated||!result.verifiedAt||!Number.isFinite(result.points)||result.points<0)continue;totals.set(result.playerId,(totals.get(result.playerId)??0)+result.points);}
  return [...totals.entries()].map(([playerId,points])=>({playerId,points})).sort((a,b)=>b.points-a.points||a.playerId.localeCompare(b.playerId)).map((entry,index)=>({...entry,rank:index+1}));
}
export type EventDefinition={id:string;startsAt:number;endsAt:number;minimumScore:number;rewardCredits:number;rewardLegacyPoints:number};
export type VerifiedEventResult={eventId:string;playerId:string;score:number;verified:boolean;attemptId:string};
export type EventRewardClaim={eventId:string;playerId:string;attemptId:string;credits:number;legacyPoints:number};
export function issueEventReward(event:EventDefinition,result:VerifiedEventResult,now:number,existingClaims:EventRewardClaim[]):EventRewardClaim|null{
  if(!result.verified||result.eventId!==event.id||!result.attemptId||!result.playerId||!Number.isFinite(result.score)||result.score<event.minimumScore||now<event.startsAt||now>=event.endsAt)return null;
  if(existingClaims.some(claim=>claim.eventId===event.id&&(claim.attemptId===result.attemptId||claim.playerId===result.playerId)))return null;
  if(event.rewardCredits<0||event.rewardLegacyPoints<0)return null;
  return {eventId:event.id,playerId:result.playerId,attemptId:result.attemptId,credits:event.rewardCredits,legacyPoints:event.rewardLegacyPoints};
}
