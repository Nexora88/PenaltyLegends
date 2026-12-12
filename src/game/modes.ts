export type SetPieceMode='training'|'penalty'|'freekick'|'corner';
export type ModeRules={label:string;ballStart:{x:number;y:number;z:number};goalWidth:number;goalHeight:number;wallCount:number;attempts:number;objective:'score'|'place'|'deliver'};
export const MODE_RULES:Record<SetPieceMode,ModeRules>={
 training:{label:'Free practice',ballStart:{x:0,y:.36,z:8},goalWidth:7.2,goalHeight:2.4,wallCount:0,attempts:0,objective:'place'},
 penalty:{label:'Penalty shootout',ballStart:{x:0,y:.36,z:8},goalWidth:7.2,goalHeight:2.4,wallCount:0,attempts:5,objective:'score'},
 freekick:{label:'Free kick',ballStart:{x:0,y:.36,z:15},goalWidth:7.2,goalHeight:2.4,wallCount:4,attempts:5,objective:'score'},
 corner:{label:'Corner delivery',ballStart:{x:17,y:.36,z:-13},goalWidth:7.2,goalHeight:2.4,wallCount:0,attempts:5,objective:'deliver'}
};
export type ShotOutcome={goal:boolean;onTarget:boolean;crossQuality:number;points:number};
export function evaluateModeShot(mode:SetPieceMode,ballX:number,ballY:number,accuracy:number):ShotOutcome{
 const r=MODE_RULES[mode],onTarget=Math.abs(ballX)<=r.goalWidth/2&&ballY>=.12&&ballY<=r.goalHeight;
 const crossQuality=mode==='corner'?Math.max(0,Math.min(100,Math.round(100- Math.abs(ballX)*12-Math.abs(ballY-1.2)*18))):0;
 const goal=mode!=='corner'&&onTarget;
 return {goal,onTarget,crossQuality,points:mode==='corner'?crossQuality:goal?Math.max(1,Math.round(accuracy)):0};
}
