/*
 * Module Hợp đồng, thuê phòng và định danh · Web React.
 * Cung cấp các thao tác thuê phòng · hợp đồng · quét tài liệu cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «rental-contracts.js».
 * Được tham chiếu từ «ExternalContractWizard.jsx», «RentalContractScanPanel.jsx», «RoomContractsPanel.jsx», «rental-contract-scan.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «isSupportedScanFile», «formatFileSize», «validateScanQueue», «mergeFileQueue», «moveFileInQueue», «removeFileFromQueue», «hasUncertainMarker».
 * rental-contract-scan.js · F00599 · docs/modules/M03.md.
 */
import {rentalContractsApi} from './rental-contracts.js';

const PARALLEL_PAGE_SCANS=2;

export const DOCX_MIME='application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export const SCAN_LIMITS={
  maxFiles:5,
  maxFileBytes:5*1024*1024,
  maxTotalBytes:10*1024*1024,
  maxTotalPages:20,
  allowedTypes:['image/jpeg','image/png','application/pdf',DOCX_MIME],
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!file», «SCAN_LIMITS.allowedTypes.includes(file.type)».
 * Nhận «file» · tệp từ bên gọi.
 * Điểm gọi chính gồm «SCAN_LIMITS.allowedTypes.includes», «endsWith», «file.name.toLowerCase».
 * Điểm gọi trong mã gồm «validateScanQueue».
 * H03073 được tham chiếu từ validateScanQueue.
 */
export function isSupportedScanFile(file){
  if(!file)return false;
  if(SCAN_LIMITS.allowedTypes.includes(file.type))return true;
  return typeof file.name==='string'&&file.name.toLowerCase().endsWith('.docx');
}

export const SCAN_STEPS=[
  {id:1,key:'select',label:'Chọn tệp'},
  {id:2,key:'verify',label:'Đối chiếu'},
  {id:3,key:'apply',label:'Áp dụng'},
];

export const PAGE_STATUS_META={
  readable:{label:'Đọc rõ',tone:'ok'},
  needs_review:{label:'Cần đối chiếu',tone:'warn'},
  blank:{label:'Trang trống',tone:'muted'},
  unreadable:{label:'Không đọc được',tone:'error'},
};

const UNCERTAIN_MARKER_RE=/⟦KHÔNG ĐỌC RÕ:([^⟧]+)⟧/g;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isFinite(bytes)||bytes<=0», «bytes>=1024*1024».
 * Nhận «bytes» từ bên gọi.
 * Điểm gọi chính gồm «replace», «toFixed».
 * Điểm gọi trong mã gồm «validateScanQueue».
 * H03074 được tham chiếu từ ExternalContractWizard, RentalContractScanPanel.
 */
