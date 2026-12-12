import * as THREE from 'three';
import { getClub,type ClubId } from './clubs';
/** Original, procedural supporters; no real club marks, licensed kits or imported crowd assets. */
export class ClubCrowd {
 readonly group=new THREE.Group();
 private bodies:THREE.InstancedMesh;
 private heads:THREE.InstancedMesh;
 private phase:number[]=[];
 constructor(clubId:ClubId,seed=17){
  const club=getClub(clubId),rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const count=club.supporterStyle==='dense'?620:club.supporterStyle==='wide'?500:club.supporterStyle==='tall'?560:440;
  const bodyGeo=new THREE.CapsuleGeometry(.105,.24,3,6),headGeo=new THREE.SphereGeometry(.075,7,6);
  this.bodies=new THREE.InstancedMesh(bodyGeo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),count);
  this.heads=new THREE.InstancedMesh(headGeo,new THREE.MeshStandardMaterial({color:0xe0b58f,roughness:1}),count);
  const dummy=new THREE.Object3D(),bodyColors=[club.primary,club.secondary,club.accent,club.primary,club.primary];
  for(let i=0;i<count;i++){
   const side=i%2===0?-1:1,row=Math.floor(i/2)%10,col=Math.floor(i/20);
   const x=side*(4.8+col*.52+(rng()-.5)*.18),z=-29-row*.62-(rng()-.5)*.2;
   const y=2.4+(club.supporterStyle==='tall'?Math.sin(col*.3)*.25:0);
   dummy.position.set(x,y,z);dummy.rotation.set((rng()-.5)*.08,0,(rng()-.5)*.08);dummy.scale.set(1,.82+rng()*.5,1);dummy.updateMatrix();
   this.bodies.setMatrixAt(i,dummy.matrix);this.bodies.setColorAt(i,new THREE.Color(bodyColors[Math.floor(rng()*bodyColors.length)]));
   dummy.position.set(x,y+.27,z);dummy.scale.setScalar(1);dummy.updateMatrix();this.heads.setMatrixAt(i,dummy.matrix);this.phase.push(rng()*Math.PI*2);
  }
  this.bodies.instanceMatrix.needsUpdate=true;this.heads.instanceMatrix.needsUpdate=true;
  this.group.add(this.bodies,this.heads);
  const banner=new THREE.Mesh(new THREE.BoxGeometry(4.2,.75,.08),new THREE.MeshStandardMaterial({color:club.primary,roughness:1}));
  banner.position.set(0,3.1,-29.1);this.group.add(banner);
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(3.8,.08,.1),new THREE.MeshBasicMaterial({color:club.accent}));stripe.position.set(0,3.1,-29.02);this.group.add(stripe);
 }
 cheer(time:number,intensity=1){const d=new THREE.Object3D();for(let i=0;i<this.phase.length;i++){this.bodies.getMatrixAt(i,d.matrix);d.matrix.decompose(d.position,d.quaternion,d.scale);d.position.y+=Math.sin(time*5+this.phase[i])*.055*intensity;d.updateMatrix();this.bodies.setMatrixAt(i,d.matrix);}this.bodies.instanceMatrix.needsUpdate=true;}
 dispose(){this.bodies.geometry.dispose();(this.bodies.material as THREE.Material).dispose();this.heads.geometry.dispose();(this.heads.material as THREE.Material).dispose();this.group.clear();}
}
