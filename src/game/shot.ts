export type ShotTechnique = 'placed' | 'driven' | 'curled' | 'chipped';
export type ShotInput = { aimX:number; aimY:number; power:number; curve:number; technique:ShotTechnique };
export type ShotStats = { power:number; accuracy:number; curve:number; technique:ShotTechnique };
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
export function normalizeShot(input:ShotInput):ShotInput {
  return {aimX:clamp(input.aimX,-1,1),aimY:clamp(input.aimY,-0.25,1),power:clamp(input.power,0.12,1),curve:clamp(input.curve,-1,1),technique:input.technique};
}
export function shotVelocity(input:ShotInput, skill=60, wind=0) {
  const s=normalizeShot(input); const technique={placed:{speed:.82,lift:.1,curve:1.05},driven:{speed:1.18,lift:-.02,curve:.55},curled:{speed:.94,lift:.12,curve:1.65},chipped:{speed:.72,lift:.52,curve:.8}}[s.technique];
  const control=.72+clamp(skill,0,100)/360;
  return {x:s.aimX*(3.1+s.power*2.1)*control,y:(2.1+s.power*7.2)*technique.speed,z:-(13+s.power*9)*technique.speed,xCurve:s.curve*technique.curve*1.8+wind*.28,lift:technique.lift};
}
export function evaluateShot(input:ShotInput,skill=60):ShotStats {
 const s=normalizeShot(input); return {power:Math.round(s.power*100),accuracy:Math.round(clamp((skill/100)*75+(1-Math.abs(s.aimX)*.2)*25,0,100)),curve:Math.round(Math.abs(s.curve)*100),technique:s.technique};
}
