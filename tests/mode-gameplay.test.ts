import {describe,expect,it} from 'vitest';
import {evaluateModeAttempt,getModeScenario} from '../src/game/mode-gameplay';
describe('mode-specific gameplay scenarios',()=>{
 it('uses different setups for penalties, free kicks and corners',()=>{
  const penalty=getModeScenario('penalty'),freeKick=getModeScenario('freekick'),corner=getModeScenario('corner');
  expect(penalty.wall.enabled).toBe(false);
  expect(freeKick.wall).toMatchObject({enabled:true,count:4,height:1.95});
  expect(corner.ballStart.x).toBeGreaterThan(0);
  expect(corner.targetZone).not.toBeNull();
 });
 it('does not award a free-kick goal through a blocking wall',()=>{
  const result=evaluateModeAttempt('freekick',{ballX:0,ballY:1.2,accuracy:90,wallBlocked:true});
  expect(result.scored).toBe(false);
  expect(result.points).toBe(0);
 });
 it('distinguishes penalty saves from goals',()=>{
  expect(evaluateModeAttempt('penalty',{ballX:2,ballY:1.4,accuracy:85,keeperSaved:false}).scored).toBe(true);
  expect(evaluateModeAttempt('penalty',{ballX:2,ballY:1.4,accuracy:85,keeperSaved:true}).scored).toBe(false);
 });
 it('scores corner delivery by landing zone and never as a direct goal',()=>{
  const scenario=getModeScenario('corner'),zone=scenario.targetZone!;
  const good=evaluateModeAttempt('corner',{ballX:0,ballY:1,landingX:zone.x,landingZ:zone.z,accuracy:90});
  const poor=evaluateModeAttempt('corner',{ballX:0,ballY:1,landingX:20,landingZ:10,accuracy:30});
  expect(good.scored).toBe(false);
  expect(good.deliveryQuality).toBeGreaterThan(poor.deliveryQuality);
 });
 it('keeps training outside ranked competitions',()=>{
  const result=evaluateModeAttempt('training',{ballX:0,ballY:1,accuracy:88});
  expect(result.points).toBe(88);
  expect(result.rankedEligible).toBe(false);
 });
});
