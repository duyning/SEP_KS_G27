/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của phòng · đặt cọc qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «host-management.js», «rooms.js».
 * room-deposit-status.test.js · F00888 · docs/modules/M02.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {getRoomVisualState,filterAndSortRooms,groupRoomsByFloor,computePropertyCardStats,computePortfolioSummary} from '../src/services/host-management.js';
import {editRoom,roomPayload,validateRoom} from '../src/services/rooms.js';

test('paid reservation is distinct from occupied and can be filtered with next-tenant deposits',()=>{
 const rooms=[{roomId:1,status:'DEPOSITED',floor:'1'},{roomId:2,status:'OCCUPIED',depositPaid:true,floor:'1'},{roomId:3,status:'OCCUPIED',floor:'1'}];
 assert.equal(getRoomVisualState(rooms[0]).fullLabel,'Đã đặt cọc · Chưa nhận phòng');
 assert.equal(getRoomVisualState(rooms[0]).tone,'deposited');
 assert.match(getRoomVisualState(rooms[1]).fullLabel,/lượt tiếp theo/);
 assert.deepEqual(filterAndSortRooms(rooms,{status:'DEPOSITED'}).map(r=>r.roomId),[1,2]);
 const group=groupRoomsByFloor(rooms)[0];assert.equal(group.deposited,2);assert.equal(group.occupied,2);assert.equal(group.vacant,0);
});
test('reservations do not inflate rental occupancy in property and portfolio stats',()=>{
 const property={totalRooms:3,vacantRooms:1,occupiedRooms:1,depositedRooms:1};
 assert.equal(computePropertyCardStats(property).occupiedRooms,1);
 assert.equal(computePropertyCardStats(property).occupancyRate,33);
 assert.equal(computePortfolioSummary([property]).occupiedRooms,1);
});
test('editing a deposited room preserves reservation state without inventing lease dates',()=>{
 const draft=editRoom({roomTypeId:1,roomNumber:'101',floor:'1',status:'DEPOSITED'});
 assert.deepEqual(validateRoom(draft,[{roomTypeId:1,price:1000000}]),{});
 assert.equal(roomPayload(draft).status,'DEPOSITED');assert.equal(roomPayload(draft).leaseStartDate,null);
});
