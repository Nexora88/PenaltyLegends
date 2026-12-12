import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {updateKeeperDive} from '../src/game/keeper';
describe('procedural goalkeeper response',()=>{it('moves and leans toward an active shot',()=>{const g=new THREE.Group();for(let i=0;i<5;i++)g.add(new THREE.Mesh(new THREE.BoxGeometry()));const ball=new THREE.Vector3(2,1.8,-10);updateKeeperDive(g,ball,true,.1);expect(g.position.x).toBeGreaterThan(0);expect(g.rotation.z).toBeLessThan(0);});it('returns toward a neutral ready pose after a shot',()=>{const g=new THREE.Group();for(let i=0;i<5;i++)g.add(new THREE.Mesh(new THREE.BoxGeometry()));g.position.set(2,.3,0);g.rotation.z=-.5;updateKeeperDive(g,new THREE.Vector3(),false,.2);expect(g.position.x).toBeLessThan(2);expect(g.rotation.z).toBeGreaterThan(-.5);});});
