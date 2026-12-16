import test from 'node:test';
import assert from 'node:assert/strict';
import {checkFirstOrder,orderHistory,shouldOpenFirstOrders} from '../first-orders.mjs';
import {createTutorialContext,memoryStorage} from '../tutorial-state.mjs';

test('the same records suit different orders: median 3 vs mode 2',()=>{
 const first=checkFirstOrder(0,3),second=checkFirstOrder(1,2);
 assert.equal(first.correct,true);
 assert.equal(second.correct,true);
 assert.deepEqual(first.sorted,[1,2,2,3,4,5,11]);
 assert.deepEqual(first.sorted,second.sorted);
 assert.deepEqual(first.marks,[false,false,false,true,false,false,false]);
 assert.deepEqual(second.marks,[false,true,true,false,false,false,false]);
 assert.equal(checkFirstOrder(0,2).correct,false);
 assert.equal(checkFirstOrder(1,3).correct,false);
 assert.equal(checkFirstOrder(0,9),null);
 assert.deepEqual(orderHistory,[4,2,11,1,5,2,3]);
});
test('only new players get the opening by default; existing progress and explicit tutorial are respected',()=>{
 const fresh={practice:false,seen:false,last:0,stars:{},actions:[]};
 assert.equal(shouldOpenFirstOrders(fresh),true);
 for(const override of [{practice:true},{seen:true},{last:2},{stars:{1:1}},{actions:[{}]}]){
  assert.equal(shouldOpenFirstOrders({...fresh,...override}),false);
 }
 const options={autoStart:false,storage:memoryStorage()};
 assert.equal(createTutorialContext('cloud-market',{...options,url:'https://example.test/'}).practice,false);
 assert.equal(createTutorialContext('cloud-market',{...options,url:'https://example.test/?tutorial=on'}).practice,true);
});
