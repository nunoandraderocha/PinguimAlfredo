export const DIRECTIONS = {up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export function nextPosition(position,direction,width,height,blocked=[]){
  const delta=DIRECTIONS[direction]; if(!delta) return null;
  const next={x:position.x+delta[0],y:position.y+delta[1]};
  if(next.x<0||next.y<0||next.x>=width||next.y>=height) return null;
  if(blocked.some(p=>p.x===next.x&&p.y===next.y)) return null;
  return next;
}
export function collectPiece(inventory,id){return inventory.includes(id)?inventory:[...inventory,id]}
export function canBuildRaft(inventory){return inventory.length>=6}
export function canLeaveMaze(hasShield){return Boolean(hasShield)}
export function jellyDamage(health,hasShield){return hasShield?health:Math.max(0,health-1)}
export function reachable(start,goal,width,height,blocked=[]){
  const queue=[start],seen=new Set([start.x+","+start.y]);
  while(queue.length){const p=queue.shift();if(p.x===goal.x&&p.y===goal.y)return true;
    for(const d of Object.keys(DIRECTIONS)){const n=nextPosition(p,d,width,height,blocked);if(!n)continue;const k=n.x+","+n.y;if(!seen.has(k)){seen.add(k);queue.push(n)}}
  }return false;
}