// Monde 1 : Prairie. Chaque niveau : oiseaux (critters) disponibles + structures.
// Types de blocs : wood, stone, glass. Ennemis : robots.
function buildLevel(n){
  const blocks=[],robots=[];
  const gx=900,gy=560;
  const floors=1+Math.min(4,Math.floor(n/3));
  const mats=['wood','wood','glass','stone'];
  for(let f=0;f<floors;f++){
    const m=mats[(n+f)%mats.length];
    const y=gy-f*70-35;
    blocks.push({x:gx-60,y:y,w:20,h:70,mat:m});
    blocks.push({x:gx+60,y:y,w:20,h:70,mat:m});
    blocks.push({x:gx,y:y-45,w:160,h:20,mat:mats[(n+f+1)%mats.length]});
    if(f===floors-1||n%2===0)robots.push({x:gx,y:y-10+0,r:22});
  }
  if(n>4)robots.push({x:gx+220,y:gy-22,r:22});
  if(n>8){blocks.push({x:gx+220,y:gy-60,w:20,h:80,mat:'stone'})}
  return{id:n,critters:3+Math.floor(n/5),blocks,robots,world:'Prairie'};
}
const LEVELS=[];
for(let i=1;i<=20;i++)LEVELS.push(buildLevel(i));