export function formatFileSize(bytes){
  if(!Number.isFinite(bytes)||bytes<=0)return '0 KB';
  if(bytes>=1024*1024)return `${(bytes/(1024*1024)).toFixed(2).replace('.',',')} MB`;
  return `${Math.max(1,Math.round(bytes/1024))} KB`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Array.isArray(files)||files.length===0», «files.length>SCAN_LIMITS.maxFiles», «!isSupportedScanFile(f)».
 * Nhận «files» · các tệp từ bên gọi.
 * Điểm gọi chính gồm «isSupportedScanFile», «formatFileSize», «files.reduce».
 * Điểm gọi trong mã gồm «mergeFileQueue».
 * H03075 được tham chiếu từ handleReplaceFile, runVlmScan.
 */
export function validateScanQueue(files){
  if(!Array.isArray(files)||files.length===0){
    return 'Chọn từ 1 đến 5 ảnh JPG/PNG, PDF hoặc Word (.docx) theo đúng thứ tự trang.';
  }
  if(files.length>SCAN_LIMITS.maxFiles){
    return `Chỉ hỗ trợ tối đa ${SCAN_LIMITS.maxFiles} tệp (đang có ${files.length} tệp). Vui lòng gỡ bớt tệp thay vì bỏ bớt tự động.`;
  }
  for(const f of files){
    if(!isSupportedScanFile(f)){
      return `Tệp "${f.name}" không đúng định dạng. Chỉ hỗ trợ JPG, PNG, PDF hoặc Word (.docx).`;
    }
    if(!f.size||f.size>SCAN_LIMITS.maxFileBytes){
      return `Tệp "${f.name}" vượt quá giới hạn 5 MB mỗi tệp (${formatFileSize(f.size)}).`;
    }
  }
  const total=files.reduce((sum,f)=>sum+f.size,0);
  if(total>SCAN_LIMITS.maxTotalBytes){
    return `Tổng dung lượng ${formatFileSize(total)} vượt quá giới hạn 10 MB. Vui lòng gỡ bớt hoặc giảm dung lượng tệp.`;
  }
  return '';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(existingFiles)», «Array.isArray(incomingFiles)», «!incoming.length».
 * Nhận «existingFiles», «incomingFiles» từ bên gọi.
 * Điểm gọi chính gồm «validateScanQueue».
 */
/**
 * Adds newly chosen/dropped files to the queue without ever silently dropping files when limits are exceeded.
 */
export function mergeFileQueue(existingFiles,incomingFiles){
  const current=Array.isArray(existingFiles)?existingFiles:[];
  const incoming=Array.isArray(incomingFiles)?incomingFiles:[];
  if(!incoming.length)return {files:current,error:''};
  const combined=[...current,...incoming];
  const error=validateScanQueue(combined);
  if(error){
    return {files:current,error};
  }
  return {files:combined,error:''};
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «index<0||target<0||index>=files.length||target>=files.length».
 * Nhận «files» · các tệp, «index», «delta» từ bên gọi.
 * Điểm gọi chính gồm «next.splice».
 * H03077 được tham chiếu từ handleMoveFile.
 */
export function moveFileInQueue(files,index,delta){
  const target=index+delta;
  if(index<0||target<0||index>=files.length||target>=files.length)return files;
  const next=[...files];
  const [moved]=next.splice(index,1);
  next.splice(target,0,moved);
  return next;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «index<0||index>=files.length».
 * Nhận «files» · các tệp, «index» từ bên gọi.
 * Điểm gọi chính gồm «files.filter».
 * H03078 được tham chiếu từ handleRemoveFile.
 */
export function removeFileFromQueue(files,index){
  if(index<0||index>=files.length)return files;
  return files.filter((_,i)=>i!==index);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof text!=='string'||!code».
 * Nhận «text», «code» · mã từ bên gọi.
 * Điểm gọi chính gồm «text.includes».
 * Điểm gọi trong mã gồm «updatePageText», «resolveUncertainSpan».
 * H03079 được tham chiếu từ RentalContractScanPanel, updatePageText.
 */
export function hasUncertainMarker(text,code){
  if(typeof text!=='string'||!code)return false;
  return text.includes(`⟦KHÔNG ĐỌC RÕ:${code}⟧`);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof text!=='string'||!text», «code&&!found.includes(code)».
 * Nhận «text» từ bên gọi.
 * Điểm gọi chính gồm «re.exec», «trim», «found.includes», «found.push».
 * Điểm gọi trong mã gồm «canConfirmPage».
 * H03080 được tham chiếu từ canConfirmPage.
 */
export function listPresentUncertainCodes(text){
  if(typeof text!=='string'||!text)return [];
  const found=[];
  let match;
  const re=new RegExp(UNCERTAIN_MARKER_RE.source,'g');
  while((match=re.exec(text))!==null){
    const code=(match[1]||'').trim();
    if(code&&!found.includes(code))found.push(code);
  }
  return found;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof apiPage.text==='string'», «Array.isArray(apiPage.uncertainSpans)», «Number.isInteger(apiPage.fileIndex)».
 * Nhận «apiPage» từ bên gọi.
 * Điểm gọi chính gồm «spans.map».
 * Điểm gọi trong mã gồm «scanNextPages», «replaceSinglePage».
 * H03081 được tham chiếu từ startScan, scanNextPages.
 */
export function createPageState(apiPage){
  const text=typeof apiPage.text==='string'?apiPage.text:'';
  const spans=Array.isArray(apiPage.uncertainSpans)?apiPage.uncertainSpans:[];
  return {
    pageId:apiPage.pageId,
    fileId:apiPage.fileId||'',
    fileIndex:Number.isInteger(apiPage.fileIndex)?apiPage.fileIndex:0,
    fileName:apiPage.fileName||'',
    sourcePageIndex:Number.isInteger(apiPage.sourcePageIndex)?apiPage.sourcePageIndex:1,
    pageNumber:Number.isInteger(apiPage.pageNumber)?apiPage.pageNumber:1,
    totalPages:Number.isInteger(apiPage.totalPages)?apiPage.totalPages:1,
    extractionMethod:apiPage.extractionMethod||'GEMINI_OCR',
    pageStatus:apiPage.pageStatus||'readable',
    originalText:text,
    editedText:text,
    uncertainSpans:spans.map(span=>({
      code:span.code,
      line:span.line||1,
      reason:span.reason||'Ký tự chưa đọc rõ',
      resolved:false,
    })),
    reviewReminders:Array.isArray(apiPage.reviewReminders)?apiPage.reviewReminders:[],
    previewDataUrl:apiPage.previewDataUrl||'',
    error:apiPage.error||'',
    confirmed:false,
    rescanning:false,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «photoOnly», «provider==='HH Tech'».
 * Nhận «roomId» · phòng cần xử lý, «files» · các tệp, «{signal,provider,onProgress}» từ bên gọi.
 * Điểm gọi chính gồm «files.every», «files.map», «rentalContractsApi.inspectScan», «signal.throwIfAborted», «onProgress», «Promise.all».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H03082 được tham chiếu từ runVlmScan.
 */
export async function scanExternalContractPages(roomId,files,{signal,provider,onProgress}){
  const photoOnly=files.every(file=>file.type==='image/jpeg'||file.type==='image/png');
  const manifest=photoOnly
    ?{totalPages:files.length,pages:files.map((file,fileIndex)=>{
      const fileId=`F${fileIndex+1}`;
      return {fileId,pageId:`${fileId}-P1`,fileIndex,fileName:file.name,sourcePageIndex:1,
        pageNumber:fileIndex+1,totalPages:files.length};
    })}
    :await rentalContractsApi.inspectScan(roomId,files,signal);
  signal.throwIfAborted();

  const pages=new Array(manifest.pages.length);
  const extractionMethod=provider==='HH Tech'?'HHTECH_OCR':'GEMINI_OCR';
  let next=0;
  let completed=0;
  onProgress(completed,manifest.totalPages);
  /*
   * Điểm gọi chính gồm «signal.throwIfAborted», «rentalContractsApi.scanPage», «createPageState», «onProgress».
   * Xử lý lỗi qua «error».
   */
  async function scanNextPages(){
    while(next<manifest.pages.length){
      signal.throwIfAborted();
      const index=next++;
      const meta=manifest.pages[index];
      try{
        const result=await rentalContractsApi.scanPage(roomId,meta,files[meta.fileIndex],signal);
        signal.throwIfAborted();
        pages[index]=createPageState(result);
      }catch(error){
        signal.throwIfAborted();
        pages[index]=createPageState({...meta,extractionMethod,pageStatus:'unreadable',
          error:error.message||'Chưa đọc được trang này.'});
      }
      onProgress(++completed,manifest.totalPages);
    }
  }
  await Promise.all(Array.from({length:Math.min(PARALLEL_PAGE_SCANS,pages.length)},scanNextPages));
  return pages;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof nextText==='string'», «hasUncertainMarker(safeText,span.code)».
 * Nhận «page» · trang kết quả, «nextText» từ bên gọi.
 * Điểm gọi chính gồm «page.uncertainSpans.map», «hasUncertainMarker».
 */
/**
 * Updates user-edited text for a single page without mutating originalText.
 * Always revokes page confirmation on edit.
 * NEVER auto-resolves uncertain spans simply because the user deleted marker text!
 */
export function updatePageText(page,nextText){
  const safeText=typeof nextText==='string'?nextText:'';
  const nextSpans=page.uncertainSpans.map(span=>({
    ...span,
    // If user re-introduces the marker, force unresolved; if they deleted it, keep current resolved state (do NOT auto-resolve!).
    resolved:hasUncertainMarker(safeText,span.code)?false:span.resolved,
  }));
  return {
    ...page,
    editedText:safeText,
    uncertainSpans:nextSpans,
    confirmed:false,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «hasUncertainMarker(page.editedText,code)», «span.code===code».
 * Nhận «page» · trang kết quả, «code» · mã từ bên gọi.
 * Điểm gọi chính gồm «hasUncertainMarker», «page.uncertainSpans.map».
 */
/**
 * Explicit user resolution for a flagged uncertain span.
 * Blocks resolving while the marker placeholder is still present in editedText.
 */
export function resolveUncertainSpan(page,code){
  if(hasUncertainMarker(page.editedText,code)){
    return {
      page,
      error:`Vẫn còn ký hiệu ⟦KHÔNG ĐỌC RÕ:${code}⟧ trong văn bản. Hãy đối chiếu ảnh gốc và thay thế ký hiệu đó trước khi xác nhận đã xử lý.`,
    };
  }
  return {
    page:{
      ...page,
      uncertainSpans:page.uncertainSpans.map(span=>span.code===code?{...span,resolved:true}:span),
      confirmed:false,
    },
    error:'',
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!page», «page.rescanning», «page.error||page.pageStatus==='unreadable'».
 * Nhận «page» · trang kết quả từ bên gọi.
 * Điểm gọi chính gồm «page.uncertainSpans.filter», «join», «unresolvedSpans.map», «listPresentUncertainCodes», «remainingMarkers.join».
 * Điểm gọi trong mã gồm «setPageConfirmed».
 * H03086 được tham chiếu từ RentalContractScanPanel, setPageConfirmed.
 */
export function canConfirmPage(page){
  if(!page)return {ok:false,reason:'Không tìm thấy trang.'};
  if(page.rescanning)return {ok:false,reason:'Trang đang được quét lại.'};
  if(page.error||page.pageStatus==='unreadable'){
    return {ok:false,reason:'Trang đang lỗi hoặc không đọc được. Hãy quét lại hoặc thay ảnh rõ hơn cho trang này.'};
  }
  const unresolvedSpans=page.uncertainSpans.filter(span=>!span.resolved);
  if(unresolvedSpans.length>0){
    return {
      ok:false,
      reason:`Còn ${unresolvedSpans.length} vị trí chưa đọc rõ cần xử lý và đánh dấu đã đối chiếu (${unresolvedSpans.map(s=>s.code).join(', ')}).`,
    };
  }
  const remainingMarkers=listPresentUncertainCodes(page.editedText);
  if(remainingMarkers.length>0){
    return {
      ok:false,
      reason:`Văn bản vẫn còn ký hiệu chưa thay thế: ${remainingMarkers.join(', ')}.`,
    };
  }
  return {ok:true,reason:''};
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!confirmed», «!check.ok».
 * Nhận «page» · trang kết quả, «confirmed» từ bên gọi.
 * Điểm gọi chính gồm «canConfirmPage».
 * H03087 được tham chiếu từ handleToggleConfirmPage.
 */
export function setPageConfirmed(page,confirmed){
  if(!confirmed)return {page:{...page,confirmed:false},error:''};
  const check=canConfirmPage(page);
  if(!check.ok)return {page,error:check.reason};
  return {page:{...page,confirmed:true},error:''};
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «page.pageId!==pageId».
 * Nhận «pages», «pageId», «freshApiPage» từ bên gọi.
 * Điểm gọi chính gồm «pages.map», «createPageState».
 */
/**
 * Replaces ONLY the matching page after single-page rescan or image replacement,
 * leaving every other page's editedText, span resolutions, and confirmation intact.
 */
export function replaceSinglePage(pages,pageId,freshApiPage){
  return pages.map(page=>{
    if(page.pageId!==pageId)return page;
    return createPageState({
      ...freshApiPage,
      pageId:page.pageId,
      fileId:page.fileId,
      fileIndex:page.fileIndex,
      pageNumber:page.pageNumber,
      totalPages:page.totalPages,
    });
  });
}

/*
 * Điểm gọi chính gồm «join», «map», «filter», «sort».
 * Nhận «pages» từ bên gọi.
 * H03089 được tham chiếu từ runVlmScan, rescanSinglePage.
 */
export function buildFullTranscript(pages){
  return [...pages]
    .sort((a,b)=>a.pageNumber-b.pageNumber)
    .filter(p=>p.pageStatus!=='blank'&&p.editedText.length>0)
    .map(p=>p.editedText)
    .join('\n\n');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «page.pageStatus==='blank'||!page.editedText.length», «!part.length».
 * Nhận «pages» từ bên gọi.
 * Điểm gọi chính gồm «sort», «page.editedText.split», «parts.forEach», «segments.push».
 */
/**
 * Extracts original paragraphs per non-blank page for selective application without altering any character.
 */
export function extractSelectableSegments(pages){
  const segments=[];
  const ordered=[...pages].sort((a,b)=>a.pageNumber-b.pageNumber);
  for(const page of ordered){
    if(page.pageStatus==='blank'||!page.editedText.length)continue;
    const parts=page.editedText.split(/\n{2,}/);
    parts.forEach((part,idx)=>{
      if(!part.length)return;
      segments.push({
        id:`${page.pageId}-S${idx+1}`,
        pageId:page.pageId,
        pageNumber:page.pageNumber,
        fileName:page.fileName,
        text:part,
      });
    });
  }
  return segments;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «selectedIds instanceof Set».
 * Nhận «segments», «selectedIds» từ bên gọi.
 * Điểm gọi chính gồm «join», «map», «segments.filter», «allowed.has».
 * H03091 được tham chiếu từ RentalContractScanPanel.
 */
export function assembleSelectedSegments(segments,selectedIds){
  const allowed=selectedIds instanceof Set?selectedIds:new Set(selectedIds);
  return segments
    .filter(seg=>allowed.has(seg.id))
    .map(seg=>seg.text)
    .join('\n\n');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof text!=='string'||!text.length», «token», «tokenIdx>=0».
 * Nhận «text», «oneBasedLine», «token=…» từ bên gọi.
 * Điểm gọi chính gồm «text.indexOf», «text.split», «Number».
 * H03092 được tham chiếu từ jumpToToken.
 */
export function findLineSelectionRange(text,oneBasedLine,token=''){
  if(typeof text!=='string'||!text.length)return {start:0,end:0};
  if(token){
    const tokenIdx=text.indexOf(token);
    if(tokenIdx>=0)return {start:tokenIdx,end:tokenIdx+token.length};
  }
  const lines=text.split('\n');
  const clamped=Math.max(1,Math.min(lines.length,Number(oneBasedLine)||1));
  let offset=0;
  for(let i=0;i<clamped-1;i++){
    offset+=lines[i].length+1;
  }
  return {start:offset,end:offset+lines[clamped-1].length};
}
