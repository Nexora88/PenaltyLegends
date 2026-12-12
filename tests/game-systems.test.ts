import {describe,expect,it} from 'vitest';
import {CLUBS,getClub} from '../src/game/clubs';
import {ClubCrowd} from '../src/game/crowd';
import {DRILLS,trainingReward,unlockedSkills} from '../src/game/career';
import {evaluateModeShot,MODE_RULES} from '../src/game/modes';
describe('club identity and supporters',()=>{
 it('gives each original club its own palette and crowd style',()=>{expect(new Set(CLUBS.map(c=>c.primary)).size).toBe(CLUBS.length);expect(new Set(CLUBS.map(c=>c.supporterStyle)).size).toBe(CLUBS.length);});
 it('builds a procedural crowd for a selected club',()=>{const crowd=new ClubCrowd('aegean-rovers');expect(crowd.group.children.length).toBeGreaterThan(1);crowd.cheer(1);crowd.dispose();expect(getClub('unknown' as never).id).toBe('bosphorus-athletic');});
});
describe('mode rules',()=>{
 it('defines distinct set-piece setup and objectives',()=>{expect(MODE_RULES.penalty.wallCount).toBe(0);expect(MODE_RULES.freekick.wallCount).toBeGreaterThan(0);expect(MODE_RULES.corner.objective).toBe('deliver');expect(MODE_RULES.corner.ballStart.x).not.toBe(0);});
 it('scores corner delivery separately from goals',()=>{const result=evaluateModeShot('corner',1,1.2,80);expect(result.goal).toBe(false);expect(result.crossQuality).toBeGreaterThan(0);});
});
describe('training progression',()=>{
 it('rewards a drill only after its target is met',()=>{const d=DRILLS[0];expect(trainingReward(d.id,d.target-1)).toBe(0);expect(trainingReward(d.id,d.target)).toBe(d.xp);});
 it('unlocks skills by earned experience',()=>{expect(unlockedSkills(0)).toEqual(['placement']);expect(unlockedSkills(200)).toContain('curve');});
});
