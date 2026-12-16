export const orderHistory=Object.freeze([4,2,11,1,5,2,3]);
export const featuredOrders=[
 {request:'가운데 수만큼 보내 줘!',term:'중앙값',hint:'숫자 줄의 한가운데를 봐요.'},
 {request:'가장 자주 나온 수만큼 보내 줘!',term:'최빈값',hint:'같은 수가 몇 번씩 나오는지 세어 봐요.'}
];
const choices=[...new Set(orderHistory)].sort((a,b)=>a-b);
export const visibleHistory=Object.freeze([...orderHistory].sort((a,b)=>a-b));

export function checkFirstOrder(index,quantity){
 if(!featuredOrders[index]||!choices.includes(quantity))return null;
 const sorted=[...visibleHistory];
 const counts=new Map(choices.map(n=>[n,orderHistory.filter(x=>x===n).length]));
 const middle=(sorted.length-1)/2;
 const mode=choices.reduce((a,b)=>counts.get(a)>=counts.get(b)?a:b);
 const answer=index===0?sorted[middle]:mode;
 return {correct:quantity===answer,sorted,answer,marks:sorted.map((n,i)=>index===0?i===middle:n===mode)};
}

export const shouldOpenFirstOrders=({practice,advanced})=>!practice&&!advanced;
