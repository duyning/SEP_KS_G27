import { request } from './auth.js';
const basePath='/api/notifications';
const changed=value=>{if(typeof window!=='undefined')window.dispatchEvent(new Event('hlrcs:notifications'));return value;};
export const noticesApi={
 counts:signal=>request('/counts',{basePath,signal}),
 feed:(filters={},signal)=>request('?'+new URLSearchParams(filters),{basePath,signal}),
 read:id=>request(`/${id}/read`,{basePath,method:'PUT'}).then(changed),
 readAll:()=>request('/read-all',{basePath,method:'PUT'}).then(changed),
 viewing:(id,signal)=>request(`/${id}/viewing`,{basePath,signal}),
};
