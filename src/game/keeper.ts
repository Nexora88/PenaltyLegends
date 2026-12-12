import * as THREE from 'three';
/** Lightweight procedural keeper dive pose. Replace with authored glTF animation clips for production. */
export function updateKeeperDive(keeper:THREE.Group,ball:THREE.Vector3,active:boolean,dt:number){
 const targetX=active?THREE.MathUtils.clamp(ball.x*.52,-2.7,2.7):0;
 keeper.position.x=THREE.MathUtils.damp(keeper.position.x,targetX,active?7:3.5,dt);
 const direction=Math.sign(targetX-keeper.position.x||targetX);
 const intensity=active?THREE.MathUtils.clamp(Math.abs(ball.x)*.32+Math.max(0,ball.y-1)*.18,0,.82):0;
 const targetTilt=-direction*intensity;
 keeper.rotation.z=THREE.MathUtils.damp(keeper.rotation.z,targetTilt,active?8:4,dt);
 keeper.position.y=THREE.MathUtils.damp(keeper.position.y,active?-intensity*.18:0,active?8:4,dt);
 const left=keeper.children[2],right=keeper.children[3];
 if(left instanceof THREE.Mesh)left.rotation.z=THREE.MathUtils.damp(left.rotation.z,-.5-intensity*.9,8,dt);
 if(right instanceof THREE.Mesh)right.rotation.z=THREE.MathUtils.damp(right.rotation.z,.5+intensity*.9,8,dt);
}
