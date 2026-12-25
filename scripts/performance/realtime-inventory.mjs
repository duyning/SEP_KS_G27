/*
 * Module Thông báo và realtime · Cấu hình và vận hành.
 * Cung cấp các định danh và thao tác dùng cho cập nhật thời gian thực.
 * Phụ thuộc nội bộ gồm «screens.js».
 * Điểm đọc đầu tiên gồm «files», «csv».
 * realtime-inventory.mjs · F01247 · docs/modules/M10.md.
 */
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import path from 'node:path';
import {screens} from '../../frontend/src/routing/screens.js';
const root=process.cwd();
const phase=process.argv.includes('--after')?'after':'before';
const output=path.join(root,'docs/performance');await mkdir(output,{recursive:true});
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «entry.isDirectory()».
 * Nhận «dir» từ bên gọi.
 * Điểm gọi chính gồm «readdir», «path.join», «entry.isDirectory», «result.push», «files».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
async function files(dir){const result=[];for(const entry of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())result.push(...await files(file));else result.push(file);}return result;}
/*
 * Điểm gọi chính gồm «join», «rows.map», «row.map», «replaceAll», «String».
 * Nhận «rows» từ bên gọi.
 */
const csv=rows=>rows.map(row=>row.map(value=>'"'+String(value??'NOT_MEASURED').replaceAll('"','""')+'"').join(',')).join('\n')+'\n';
const mobileRoutes=(await files(path.join(root,'mobile/src/app'))).filter(file=>/\.[jt]sx?$/.test(file));
const routes=[...screens.map(screen=>['web',screen.path,screen.title,screen.portal,screen.source??'runtime route',null,null,'Browser route request capture NOT_MEASURED']),
 ['web','/viewing/:houseId','QR viewing and deposit','public','frontend/src/pages/public/RoomDepositPage.jsx',null,null,'Browser route request capture NOT_MEASURED'],
 ...mobileRoutes.map(file=>['mobile',path.relative(path.join(root,'mobile/src/app'),file).replaceAll('\\','/').replace(/\.[jt]sx?$/,''),path.basename(file),'see route access checks',path.relative(root,file).replaceAll('\\','/'),null,null,'Device route request capture NOT_MEASURED'])];
await writeFile(path.join(output,`screen-requests-${phase}.csv`),csv([['platform','route','screen','portal','source','requests_on_open','data_requests_during_5min_idle','measurement_status'],...routes]));
const timers=[];
for(const dir of ['frontend/src','mobile/src'])for(const file of await files(path.join(root,dir))){if(!/\.[jt]sx?$/.test(file))continue;const source=await readFile(file,'utf8');const relative=path.relative(root,file).replaceAll('\\','/');for(const [line,text] of source.split(/\r?\n/).entries())if(/\b(setInterval|setTimeout|refetchInterval|useInterval|AppState)\b/.test(text))timers.push([relative,line+1,text.trim()]);}
await writeFile(path.join(output,`timer-calls-${phase}.csv`),csv([['source','line','expression'],...timers]));
const jobs=[];for(const file of await files(path.join(root,'src/main/java'))){if(!file.endsWith('.java'))continue;const lines=(await readFile(file,'utf8')).split(/\r?\n/);for(const [line,text] of lines.entries())if(text.includes('@Scheduled'))jobs.push([path.relative(root,file).replaceAll('\\','/'),line+1,lines.slice(line,line+4).join(' ').trim()]);}
await writeFile(path.join(output,`scheduled-jobs-${phase}.csv`),csv([['source','line','schedule_and_handler'],...jobs]));
console.log(`Recorded ${routes.length} routes, ${timers.length} timer/AppState lines, ${jobs.length} scheduled declarations. Counts are source inventory, not runtime traffic estimates.`);
