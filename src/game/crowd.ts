import * as THREE from 'three';
import { getClub,type ClubId } from './clubs';
/** Original procedural supporters and stylized flame props. */
export class ClubCrowd {
 readonly group=new THREE.Group();
 private bodies:THREE.InstancedMesh;
 private heads:THREE.InstancedMesh;
 private phase:number[]=[];
 private flames:THREE.Group[]=[];
 constructor(clubId:ClubId,seed=17){
  const club=getClub(clubId),rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const count=club.supporterStyle==='dense'?620:club.supporterStyle==='wide'?500:club.supporterStyle==='tall'?560:440;
  const bodyGeo=new THREE.CapsuleGeometry(.105,.24,3,6),headGeo=new THREE.SphereGeometry(.075,7,6);
  this.bodies=new THREE.InstancedMesh(bodyGeo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),count);
  this.heads=new THREE.InstancedMesh(headGeo,new THREE.MeshStandardMaterial({color:0xe0b58f,roughness:1}),count);
  const dummy=new THREE.Object3D(),bodyColors=[club.primary,club.secondary,club.accent,club.primary,club.primary];
  for(let i=0;i<count;i++){const side=i%2===0?-1:1,row=Math.floor(i/2)%10,col=Math.floor(i/20);const x=side*(4.8+col*.52+(rng()-.5)*.18),z=-29-row*.62-(rng()-.5)*.2,y=2.4+(club.supporterStyle==='tall'?Math.sin(col*.3)*.25:0);dummy.position.set(x,y,z);dummy.rotation.set((rng()-.5)*.08,0,(rng()-.5)*.08);dummy.scale.set(1,.82+rng()*.5,1);dummy.updateMatrix();this.bodies.setMatrixAt(i,dummy.matrix);this.bodies.setColorAt(i,new THREE.Color(bodyColors[Math.floor(rng()*bodyColors.length)]));dummy.position.set(x,y+.27,z);dummy.scale.setScalar(1);dummy.updateMatrix();this.heads.setMatrixAt(i,dummy.matrix);this.phase.push(rng()*Math.PI*2);}
  this.bodies.instanceMatrix.needsUpdate=true;this.heads.instanceMatrix.needsUpdate=true;this.group.add(this.bodies,this.heads);
  const banner=new THREE.Mesh(new THREE.BoxGeometry(4.2,.75,.08),new THREE.MeshStandardMaterial({color:club.primary,roughness:1}));banner.position.set(0,3.1,-29.1);this.group.add(banner);
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(3.8,.08,.1),new THREE.MeshBasicMaterial({color:club.accent}));stripe.position.set(0,3.1,-29.02);this.group.add(stripe);
  // Four stylized supporter flares with warm flickering light.
  for(const side of [-1,1])for(const z of [-30.2,-34.4]){const torch=new THREE.Group();torch.position.set(side*7.2,2.25,z);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.065,.9,8),new THREE.MeshStandardMaterial({color:0x303a35,metalness:.65,roughness:.4}));pole.position.y=-.25;torch.add(pole);const flame=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:0xff8a24}));flame.scale.set(.7,1.7,.7);flame.position.y=.42;torch.add(flame);const core=new THREE.Mesh(new THREE.SphereGeometry(.075,8,8),new THREE.MeshBasicMaterial({color:0xffe8a0}));core.position.y=.44;torch.add(core);const light=new THREE.PointLight(0xff8a32,2.2,7,2);light.position.y=.5;torch.add(light);this.group.add(torch);this.flames.push(torch);}
 }
 cheer(time:number,intensity=1){const d=new THREE.Object3D();for(let i=0;i<this.phase.length;i++){this.bodies.getMatrixAt(i,d.matrix);d.matrix.decompose(d.position,d.quaternion,d.scale);d.position.y+=Math.sin(time*5+this.phase[i])*.055*intensity;d.updateMatrix();this.bodies.setMatrixAt(i,d.matrix);}this.bodies.instanceMatrix.needsUpdate=true;this.flames.forEach((flame,i)=>{const pulse=1+Math.sin(time*13+i*2.1)*.12;flame.scale.set(pulse,1,pulse);const light=flame.children.find(c=>c instanceof THREE.PointLight) as THREE.PointLight|undefined;if(light)light.intensity=1.8+Math.sin(time*17+i)*.55;});}
 dispose(){this.bodies.geometry.dispose();(this.bodies.material as THREE.Material).dispose();this.heads.geometry.dispose();(this.heads.material as THREE.Material).dispose();this.group.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(x=>x.dispose());else m.dispose();}});this.group.clear();}
}