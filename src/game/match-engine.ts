export type Vec2 = { x: number; y: number };
export type TeamId = 'home' | 'away';
export type PlayerRole = 'goalkeeper' | 'defender' | 'midfielder' | 'forward';
export type PassType = 'short' | 'through' | 'long';
export type MatchAction = {
  move?: Vec2;
  sprint?: boolean;
  pass?: PassType;
  shoot?: boolean;
  tackle?: boolean;
  switchPlayer?: boolean;
};
export type MatchPlayer = {
  id: string; team: TeamId; role: PlayerRole; position: Vec2; velocity: Vec2;
  stamina: number; control: number; pace: number; active: boolean;
};
export type MatchBall = { position: Vec2; velocity: Vec2; ownerId: string | null; lastTouch: TeamId | null; height: number };
export type MatchEvent = { type: 'pass' | 'shot' | 'tackle' | 'save' | 'goal' | 'turnover'; team: TeamId; playerId: string };
export type MatchState = {
  players: MatchPlayer[]; ball: MatchBall; activePlayerId: string; score: Record<TeamId, number>;
  clock: number; phase: 'playing' | 'goal'; events: MatchEvent[]; pitch: { width: number; length: number };
};
const clamp = (v:number,min:number,max:number) => Math.max(min,Math.min(max,v));
const length = (v:Vec2) => Math.hypot(v.x,v.y);
const normalize = (v:Vec2):Vec2 => { const n=length(v); return n>1e-5?{x:v.x/n,y:v.y/n}:{x:0,y:0}; };
const add = (a:Vec2,b:Vec2):Vec2 => ({x:a.x+b.x,y:a.y+b.y});
const sub = (a:Vec2,b:Vec2):Vec2 => ({x:a.x-b.x,y:a.y-b.y});
const scale = (v:Vec2,s:number):Vec2 => ({x:v.x*s,y:v.y*s});
const distance = (a:Vec2,b:Vec2) => length(sub(a,b));
const clampPitch = (p:Vec2,w:number,l:number):Vec2 => ({x:clamp(p.x,-w/2+0.8,w/2-0.8),y:clamp(p.y,-l/2+0.8,l/2-0.8)});
const teamDirection = (team:TeamId) => team==='home'?-1:1;

export function createMatch(teamSize:3|5=3):MatchState {
  const players:MatchPlayer[]=[];
  const rows = teamSize===3 ? [-10,0,10] : [-17,-9,0,9,17];
  for (const team of ['home','away'] as const) {
    rows.forEach((x,i)=>{
      const y=team==='home'?13:-13;
      players.push({id:`${team}-${i+1}`,team,role:i===0?'goalkeeper':i===1?'midfielder':'forward',
        position:{x:x*(team==='home'?1:-1),y:y+(i===0?(team==='home'?10:-10):0)},velocity:{x:0,y:0},
        stamina:100,control:i===0?55:68,pace:i===0?58:70,active:false});
    });
  }
  const active=players.find(p=>p.team==='home'&&p.role!=='goalkeeper')!;
  active.active=true;
  return {players,ball:{position:{x:0,y:0},velocity:{x:0,y:0},ownerId:active.id,lastTouch:'home',height:0},
    activePlayerId:active.id,score:{home:0,away:0},clock:0,phase:'playing',events:[],pitch:{width:40,length:60}};
}

