import type {SetPieceMode} from './modes';

export type ModeScenario={
 mode:SetPieceMode;ballStart:{x:number;y:number;z:number};goalWidth:number;goalHeight:number;
 attemptLimit:number;wall:{enabled:boolean;count:number;centerZ:number;height:number;width:number};
 targetZone:{x:number;z:number;radius:number}|null;rankedEligible:boolean;
};
const SCENARIOS:Record<SetPieceMode,ModeScenario>={
 training:{mode:'training',ballStart:{x:0,y:.36,z:8},goalWidth:7.2,goalHeight:2.4,attemptLimit:0,wall:{enabled:false,count:0,centerZ:0,height:0,width:0},targetZone:{x:0,z:-25,radius:2.2},rankedEligible:false},
 penalty:{mode:'penalty',ballStart:{x:0,y:.36,z:8},goalWidth:7.2,goalHeight:2.4,attemptLimit:5,wall:{enabled:false,count:0,centerZ:0,height:0,width:0},targetZone:null,rankedEligible:true},
 freekick:{mode:'freekick',ballStart:{x:0,y:.36,z:13},goalWidth:7.2,goalHeight:2.4,attemptLimit:5,wall:{enabled:true,count:4,centerZ:-5.5,height:1.95,width:5.4},targetZone:null,rankedEligible:true},
 corner:{mode:'corner',ballStart:{x:17,y:.36,z:-13},goalWidth:7.2,goalHeight:2.4,attemptLimit:5,wall:{enabled:false,count:0,centerZ:0,height:0,width:0},targetZone:{x:0,z:-20,radius:5.5},rankedEligible:true}
};
export function getModeScenario(mode:SetPieceMode):ModeScenario{return structuredClone(SCENARIOS[mode]);}

export type AttemptEvidence={
 ballX:number;ballY:number;landingX?:number;landingZ?:number;accuracy:number;
 wallBlocked?:boolean;keeperSaved?:boolean;targetReached?:boolean;
};
export type ModeAttemptResult={mode:SetPieceMode;scored:boolean;onTarget:boolean;deliveryQuality:number;points:number;rankedEligible:boolean};
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
export function evaluateModeAttempt(mode:SetPieceMode,e:AttemptEvidence):ModeAttemptResult{
 const scenario=SCENARIOS[mode];
 const onTarget=Math.abs(e.ballX)<=scenario.goalWidth/2&&e.ballY>=.12&&e.ballY<=scenario.goalHeight;
 if(mode==='training')return {mode,scored:false,onTarget,deliveryQuality:0,points:Math.round(clamp(e.accuracy,0,100)),rankedEligible:false};
 if(mode==='corner'){
  const zone=scenario.targetZone!;
  const x=e.landingX??e.ballX,z=e.landingZ??0;
  const distance=Math.hypot(x-zone.x,z-zone.z);
  const deliveryQuality=Math.round(clamp(100-distance*12+clamp(e.accuracy,0,100)*.18,0,100));
  return {mode,scored:false,onTarget:distance<=zone.radius,deliveryQuality,points:deliveryQuality,rankedEligible:scenario.rankedEligible};
 }
 const blocked=mode==='freekick'&&e.wallBlocked===true;
 const scored=onTarget&&!blocked&&!e.keeperSaved;
 const placement=clamp(e.accuracy,0,100);
 const points=scored?Math.round(600+placement*4+(mode==='freekick'?80:0)):onTarget&&!blocked?Math.round(120+placement):0;
 return {mode,scored,onTarget,deliveryQuality:0,points,rankedEligible:scenario.rankedEligible};
}
