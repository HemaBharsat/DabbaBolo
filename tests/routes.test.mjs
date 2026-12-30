import test from 'node:test';
import assert from 'node:assert/strict';
import {routeSheet} from '../dist/sync.js';

test('route publication only includes packed stops and explicitly allowed fields',()=>{
  const row={name:'Demo',route:'West',stage:1,qty:2,id:'private',price:500,note:'private'};
  const rows=[row,{...row,qty:1},{...row,stage:0},{...row,stage:2},{...row,route:'East'}];
  assert.deepEqual(routeSheet(rows,'West','2026-12-30/Lunch',7,0),{
    route:'West',service:'2026-12-30/Lunch',revision:7,expires:1800000,
    stops:[{label:'Demo',boxes:2},{label:'Demo',boxes:1}]
  });
  assert.throws(()=>routeSheet(rows,'North','2026-12-30/Lunch',7),/Pack/);
});
