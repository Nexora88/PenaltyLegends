import * as THREE from 'three';
import { createMatch, stepMatch, type MatchAction, type MatchPlayer, type MatchState } from './match-engine';

type PlayerVisual={group:THREE.Group;leftLeg:THREE.Group;rightLeg:THREE.Group;leftArm:THREE.Group;rightArm:THREE.Group};
type ActionButton='pass'|'through'|'long'|'shoot'|'tackle'|'switch';

export class TeamMatchScene {
  private renderer:THREE.WebGLRenderer;
  private world=new THREE.Scene();
  private camera=new THREE.PerspectiveCamera(52,1,.1,180);
  private clock=new THREE.Clock();
  private frame=0;
  private accumulator=0;
  private state:MatchState=createMatch(3);
  private visuals=new Map<string,PlayerVisual>();
  private ball!:THREE.Mesh;
  private host:HTMLElement;
  private overlay:HTMLDivElement;
  private keys=new Set<string>();
  private move={x:0,y:0};
  private sprint=false;
  private pending:Partial<MatchAction>={};
  private goalTimer=0;
  private actionUntil=0;
  private resizeObserver:ResizeObserver;
  private keyDown=(event:KeyboardEvent)=>this.onKeyDown(event);
  private keyUp=(event:KeyboardEvent)=>this.onKeyUp(event);
  private resize=()=>this.resize();
  private joystickPointer:number|null=null;

  constructor(host:HTMLElement){
    this.host=host;
    this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    this.renderer.shadowMap.enabled=true;
    this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace=THREE.SRGBColorSpace;
    this.renderer.toneMapping=THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure=1.15;
    this.renderer.domElement.className='team-match-canvas';
    host.appendChild(this.renderer.domElement);
    this.overlay=document.createElement('div');
    this.overlay.className='match-overlay';
    this.overlay.innerHTML=`
      <div class="match-score"><span class="match-team">NEXORA FC</span><strong id="matchScore">0 : 0</strong><span class="match-team">RIVAL FC</span><small id="matchClock">00:00</small></div>
      <div class="match-tip">WASD / SOL JOYSTICK · SHIFT SPRINT · SPACE PAS · E ARA PAS · Q UZUN PAS · F ŞUT · TAB OYUNCU · R TOP KAP</div>
      <div class="match-controls">
        <div class="match-stick" id="matchStick"><div class="match-stick-knob" id="matchStickKnob"></div></div>
        <div class="match-actions">
          <button data-act="switch" class="match-switch">DEĞİŞTİR</button>
          <button data-act="tackle" class="match-tackle">TOP KAP</button>
          <button data-act="long" class="match-long">UZUN</button>
          <button data-act="through" class="match-through">ARA PAS</button>
          <button data-act="pass" class="match-pass">PAS</button>
          <button data-act="shoot" class="match-shoot">ŞUT</button>
        </div>
      </div>
      <div class="match-player-tag" id="matchPlayerTag">10 · OYUNCU</div>
      <div class="match-goal-banner" id="matchGoalBanner"></div>`;
    host.appendChild(this.overlay);
    this.buildWorld();
    this.buildPlayers();
    this.buildBall();
    this.bindControls();
    this.resizeObserver=new ResizeObserver(this.resize);
    this.resizeObserver.observe(host);
    window.addEventListener('keydown',this.keyDown);
    window.addEventListener('keyup',this.keyUp);
    window.addEventListener('resize',this.resize);
    this.resize();
    this.animate();
  }

