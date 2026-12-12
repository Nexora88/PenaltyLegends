import {describe,expect,it} from 'vitest';
import {acceptTransfer,attributeUpgradeCost,buildSeasonLeaderboard,issueEventReward,isNationallyEligible,qualifiesForCallUp,upgradeAttribute,type CareerProfile,type TransferOffer} from '../src/game/career';
const career:CareerProfile={
 playerId:'player-1',clubId:'bosphorus-athletic',season:2,reputation:65,overall:72,experience:1200,
 wallet:{credits:5000,legacyPoints:0},
 attributes:{power:55,placement:60,curve:50,technique:52,composure:58,weakFoot:42,stamina:62},
 contract:{id:'contract-old',clubId:'bosphorus-athletic',startSeason:1,endSeason:3,weeklyWage:250,signingBonus:0,releaseClause:10000,status:'active'},
 completedTraining:[]
};
const offer:TransferOffer={id:'offer-1',fromClubId:'bosphorus-athletic',toClubId:'capital-union',transferFee:12000,weeklyWage:450,signingBonus:800,releaseClause:25000,contractSeasons:3,minimumReputation:50,minimumOverall:68,expiresAt:2000};
describe('career economy',()=>{
 it('prices upgrades progressively and never allows spending below zero',()=>{
  expect(attributeUpgradeCost(60)).toBeGreaterThan(attributeUpgradeCost(45));
  const result=upgradeAttribute(career,'placement');
  expect(result.ok).toBe(true);
  if(result.ok){expect(result.career.attributes.placement).toBe(61);expect(result.career.wallet.credits).toBe(career.wallet.credits-result.cost);}
  expect(upgradeAttribute({...career,wallet:{credits:0,legacyPoints:0}},'power')).toEqual({ok:false,reason:'insufficient-funds'});
  expect(upgradeAttribute({...career,attributes:{...career.attributes,power:95}},'power')).toEqual({ok:false,reason:'max-level'});
 });
});
describe('transfer market and contracts',()=>{
 it('accepts a valid offer and atomically changes club and contract',()=>{
  const result=acceptTransfer(career,offer,1000);
  expect(result.ok).toBe(true);
  if(result.ok){expect(result.career.clubId).toBe('capital-union');expect(result.contract.endSeason).toBe(5);expect(result.career.wallet.credits).toBe(5800);expect(result.historyEntry.fee).toBe(12000);}
 });
 it('rejects expired, unrelated and over-requirement offers',()=>{
  expect(acceptTransfer(career,offer,2000)).toEqual({ok:false,reason:'expired'});
  expect(acceptTransfer(career,{...offer,fromClubId:'other'},1000)).toEqual({ok:false,reason:'wrong-club'});
  expect(acceptTransfer({...career,overall:40},offer,1000)).toEqual({ok:false,reason:'requirements-not-met'});
 });
});
describe('national team eligibility and call-ups',()=>{
 const eligibility={countryCode:'TR',declared:true,seniorCaps:0,lockedToAnotherNation:false};
 it('requires a declared eligible nation and no senior cap lock',()=>{
  expect(isNationallyEligible(eligibility)).toBe(true);
  expect(isNationallyEligible({...eligibility,declared:false})).toBe(false);
  expect(isNationallyEligible({...eligibility,seniorCaps:1})).toBe(false);
 });
 it('selects only players who meet the published call-up criteria',()=>{
  const criteria={countryCode:'TR',minimumOverall:70,minimumReputation:60,minimumSeason:2};
  expect(qualifiesForCallUp(career,eligibility,criteria)).toBe(true);
  expect(qualifiesForCallUp(career,{...eligibility,countryCode:'DE'},criteria)).toBe(false);
 });
});
describe('verified seasons and event rewards',()=>{
 it('builds rankings only from verified results in the requested season',()=>{
  const rows=buildSeasonLeaderboard([
   {playerId:'p2',season:4,points:80,validated:true,verifiedAt:'2026-12-01T00:00:00Z'},
   {playerId:'p1',season:4,points:50,validated:true,verifiedAt:'2026-12-01T00:00:00Z'},
   {playerId:'fake',season:4,points:999,validated:false,verifiedAt:null},
   {playerId:'old',season:3,points:200,validated:true,verifiedAt:'2026-11-01T00:00:00Z'}
  ],4);
  expect(rows).toEqual([{playerId:'p2',points:80,rank:1},{playerId:'p1',points:50,rank:2}]);
 });
 it('issues a reward once, only for a verified qualifying event result',()=>{
  const event={id:'winter-final',startsAt:100,endsAt:500,minimumScore:80,rewardCredits:250,rewardLegacyPoints:5};
  const result={eventId:'winter-final',playerId:'p1',score:90,verified:true,attemptId:'attempt-1'};
  expect(issueEventReward(event,result,200,[])).toEqual({eventId:'winter-final',playerId:'p1',attemptId:'attempt-1',credits:250,legacyPoints:5});
  expect(issueEventReward(event,{...result,verified:false},200,[])).toBeNull();
  expect(issueEventReward(event,result,200,[{eventId:'winter-final',playerId:'p1',attemptId:'old',credits:250,legacyPoints:5}])).toBeNull();
  expect(issueEventReward(event,result,500,[])).toBeNull();
 });
});
