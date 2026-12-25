/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp trạng thái và thao tác dùng chung cho chủ trọ.
 * Phụ thuộc nội bộ gồm «auth-context.tsx», «use-realtime-resource.ts», «auth.ts», «host.ts».
 * Được tham chiếu từ «_layout.tsx», «bill-detail.tsx», «billing.tsx», «contract-create.tsx», «contract-sign.tsx», «contract.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Snapshot», «HostStore», «mergeViewingRead», «constructor», «set», «handleUnauthorized», «HostProvider».
 * host-context.tsx · F01124 · docs/modules/M04.md.
 */
import { createContext, useContext, useEffect, useMemo, type PropsWithChildren } from 'react';
import { useAuth } from './auth-context';
import { tokenStore } from '@/services/auth';
import { HostError, hostPaths, hostRequest, validateHostResource, type HostData, type HostResource, type HostRoom, type HostViewing } from '@/services/host';
import { useSyncExternalStore } from 'react';
import {usePathname} from 'expo-router';
import {useRealtimeResource} from '@/hooks/use-realtime-resource';

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
type Snapshot = { data: Partial<HostData>; errors: Partial<Record<HostResource,string>>; loading: boolean; busy: boolean; mutationError: string | null; imageToken: string | null };
/* Tổ chức phương thức và trạng thái cho chủ trọ. */
export class HostStore {
  private refreshPromise:Promise<void>|null=null;
  private resources:HostResource[]=['dashboard','properties','rooms','viewings','inbox','roomTypes'];
  private viewingRevision=0;
  private viewingChanges=new Map<number,{revision:number;row:HostViewing}>();
  private viewingRequests=new Map<number,number>();
  private lastSignal:object|null=null;
  private signalRefreshRequested=false;
  refreshFromSignal=(signal:object)=>{
    if(this.lastSignal===signal)return;this.lastSignal=signal;
    if(this.refreshPromise){this.signalRefreshRequested=true;return;}
    void this.refresh();
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «change.revision>revision».
   * Nhận «value:HostData['viewings']», «revision:number» từ bên gọi.
   * Điểm gọi chính gồm «value.viewings.map», «this.viewingChanges.values», «rows.set», «rows.values».
   */
  private mergeViewingRead(value:HostData['viewings'],revision:number){
    const rows=new Map(value.viewings.map(row=>[row.bookingId,row]));
    for(const change of this.viewingChanges.values())if(change.revision>revision)rows.set(change.row.bookingId,change.row);
    return {...value,viewings:[...rows.values()]};
  }
  select=async(resources:HostResource[])=>{
    this.resources=resources;
    if(this.refreshPromise)await this.refreshPromise;
    if(resources.some(key=>!this.snapshot.data[key]&&!this.snapshot.errors[key]))await this.refresh();
  };
  private snapshot: Snapshot = {data:{},errors:{},loading:false,busy:false,mutationError:null,imageToken:null};
  private listeners = new Set<()=>void>(); private initialized=false; private notificationPage = 0; private active = true; private generation = 0; private controllers = new Set<AbortController>();
  /*
   * Xử lý «constructor» trong phạm vi chủ trọ.
   * Nhận «private enabled:boolean», «private unauthorized:()=>void», «readonly accountKey?:number» từ bên gọi.
   */
  constructor(private enabled:boolean, private unauthorized:()=>void, readonly accountKey?:number) {}
  subscribe=(fn:()=>void)=>{this.listeners.add(fn);return()=>{this.listeners.delete(fn);};}; getSnapshot=()=>this.snapshot;
  /*
   * Điểm gọi chính gồm «this.listeners.forEach», «fn».
   * Nhận «value:Partial<Snapshot>» từ bên gọi.
   */
  private set(value:Partial<Snapshot>){this.snapshot={...this.snapshot,...value};this.listeners.forEach(fn=>fn());}
  start=()=>{this.active=true;}; stop=()=>{this.active=false;this.initialized=false;this.generation++;this.controllers.forEach(c=>c.abort());this.controllers.clear();this.viewingChanges.clear();this.viewingRequests.clear();this.snapshot={data:{},errors:{},loading:false,busy:false,mutationError:null,imageToken:null};};
  ensure=()=>{if(!this.initialized)void this.refresh();};
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «error instanceof HostError&&[401,403].includes(error.status)».
   * Nhận «error:unknown» từ bên gọi.
   * Điểm gọi chính gồm «includes», «this.controllers.forEach», «c.abort», «this.set», «this.unauthorized».
   */
  private handleUnauthorized(error:unknown){if(error instanceof HostError&&[401,403].includes(error.status)){this.generation++;this.controllers.forEach(c=>c.abort());this.set({data:{},imageToken:null,loading:false,busy:false});this.unauthorized();}}
  refresh=()=>{if(this.refreshPromise)return this.refreshPromise;const pending=this.refreshInternal();this.refreshPromise=pending;void pending.finally(()=>{if(this.refreshPromise===pending)this.refreshPromise=null;if(this.signalRefreshRequested){this.signalRefreshRequested=false;if(this.active)queueMicrotask(()=>{void this.refresh();});}});return pending;};
  private refreshInternal=async()=>{
    if(!this.enabled||!this.active||this.snapshot.loading||this.snapshot.busy)return;
    const version=this.generation, controller=new AbortController();this.controllers.add(controller);this.set({loading:true});
    try { const token=await tokenStore.get(); if(!this.active||version!==this.generation)return;if(!token)throw new HostError('Phiên đăng nhập đã hết hạn.',401);
      this.set({imageToken:token});
      await Promise.all(this.resources.map(async key=>{const revision=this.viewingRevision;try{let value=validateHostResource(key,await hostRequest<HostData[typeof key]>(hostPaths[key],token,controller.signal));if(this.active&&version===this.generation){if(key==='inbox')this.notificationPage=0;if(key==='viewings')value=this.mergeViewingRead(value as HostData['viewings'],revision);this.set({data:{...this.snapshot.data,[key]:value},errors:{...this.snapshot.errors,[key]:undefined}}); }}catch(error){if(this.active&&version===this.generation&&!controller.signal.aborted){this.handleUnauthorized(error);this.set({errors:{...this.snapshot.errors,[key]:error instanceof Error?error.message:'Không thể tải dữ liệu.'}});}}}));
    }catch(error){if(this.active&&version===this.generation){this.handleUnauthorized(error);this.set({errors:{dashboard:error instanceof Error?error.message:'Không thể tải dữ liệu.'}});}}
    finally{this.controllers.delete(controller);if(this.active&&version===this.generation){this.initialized=true;this.set({loading:false});}}
  };
  private viewingsController: AbortController | null = null;
  patchViewings=(updated:readonly HostViewing[])=>{
    if(!this.active||!updated.length)return;
    for(const row of updated)this.viewingChanges.set(row.bookingId,{revision:++this.viewingRevision,row});
    if(!this.snapshot.data.viewings)return;
    const byId=new Map(updated.map(item=>[item.bookingId,item]));
    const nextList=[...this.snapshot.data.viewings.viewings.map(item=>byId.get(item.bookingId)||item),...updated.filter(item=>!this.snapshot.data.viewings!.viewings.some(current=>current.bookingId===item.bookingId))];
    const nextDashboard=this.snapshot.data.dashboard?{...this.snapshot.data.dashboard,pendingViewingCount:nextList.filter(item=>item.status==='PENDING').length}:undefined;
    this.set({data:{...this.snapshot.data,viewings:{...this.snapshot.data.viewings,viewings:nextList},...(nextDashboard?{dashboard:nextDashboard}:{})}});
  };
  refreshViewing=async(id:number)=>{
    if(!this.enabled||!this.active||!Number.isSafeInteger(id)||id<1)return;
    const revision=(this.viewingRequests.get(id)||0)+1;this.viewingRequests.set(id,revision);
    const version=this.generation,controller=new AbortController();this.controllers.add(controller);
    try{const token=await tokenStore.get();if(!token||!this.active||version!==this.generation)return;const row=await hostRequest<HostViewing>(`/host/viewings/${id}`,token,controller.signal);if(!controller.signal.aborted&&this.active&&version===this.generation&&revision===this.viewingRequests.get(id))this.patchViewings([row]);}
    catch(error){if(!controller.signal.aborted)this.handleUnauthorized(error);}
    finally{this.controllers.delete(controller);}
  };
  refreshViewingsOnly=async(silent=false)=>{
    if(!this.enabled||!this.active)return;
    if(this.viewingsController){this.viewingsController.abort();this.controllers.delete(this.viewingsController);}
    const revision=this.viewingRevision,version=this.generation, controller=new AbortController();
    this.viewingsController=controller; this.controllers.add(controller);
    if(!silent&&!this.snapshot.loading)this.set({loading:true});
    try{
      const token=await tokenStore.get();
      if(!this.active||version!==this.generation||controller.signal.aborted)return;
      if(!token)throw new HostError('Phiên đăng nhập đã hết hạn.',401);
      const value=this.mergeViewingRead(validateHostResource('viewings',await hostRequest<HostData['viewings']>(hostPaths.viewings,token,controller.signal)),revision);
      if(!this.active||version!==this.generation||controller.signal.aborted)return;
      const nextDashboard=this.snapshot.data.dashboard?{...this.snapshot.data.dashboard,pendingViewingCount:value.viewings.filter(item=>item.status==='PENDING').length}:undefined;
      this.set({data:{...this.snapshot.data,viewings:value,...(nextDashboard?{dashboard:nextDashboard}:{})},errors:{...this.snapshot.errors,viewings:undefined}});
    }catch(error){
      if(this.active&&version===this.generation&&!controller.signal.aborted){
        this.handleUnauthorized(error);
        if(!silent)this.set({errors:{...this.snapshot.errors,viewings:error instanceof Error?error.message:'Không thể tải danh sách yêu cầu xem phòng.'}});
      }
    }finally{
      this.controllers.delete(controller);
      if(this.viewingsController===controller)this.viewingsController=null;
      if(!silent&&this.active&&version===this.generation)this.set({loading:false});
    }
  };
  loadNotifications=async()=>{
    if(!this.active||!this.enabled||this.snapshot.busy||this.snapshot.loading||!this.snapshot.data.inbox?.hasNext)return;
    const version=this.generation,c=new AbortController();this.controllers.add(c);this.set({busy:true});
    try{const token=await tokenStore.get();if(!this.active||version!==this.generation)return;const next=validateHostResource('inbox',await hostRequest<HostData['inbox']>(`/viewings/notifications?page=${this.notificationPage+1}`,token||'',c.signal));if(!this.active||version!==this.generation)return;this.notificationPage++;this.set({data:{...this.snapshot.data,inbox:{...next,items:[...new Map([...(this.snapshot.data.inbox?.items||[]),...next.items].map(item=>[item.notificationId,item])).values()]}},errors:{...this.snapshot.errors,inbox:undefined}});}
    catch(error){if(this.active&&version===this.generation){this.handleUnauthorized(error);this.set({errors:{...this.snapshot.errors,inbox:error instanceof Error?error.message:'Không thể tải thêm.'}});}}
    finally{this.controllers.delete(c);if(this.active&&version===this.generation)this.set({busy:false});}
  };
  mutate=async(path:string,body?:unknown,method='POST',expectedRoomStatus?:string|HostRoom,send?:(token:string,signal:AbortSignal)=>Promise<unknown>)=>{
    if(!this.active||!this.enabled||this.snapshot.busy)throw new HostError('Vui lòng chờ thao tác hiện tại.');
    const version=this.generation,c=new AbortController();let conflict=false;const timeout=setTimeout(()=>c.abort(),30000);this.controllers.add(c);this.set({busy:true,mutationError:null});
    try{const token=await tokenStore.get();if(!this.active||version!==this.generation)throw new HostError('Phiên đã thay đổi.');
      if(expectedRoomStatus&&method==='PUT'&&path.startsWith('/host/rooms/')){
        const latest=validateHostResource('rooms',await hostRequest<HostData['rooms']>('/host/rooms',token||'',c.signal));
        const original=(typeof expectedRoomStatus==='string'?body:expectedRoomStatus) as Record<string,unknown>,id=Number(path.split('/').pop()),current=latest.rooms.find(room=>room.roomId===id);
        const expected=typeof expectedRoomStatus==='string'?expectedRoomStatus:expectedRoomStatus.status;
        if(!current||current.status!==expected||['roomTypeId','roomNumber','floor','customPrice'].some(key=>(current as unknown as Record<string,unknown>)[key]!==original[key]))throw new HostError('Thông tin phòng đã thay đổi. Đã tải lại dữ liệu; hãy kiểm tra trước khi lưu lại.',409);
      }
      if(!this.active||version!==this.generation)throw new HostError('Phiên đã thay đổi.');
      if(send)await send(token||'',c.signal);else await hostRequest(path,token||'',c.signal,body,method);}
    catch(error){conflict=error instanceof HostError&&error.status===409;if(this.active&&version===this.generation){this.handleUnauthorized(error);this.set({mutationError:c.signal.aborted?'Thao tác chưa hoàn tất. Hãy tải lại để kiểm tra kết quả trước khi thử lại.':error instanceof Error?error.message:'Chưa thể lưu thay đổi.'});}throw error;}
    finally{clearTimeout(timeout);this.controllers.delete(c);if(this.active&&version===this.generation){this.set({busy:false});if(conflict)await this.refresh();}}
    if(this.active&&version===this.generation){await this.refreshPromise;await this.refresh();}
  };
}
const Context=createContext<HostStore|null>(null);
/*
 * Điểm gọi chính gồm «useAuth», «store.start».
 * Nhận «{children}:PropsWithChildren» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [key,allowed,retry]», «useEffect [store]».
 * Trả về cây giao diện cho React render.
 */
export function HostProvider({children}:PropsWithChildren){const {user,retry}=useAuth(); const key=user?.userId; const allowed=user?.role==='ROOM_HOST';/* Xử lý «store» trong phạm vi chủ trọ. */ const store=useMemo(()=>new HostStore(allowed,()=>{void retry();},key),[key,allowed,retry]);useEffect(()=>{store.start();return store.stop;},[store]);return <Context.Provider value={store}>{children}</Context.Provider>;}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «path.endsWith('/host/viewing')», «path.endsWith('/host/viewings')», «path.endsWith('/host/notifications')».
 * Nhận «path:string» từ bên gọi.
 * Điểm gọi chính gồm «path.endsWith», «test».
 * Điểm gọi trong mã gồm «useHost».
 * H04984 được tham chiếu từ useHost.
 */
function screenResources(path:string):HostResource[]{
  if(path.endsWith('/host/viewing'))return ['viewings','properties'];
  if(path.endsWith('/host/viewings'))return ['viewings'];
  if(path.endsWith('/host/notifications'))return ['inbox'];
  if(/\/host\/(room|rooms|room-type|room-type-detail|room-setup)$/.test(path))return ['rooms','roomTypes'];
  if(/\/host\/(properties|property|property-management|property-change|property-registration)$/.test(path))return ['properties','dashboard'];
  if(/\/host\/(utilities|billing|bill-detail|contract.*)$/.test(path))return ['properties','rooms','roomTypes'];
  return ['dashboard','properties','rooms','viewings','inbox'];
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!store», «allowed», «/\/host\/viewings?$/.test(path)».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [allowed,store,key]».
 * Điểm gọi chính gồm «useContext», «useSyncExternalStore», «useAuth», «usePathname», «screenResources», «store.select».
 * Xử lý lỗi qua «Error».
 * H04985 được tham chiếu từ BillDetailScreen, HostBillingScreen.
 */
export function useHost(){
  /* Nhận «store» từ «Context». */
  const store=useContext(Context);if(!store)throw new Error('HostProvider missing');
  const snapshot=useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot);
  const {user}=useAuth();const path=usePathname(),key=JSON.stringify(screenResources(path)),allowed=user?.role==='ROOM_HOST';
  /* Hiệu ứng liên quan đến «store.select», «JSON.parse» khi phụ thuộc thay đổi, gồm «allowed», «store», «key». */
  useEffect(()=>{if(allowed)void store.select(JSON.parse(key));},[allowed,store,key]);
  useRealtimeResource(['room.*','contract.*','property.*','sheet.*','host.*','notification.*','invoice.*','utility.*'],event=>{
    if(/\/host\/viewings?$/.test(path))return; // The screen applies booking pushes to a single item.
    if(event.type==='foreground'||event.type.startsWith('notification.')&&key.includes('inbox')||event.type.startsWith('room.')&&key.includes('rooms')||event.type.startsWith('property.')&&key.includes('properties')||event.type.startsWith('host.')&&key.includes('dashboard'))store.refreshFromSignal(event);
  },allowed);
  return {...snapshot,store,allowed};
}




