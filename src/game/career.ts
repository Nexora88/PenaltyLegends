export type Skill='placement'|'power'|'curve'|'composure'|'delivery'|'stamina';
export type Drill={id:string;name:string;description:string;skill:Skill;target:number;xp:number};
export const DRILLS:Drill[]=[
{id:'corner-zones',name:'Corner zones',description:'Land deliveries in marked target zones.',skill:'delivery',target:3,xp:35},
{id:'curl-control',name:'Curve control',description:'Repeat a controlled bending shot.',skill:'curve',target:5,xp:30},
{id:'top-corner',name:'Top-corner placement',description:'Hit the upper target area.',skill:'placement',target:3,xp:40},
{id:'power-ladder',name:'Power ladder',description:'Reach three power bands with control.',skill:'power',target:3,xp:30},
{id:'pressure-finisher',name:'Pressure finisher',description:'Complete a short accuracy sequence.',skill:'composure',target:4,xp:45},
{id:'repeatability',name:'Repeatability',description:'Complete a consistent set of attempts.',skill:'stamina',target:6,xp:35}
];
export type SkillNode={id:Skill;requires:number;bonus:number};
export const SKILL_TREE:SkillNode[]=[
{id:'placement',requires:0,bonus:2},{id:'power',requires:100,bonus:2},{id:'curve',requires:150,bonus:2},
{id:'composure',requires:250,bonus:2},{id:'delivery',requires:350,bonus:2},{id:'stamina',requires:450,bonus:2}
];
export function unlockedSkills(xp:number):Skill[]{return SKILL_TREE.filter(n=>xp>=n.requires).map(n=>n.id);}
export function trainingReward(drillId:string,completedReps:number):number{const drill=DRILLS.find(d=>d.id===drillId);return drill&&completedReps>=drill.target?drill.xp:0;}
