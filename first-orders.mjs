export const introKey='cloud-market:first-orders:v1';
export const orderHistory=Object.freeze([4,2,11,1,5,2,3]);
export const featuredOrders=[
 {name:'첫 손님',request:'주문 기록을 작은 수부터 놓았을 때, 딱 가운데 있는 수만큼 담아줘!',term:'중앙값',hint:'작은 수부터 차례로 늘어놓으면 어느 수가 한가운데일까요?'},
 {name:'두 번째 손님',request:'같은 기록에서 가장 자주 주문한 수만큼 담아줘!',term:'최빈값',hint:'같은 수가 몇 번 나오는지 세어 보세요.'}
];
export const choices=[...new Set(orderHistory)].sort((a,b)=>a-b);

export function checkFirstOrder(index,quantity){
 if(!featuredOrders[index]||!choices.includes(quantity))return null;
 const sorted=[...orderHistory].sort((a,b)=>a-b);
 const counts=new Map(choices.map(n=>[n,orderHistory.filter(x=>x===n).length]));
 const middle=(sorted.length-1)/2;
 const mode=choices.reduce((a,b)=>counts.get(a)>=counts.get(b)?a:b);
 const answer=index===0?sorted[middle]:mode;
 return {correct:quantity===answer,sorted,answer,marks:sorted.map((n,i)=>index===0?i===middle:n===mode)};
}

export function shouldOpenFirstOrders({practice,seen,last,stars,actions}){
 return !practice&&!seen&&last===0&&!Object.keys(stars).length&&!actions.length;
}