  private material(color:number,roughness=.8,metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness});}
  private buildWorld(){
    this.world.background=new THREE.Color('#8eb4c0');
    this.world.fog=new THREE.Fog('#8eb4c0',48,105);
    this.world.add(new THREE.HemisphereLight(0xdaf3ff,0x183323,2.05));
    const sun=new THREE.DirectionalLight(0xfff1d7,3.3);sun.position.set(-24,38,18);sun.castShadow=true;
    sun.shadow.mapSize.set(1536,1536);sun.shadow.camera.left=-38;sun.shadow.camera.right=38;sun.shadow.camera.top=45;sun.shadow.camera.bottom=-45;this.world.add(sun);
    const fill=new THREE.DirectionalLight(0x8bc4ff,.8);fill.position.set(24,18,-24);this.world.add(fill);
    const turf=new THREE.Mesh(new THREE.PlaneGeometry(42,64),this.material(0x17633a,1));turf.rotation.x=-Math.PI/2;turf.receiveShadow=true;this.world.add(turf);
    for(let i=0;i<16;i++){const stripe=new THREE.Mesh(new THREE.PlaneGeometry(42,4),this.material(i%2?0x1a6a3d:0x1d7141,1));stripe.rotation.x=-Math.PI/2;stripe.position.set(0,.012,-30+i*4);stripe.receiveShadow=true;this.world.add(stripe);}
    const lineMat=new THREE.MeshBasicMaterial({color:0xe8f4e8});
    const line=(x:number,z:number,w:number,d:number)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,.035,d),lineMat);mesh.position.set(x,.035,z);this.world.add(mesh);};
    line(0,-30,42,.12);line(0,30,42,.12);line(-21,0,.12,60);line(21,0,.12,60);line(0,0,42,.1);
    const circle=new THREE.Mesh(new THREE.RingGeometry(5.95,6.08,64),lineMat);circle.rotation.x=-Math.PI/2;circle.position.y=.045;this.world.add(circle);
    const spot=new THREE.Mesh(new THREE.CircleGeometry(.18,24),lineMat);spot.rotation.x=-Math.PI/2;spot.position.set(0,.05,0);this.world.add(spot);
    for(const z of [-22,22]){const box=new THREE.Mesh(new THREE.BoxGeometry(18,.03,12),lineMat);box.position.set(0,.04,z);this.world.add(box);const small=new THREE.Mesh(new THREE.BoxGeometry(8,.035,4),lineMat);small.position.set(0,.05,z+(z<0?-4:4));this.world.add(small);}
    this.buildGoal(-30);this.buildGoal(30);
    const standMat=this.material(0x182a2a,.95);for(const side of [-1,1]){const stand=new THREE.Mesh(new THREE.BoxGeometry(7,5,70),standMat);stand.position.set(side*25,2.2,0);stand.castShadow=true;stand.receiveShadow=true;this.world.add(stand);}
    const seatColors=[0x263f38,0x526c5b,0x9eaa8b,0x334b60];
    const crowdGeo=new THREE.SphereGeometry(.16,7,6);
    for(let i=0;i<420;i++){const x=(Math.random()-.5)*5.5+(i%2?25:-25);const z=(Math.random()-.5)*62;const person=new THREE.Mesh(crowdGeo,this.material(seatColors[i%seatColors.length],1));person.position.set(x,2.1+Math.random()*2.3,z);this.world.add(person);}
    for(const x of [-1,1]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,18,8),this.material(0x263a35,.6,.5));pole.position.set(x*30,8,0);this.world.add(pole);const lamp=new THREE.PointLight(0xd9f2ff,38,36,2);lamp.position.set(x*30,17,0);this.world.add(lamp);}
  }
  private buildGoal(z:number){
    const postMat=this.material(0xf4f7ef,.25,.25);
    const post=(x:number,y:number,zz:number,sx:number,sy:number,sz:number)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),postMat);m.position.set(x,y,zz);m.castShadow=true;this.world.add(m);};
    post(-3.7,1.22,z,.16,2.44,.16);post(3.7,1.22,z,.16,2.44,.16);post(0,2.42,z,7.55,.16,.16);
    const net=new THREE.Mesh(new THREE.BoxGeometry(7.2,2.35,2.1),new THREE.MeshBasicMaterial({color:0xdce9e1,wireframe:true,transparent:true,opacity:.18}));net.position.set(0,1.18,z+(z<0?-1:1));this.world.add(net);
  }
  private createPlayer(p:MatchPlayer):PlayerVisual{
    const group=new THREE.Group();const home=p.team==='home';
    const shirt=this.material(home?0x9fe45e:0xdce5ed,.7);
    const shorts=this.material(home?0x10261d:0x24364b,.82);
    const skin=this.material(0xb98260,.9);
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.36,.65,5,10),shirt);torso.position.y=1.32;torso.castShadow=true;group.add(torso);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.23,16,12),skin);head.position.y=2.05;head.castShadow=true;group.add(head);
    const hair=new THREE.Mesh(new THREE.SphereGeometry(.235,12,8),this.material(0x211a15));hair.position.y=2.19;hair.scale.y=.6;group.add(hair);
    const makeLimb=(width:number,height:number,mat:THREE.Material)=>{const pivot=new THREE.Group();const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(width,height,4,8),mat);mesh.position.y=-height*.32;pivot.add(mesh);mesh.castShadow=true;group.add(pivot);return pivot;};
    const leftLeg=makeLimb(.14,.65,shorts),rightLeg=makeLimb(.14,.65,shorts);leftLeg.position.set(-.19,.78,0);rightLeg.position.set(.19,.78,0);
    const leftArm=makeLimb(.105,.58,shirt),rightArm=makeLimb(.105,.58,shirt);leftArm.position.set(-.43,1.55,0);rightArm.position.set(.43,1.55,0);
    const bootMat=this.material(0x101716,.35,.2);
    for(const x of [-.19,.19]){const boot=new THREE.Mesh(new THREE.BoxGeometry(.2,.12,.38),bootMat);boot.position.set(x,.13,-.12);group.add(boot);}
    const numberCanvas=document.createElement('canvas');numberCanvas.width=128;numberCanvas.height=128;const ctx=numberCanvas.getContext('2d')!;ctx.fillStyle='#fff';ctx.font='900 92px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.id.endsWith('1')?'1':p.id.endsWith('2')?'8':'9',64,66);
    const numberTex=new THREE.CanvasTexture(numberCanvas);const numberMesh=new THREE.Mesh(new THREE.PlaneGeometry(.26,.3),new THREE.MeshBasicMaterial({map:numberTex,transparent:true,depthWrite:false}));numberMesh.position.set(0,1.35,.37);numberMesh.rotation.y=Math.PI;group.add(numberMesh);
    this.world.add(group);return {group,leftLeg,rightLeg,leftArm,rightArm};
  }
  private buildPlayers(){for(const p of this.state.players)this.visuals.set(p.id,this.createPlayer(p));}
  private buildBall(){this.ball=new THREE.Mesh(new THREE.SphereGeometry(.28,24,18),this.material(0xf4f5e9,.32));this.ball.castShadow=true;this.world.add(this.ball);const ring=new THREE.Mesh(new THREE.CircleGeometry(.52,28),new THREE.MeshBasicMaterial({color:0xb8f36b,transparent:true,opacity:.22}));ring.rotation.x=-Math.PI/2;ring.position.y=.025;this.ball.add(ring);}
  private bindControls(){
    const stick=this.overlay.querySelector<HTMLDivElement>('#matchStick')!;
    const knob=this.overlay.querySelector<HTMLDivElement>('#matchStickKnob')!;
    const update=(event:PointerEvent)=>{const r=stick.getBoundingClientRect();const dx=event.clientX-(r.left+r.width/2),dy=event.clientY-(r.top+r.height/2);const max=r.width*.32;const d=Math.hypot(dx,dy);const factor=d>max?max/d:1;const x=dx*factor,y=dy*factor;this.move={x:THREE.MathUtils.clamp(x/max,-1,1),y:-THREE.MathUtils.clamp(y/max,-1,1)};knob.style.transform=`translate(${x}px,${y}px)`;};
    stick.addEventListener('pointerdown',e=>{this.joystickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);update(e);});
    stick.addEventListener('pointermove',e=>{if(e.pointerId===this.joystickPointer)update(e);});
    const release=(e:PointerEvent)=>{if(e.pointerId!==this.joystickPointer)return;this.joystickPointer=null;this.move={x:0,y:0};knob.style.transform='translate(0,0)';};
    stick.addEventListener('pointerup',release);stick.addEventListener('pointercancel',release);
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-act]').forEach(button=>button.addEventListener('pointerdown',e=>{e.preventDefault();this.trigger(button.dataset.act as ActionButton);}));
    this.overlay.addEventListener('contextmenu',e=>e.preventDefault());
  }
  private trigger(action:ActionButton){if(action==='switch')this.pending.switchPlayer=true;else if(action==='tackle')this.pending.tackle=true;else if(action==='pass')this.pending.pass='short';else if(action==='through')this.pending.pass='through';else if(action==='long')this.pending.pass='long';else if(action==='shoot')this.pending.shoot=true;}
  private onKeyDown(event:KeyboardEvent){
    const key=event.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' ','tab'].includes(key))event.preventDefault();
    this.keys.add(key);if(event.repeat)return;
    if(key===' ')this.trigger('pass');if(key==='e')this.trigger('through');if(key==='q')this.trigger('long');if(key==='f')this.trigger('shoot');if(key==='r')this.trigger('tackle');if(key==='tab')this.trigger('switch');
  }
  private onKeyUp(event:KeyboardEvent){this.keys.delete(event.key.toLowerCase());}
  private readMovement(){let x=(this.keys.has('d')||this.keys.has('arrowright')?1:0)-(this.keys.has('a')||this.keys.has('arrowleft')?1:0)+this.move.x;let y=(this.keys.has('w')||this.keys.has('arrowup')?1:0)-(this.keys.has('s')||this.keys.has('arrowdown')?1:0)+this.move.y;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}this.sprint=this.keys.has('shift');return {x,y};}
  private resize(){const w=Math.max(1,this.host.clientWidth),h=Math.max(1,this.host.clientHeight);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);}
  private updateSimulation(dt:number){
    const movement=this.readMovement();
    const action:MatchAction={move:movement,sprint:this.sprint,...this.pending};
    this.pending={};
    this.state=stepMatch(this.state,action,dt);
    if(this.state.phase==='goal'&&this.goalTimer===0){this.goalTimer=2.1;this.actionUntil=performance.now()+2100;this.overlay.querySelector('#matchGoalBanner')!.textContent='GOOOL!';}
    if(this.goalTimer>0){this.goalTimer-=dt;if(this.goalTimer<=0){const score={...this.state.score},clock=this.state.clock;this.state=createMatch(3);this.state.score=score;this.state.clock=clock;this.goalTimer=0;this.overlay.querySelector('#matchGoalBanner')!.textContent='';}}
  }
  private updateVisuals(time:number){
    const active=this.state.players.find(p=>p.id===this.state.activePlayerId);
    for(const p of this.state.players){
      const v=this.visuals.get(p.id);if(!v)continue;
      v.group.position.set(p.position.x,0,p.position.y);
      const moving=Math.hypot(p.velocity.x,p.velocity.y);
      if(moving>.02)v.group.rotation.y=Math.atan2(p.velocity.x,-p.velocity.y);
      const swing=Math.sin(time*11+(p.team==='away'?Math.PI:0))*Math.min(1,moving/2);
      v.leftLeg.rotation.x=swing*.72;v.rightLeg.rotation.x=-swing*.72;
      v.leftArm.rotation.x=-swing*.38;v.rightArm.rotation.x=swing*.38;
      v.group.position.y=this.state.phase==='goal'&&p.team===this.state.ball.lastTouch?Math.abs(Math.sin(time*9))*.22:0;
      const torso=v.group.children[0] as THREE.Mesh;const original=torso.material as THREE.MeshStandardMaterial;
      if(p.id===this.state.activePlayerId){original.emissive.setHex(0x1b3b0c);original.emissiveIntensity=.42;}else{original.emissive.setHex(0x000000);original.emissiveIntensity=0;}
    }
    if(active){const target=new THREE.Vector3(active.position.x,1.2,active.position.y);const cameraTarget=new THREE.Vector3(active.position.x,7.8,active.position.y+10.5);this.camera.position.lerp(cameraTarget,.085);this.camera.lookAt(target.x,target.y,target.z);}
    this.ball.position.set(this.state.ball.position.x,.28+this.state.ball.height,this.state.ball.position.y);
    const speed=Math.hypot(this.state.ball.velocity.x,this.state.ball.velocity.y);this.ball.rotation.x+=speed*.018;this.ball.rotation.z-=this.state.ball.velocity.x*.012;
    const score=this.overlay.querySelector('#matchScore');if(score)score.textContent=`${this.state.score.home} : ${this.state.score.away}`;
    const clock=this.overlay.querySelector('#matchClock');if(clock){const seconds=Math.floor(this.state.clock);clock.textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;}
    const playerTag=this.overlay.querySelector('#matchPlayerTag');if(playerTag&&active)playerTag.textContent=`${active.id.toUpperCase()} · KONTROLÜNDE`;
  }
  private animate=()=>{
    this.frame=requestAnimationFrame(this.animate);
    const dt=Math.min(this.clock.getDelta(),.05);this.accumulator+=dt;
    const fixed=1/60;let loops=0;
    while(this.accumulator>=fixed&&loops<3){this.updateSimulation(fixed);this.accumulator-=fixed;loops++;}
    if(loops===3)this.accumulator=0;
    this.updateVisuals(this.clock.elapsedTime);
    this.renderer.render(this.world,this.camera);
  };
  dispose(){
    cancelAnimationFrame(this.frame);this.resizeObserver.disconnect();
    window.removeEventListener('keydown',this.keyDown);window.removeEventListener('keyup',this.keyUp);window.removeEventListener('resize',this.resize);
    this.renderer.dispose();this.renderer.domElement.remove();this.overlay.remove();
    this.world.traverse(object=>{if(object instanceof THREE.Mesh){object.geometry.dispose();const material=object.material;if(Array.isArray(material))material.forEach(m=>m.dispose());else material.dispose();}});
  }
}
