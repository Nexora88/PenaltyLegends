export type ClubId='bosphorus-athletic'|'aegean-rovers'|'anatolia-fc'|'capital-union';
export type ClubDefinition={id:ClubId;name:string;city:string;primary:number;secondary:number;accent:number;chant:string;supporterStyle:'dense'|'wide'|'tall'|'compact'};
export const CLUBS:ClubDefinition[]=[
{id:'bosphorus-athletic',name:'Bosphorus Athletic',city:'Istanbul',primary:0x183b68,secondary:0xf4f5f2,accent:0x70c8ff,chant:'Boğazın ritmi',supporterStyle:'dense'},
{id:'aegean-rovers',name:'Aegean Rovers',city:'Izmir',primary:0x087d72,secondary:0xf3d36a,accent:0x8ff2d9,chant:'Ege ateşi',supporterStyle:'wide'},
{id:'anatolia-fc',name:'Anatolia FC',city:'Konya',primary:0x9a2638,secondary:0xf4f0e6,accent:0xff9a76,chant:'Anadolu burada',supporterStyle:'tall'},
{id:'capital-union',name:'Capital Union',city:'Ankara',primary:0x3b285f,secondary:0xd5bd78,accent:0xc4a8ff,chant:'Başkent ayağa',supporterStyle:'compact'}
];
export function getClub(id:ClubId){return CLUBS.find(c=>c.id===id)??CLUBS[0];}