function getPlayer(state:MatchState,id:string|null):MatchPlayer|undefined{return state.players.find(p=>p.id===id);}
function closest(players:MatchPlayer[],point:Vec2,filter:(p:MatchPlayer)=>boolean):MatchPlayer|undefined{
  return players.filter(filter).sort((a,b)=>distance(a.position,point)-distance(b.position,point))[0];
}
function choosePassTarget(state:MatchState,owner:MatchPlayer,type:PassType):MatchPlayer|undefined{
  const direction=teamDirection(owner.team);
  const candidates=state.players.filter(p=>p.team===owner.team&&p.id!==owner.id);
  return candidates.sort((a,b)=>{
    const score=(p:MatchPlayer)=> {
      const forward=(p.position.y-owner.position.y)*direction;
      const lateral=Math.abs(p.position.x-owner.position.x);
      const distanceTo=distance(p.position,owner.position);
      const forwardBonus=type==='backward'?0:forward*(type==='through'?1.9:type==='long'?0.9:1.15);
      return forwardBonus-lateral*.42-distanceTo*(type==='long'?.12:.28);
    };
    return score(b)-score(a);
  })[0];
}

/** Fixed-step-friendly, deterministic match update. Rendering must consume snapshots, never decide outcomes. */
export function stepMatch(previous:MatchState,action:MatchAction={},deltaSeconds=1/60):MatchState {
  const dt=clamp(deltaSeconds,0,1/20);
  if(dt===0||previous.phase!=='playing')return {...previous,events:[]};
  const state:MatchState={...previous,players:previous.players.map(p=>({...p,position:{...p.position},velocity:{...p.velocity},active:false})),
    ball:{...previous.ball,position:{...previous.ball.position},velocity:{...previous.ball.velocity}},score:{...previous.score},events:[],clock:previous.clock+dt};
  const controlled=getPlayer(state,state.activePlayerId);
  if(!controlled)return state;
  const events:MatchEvent[]=[];
  const move=normalize(action.move??{x:0,y:0});
  const sprint=!!action.sprint&&controlled.stamina>0;
  const speed=(sprint?controlled.pace*0.072:controlled.pace*0.052);
  controlled.velocity=scale(move,speed);
  controlled.position=clampPitch(add(controlled.position,scale(controlled.velocity,dt)),state.pitch.width,state.pitch.length);
  if(sprint)controlled.stamina=Math.max(0,controlled.stamina-dt*5);
  else controlled.stamina=Math.min(100,controlled.stamina+dt*1.3);

  // Teammates create passing lanes and forward support without teleporting.
  for(const p of state.players.filter(p=>p.team===controlled.team&&p.id!==controlled.id&&p.role!=='goalkeeper')){
    const forward=teamDirection(p.team);
    const target={x:clamp(controlled.position.x+(p.id.endsWith('2')?-7:7),-15,15),y:clamp(controlled.position.y+forward*(p.id.endsWith('2')?7:11),-22,22)};
    const aiMove=normalize(sub(target,p.position));
    p.velocity=scale(aiMove,p.pace*.035);
    p.position=clampPitch(add(p.position,scale(p.velocity,dt)),state.pitch.width,state.pitch.length);
  }
  // Opponents press the ball carrier; the nearest defender challenges only at contact range.
  const opponents=state.players.filter(p=>p.team!==controlled.team&&p.role!=='goalkeeper');
  const presser=closest(opponents, state.ball.ownerId?getPlayer(state,state.ball.ownerId)!.position:state.ball.position,()=>true);
  if(presser){
    const target=state.ball.ownerId?getPlayer(state,state.ball.ownerId)!.position:state.ball.position;
    presser.velocity=scale(normalize(sub(target,presser.position)),presser.pace*.038);
    presser.position=clampPitch(add(presser.position,scale(presser.velocity,dt)),state.pitch.width,state.pitch.length);
  }

  const owner=getPlayer(state,state.ball.ownerId);
  if(owner){
    state.ball.position={x:owner.position.x+move.x*.32,y:owner.position.y+teamDirection(owner.team)*.58};
    state.ball.height=.18;
    state.ball.velocity={x:0,y:0};
    // Ball touches become slightly longer at sprint speed, but skilled control keeps it close.
    const touch=action.sprint?.48:.28;
    state.ball.position.x+=move.x*touch*(1-owner.control/180);
    state.ball.position.y+=move.y*touch*(1-owner.control/180);
  } else {
    state.ball.position=add(state.ball.position,scale(state.ball.velocity,dt));
    state.ball.velocity=scale(state.ball.velocity,Math.max(0,1-dt*.85));
    state.ball.height=Math.max(0,state.ball.height-dt*1.8);
    const receiver=closest(state.players,state.ball.position,p=>distance(p.position,state.ball.position)<.9);
    if(receiver&&state.ball.height<.45&&length(state.ball.velocity)<12){
      state.ball.ownerId=receiver.id;state.ball.lastTouch=receiver.team;state.ball.velocity={x:0,y:0};events.push({type:'pass',team:receiver.team,playerId:receiver.id});
    }
  }

  if(action.switchPlayer){
    const next=closest(state.players,state.ball.position,p=>p.team===controlled.team&&p.role!=='goalkeeper'&&p.id!==controlled.id);
    if(next){state.activePlayerId=next.id;controlled.active=false;next.active=true;}
  }
  const active=getPlayer(state,state.activePlayerId)!;
  const activeOwner=getPlayer(state,state.ball.ownerId);
  if(action.pass&&activeOwner?.team===active.team){
    const target=choosePassTarget(state,activeOwner,action.pass);
    if(target){
      const dir=normalize(sub(target.position,activeOwner.position));
      const power=action.pass==='long'?22:action.pass==='through'?17:12;
      state.ball.ownerId=null;state.ball.velocity=scale(dir,power);state.ball.height=action.pass==='long'?1.15:.22;
      events.push({type:'pass',team:active.team,playerId:active.id});
    }
  }
  if(action.shoot&&activeOwner?.team===active.team){
    const direction=teamDirection(active.team);
    state.ball.ownerId=null;state.ball.velocity={x:clamp((action.move?.x??0)*5,-5,5),y:direction*25};
    state.ball.height=1.2;events.push({type:'shot',team:active.team,playerId:active.id});
  }
  if(action.tackle){
    const rival=closest(state.players,state.ball.position,p=>p.team!==active.team&&distance(p.position,state.ball.position)<1.35);
    if(rival&&state.ball.ownerId&&getPlayer(state,state.ball.ownerId)?.team!==active.team){
      state.ball.ownerId=active.id;state.ball.lastTouch=active.team;events.push({type:'tackle',team:active.team,playerId:active.id});
    }
  }
  // Goalkeeper tracks the ball laterally and claims slow balls in the goal area.
  for(const keeper of state.players.filter(p=>p.role==='goalkeeper')){
    const goalY=teamDirection(keeper.team)*27;
    if(Math.abs(state.ball.position.y-goalY)<9){
      keeper.position.x+=clamp(state.ball.position.x-keeper.position.x,-1,1)*dt*3.2;
      keeper.position.x=clamp(keeper.position.x,-3.2,3.2);
      if(!state.ball.ownerId&&distance(keeper.position,state.ball.position)<1.15&&state.ball.height<1.6){
        state.ball.ownerId=keeper.id;state.ball.lastTouch=keeper.team;state.ball.velocity={x:0,y:0};events.push({type:'save',team:keeper.team,playerId:keeper.id});
      }
    }
  }
  if(!state.ball.ownerId){
    const half=state.pitch.length/2;
    if(Math.abs(state.ball.position.y)>half&&Math.abs(state.ball.position.x)<3.7){
      const scoringTeam=state.ball.position.y<0?'home':'away';
      state.score[scoringTeam]+=1;state.phase='goal';
      events.push({type:'goal',team:scoringTeam,playerId:state.ball.lastTouch==='home'?'home-1':'away-1'});
    } else if(Math.abs(state.ball.position.x)>state.pitch.width/2||Math.abs(state.ball.position.y)>half+2){
      state.ball.position={x:0,y:0};state.ball.velocity={x:0,y:0};state.ball.ownerId=null;
    }
  }
  for(const p of state.players)p.active=p.id===state.activePlayerId;
  state.events=events;
  return state;
}
