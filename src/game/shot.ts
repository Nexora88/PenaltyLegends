export type ShotTechnique = 'placed' | 'driven' | 'curled' | 'chipped';
export type ShotInput = { aimX:number; aimY:number; power:number; curve:number; technique:ShotTechnique };
export type ShotStats = { power:number; accuracy:number; curve:number; technique:ShotTechnique };
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
export function normalizeShot(input:ShotInput):ShotInput {
  return {aimX:clamp(input.aimX,-1,1),aimY:clamp(input.aimY,-0.25,1),power:clamp(input.power,0.12,1),curve:clamp(input.curve,-1,1),technique:input.technique};
}

/** Calibrated for a 33 m set-piece pitch with gravity at 9.81 m/s². */
export function shotVelocity(input:ShotInput, skill=60, wind=0) {
  const s=normalizeShot(input);
  const profiles={
    placed:{speed:.94,lift:.04,curve:1.05},
    driven:{speed:1.1,lift:-.04,curve:.55},
    curled:{speed:1,lift:.12,curve:1.65},
    chipped:{speed:.88,lift:.42,curve:.8}
  }[s.technique];
  const control=.78+clamp(skill,0,100)/420;
  return {
    x:s.aimX*(2.3+s.power*1.4)*control,
    y:7.6+s.power*.7+s.aimY*1.8+profiles.lift*4.2,
    z:-(18+s.power*5.5)*profiles.speed,
    xCurve:s.curve*profiles.curve*1.8+wind*.28,
    lift:profiles.lift
  };
}
export function evaluateShot(input:ShotInput,skill=60):ShotStats {
 const s=normalizeShot(input); return {power:Math.round(s.power*100),accuracy:Math.round(clamp((skill/100)*75+(1-Math.abs(s.aimX)*.2)*25,0,100)),curve:Math.round(Math.abs(s.curve)*100),technique:s.technique};
}
