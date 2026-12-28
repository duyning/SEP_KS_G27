/*
 * Module Hợp đồng, thuê phòng và định danh · Web React.
 * Cung cấp thành phần giao diện xử lý thuê phòng · hợp đồng · quét tài liệu.
 * Phụ thuộc nội bộ gồm «MotionUI.jsx», «rental-contract-scan.js», «rental-contracts.js».
 * Được tham chiếu từ «RentalContractEditor.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RentalContractScanPanel», «activePage», «totalBytes», «confirmedCount», «fullTranscript», «segments», «patchSession».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RentalContractScanPanel.jsx · F00218 · docs/modules/M03.md. Các thao tác có thể đi qua A00302, A00303.
 */
import {useEffect,useMemo,useRef,useState} from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  RefreshCw,
  RotateCcw,
  ScanLine,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {MotionButton} from './motion/MotionUI.jsx';
import {rentalContractsApi} from '../services/rental-contracts.js';
import {
  PAGE_STATUS_META,
  SCAN_LIMITS,
  SCAN_STEPS,
  assembleSelectedSegments,
  buildFullTranscript,
  canConfirmPage,
  createPageState,
  extractSelectableSegments,
  findLineSelectionRange,
  formatFileSize,
  hasUncertainMarker,
  mergeFileQueue,
  moveFileInQueue,
  removeFileFromQueue,
  replaceSinglePage,
  resolveUncertainSpan,
  setPageConfirmed,
  updatePageText,
  validateScanQueue,
} from '../services/rental-contract-scan.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «scanStep===3&&segments.length>0», «prev&&prev.size>0», «valid.size>0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [pages,activePageId]», «useMemo [files]», «useMemo [pages]».
 * Điểm gọi chính gồm «useState», «useRef», «Boolean», «pages.find», «pages.some», «files.reduce».
 * Các lời gọi cập nhật gồm «setSpanError», «setConfirmError», «setShowOriginalOcr», «setPendingRescanId», «setSelectedSegIds».
 * Trả về cây giao diện cho React render.
 */
export default function RentalContractScanPanel({
  roomId,
  roomNumber,
  currentTerms='',
  scanAvailable=false,
  scanProvider='Gemini',
  session,
  onSessionChange,
  onApply,
  onWorkingChange,
  onVerifyActiveChange,
}){
  /* Trạng thái «dragging» được cập nhật qua «setDragging». */
  const [dragging,setDragging]=useState(false);
  /* Trạng thái «queueError» được cập nhật qua «setQueueError». K00644 · Nơi đặt lại gồm handleIncomingFiles, handleMoveFile, handleRemoveFile. */
  const [queueError,setQueueError]=useState('');
  /* Trạng thái «scanError» được cập nhật qua «setScanError». K00645 · Nơi đặt lại gồm handleIncomingFiles, startScan. */
  const [scanError,setScanError]=useState('');
  /* Trạng thái «progress» được cập nhật qua «setProgress». K00646 · Nơi đặt lại gồm startScan. */
  const [progress,setProgress]=useState(null); // { phase, current, total, label }
  /* Trạng thái «zoom» được cập nhật qua «setZoom». K00647 · Nơi đặt lại gồm startScan. */
  const [zoom,setZoom]=useState(100);
  /* Trạng thái «mobilePane» được cập nhật qua «setMobilePane». K00648 · Nơi đặt lại gồm startScan, jumpToToken. */
  const [mobilePane,setMobilePane]=useState('image'); // 'image' | 'text'
  /* Trạng thái «showOriginalOcr» được cập nhật qua «setShowOriginalOcr» trong «RentalContractScanPanel». */
  const [showOriginalOcr,setShowOriginalOcr]=useState(false);
  /* Trạng thái «spanError» được cập nhật qua «setSpanError» trong «RentalContractScanPanel». K00650 · Nơi đặt lại gồm executeSinglePageScan, handleTextEdit, handleResolveSpan. */
  const [spanError,setSpanError]=useState('');
  /* Trạng thái «confirmError» được cập nhật qua «setConfirmError» trong «RentalContractScanPanel». K00651 · Nơi đặt lại gồm executeSinglePageScan, handleReplacePageFile, handleTextEdit. */
  const [confirmError,setConfirmError]=useState('');
  /* Trạng thái «pendingRescanId» được cập nhật qua «setPendingRescanId» trong «RentalContractScanPanel». K00652 · Nơi đặt lại gồm executeSinglePageScan, requestRescanActivePage. */
  const [pendingRescanId,setPendingRescanId]=useState(null);
  /* Trạng thái «applyMode» được cập nhật qua «setApplyMode». */
  const [applyMode,setApplyMode]=useState('all'); // 'all' | 'segments'
  /* Trạng thái «selectedSegIds» được cập nhật qua «setSelectedSegIds» trong «RentalContractScanPanel». K00654 · Nơi đặt lại gồm toggleSegment. */
  const [selectedSegIds,setSelectedSegIds]=useState(null);
  /* Trạng thái «confirmOverwrite» được cập nhật qua «setConfirmOverwrite». K00655 · Nơi đặt lại gồm startScan, toggleSegment, handleApplyClick. */
  const [confirmOverwrite,setConfirmOverwrite]=useState(false);

  /* Giữ «fileInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const fileInputRef=useRef(null);
  /* Giữ «replaceInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const replaceInputRef=useRef(null);
  /* Giữ «textareaRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const textareaRef=useRef(null);
  /* Giữ «abortRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const abortRef=useRef(null);

  const scanStep=session?.step||1;
  const files=session?.files||[];
  const consent=Boolean(session?.consent);
  const pages=session?.pages||[];
  const activePageId=session?.activePageId||(pages[0]?.pageId||null);

  /* Tính lại «activePage» khi phụ thuộc thay đổi, gồm «pages», «activePageId». */
  /* Điểm gọi chính gồm «pages.find». */
  const activePage=useMemo(
    ()=>pages.find(p=>p.pageId===activePageId)||pages[0]||null,
    [pages,activePageId]
  );

  const busy=Boolean(progress)||pages.some(p=>p.rescanning);
  /* Tính lại «totalBytes» khi phụ thuộc thay đổi, gồm «files». */
  /* Điểm gọi chính gồm «files.reduce». */
  const totalBytes=useMemo(()=>files.reduce((sum,f)=>sum+f.size,0),[files]);
  /* Tính lại «confirmedCount» khi phụ thuộc thay đổi, gồm «pages». */
  /* Điểm gọi chính gồm «pages.filter». */
  const confirmedCount=useMemo(()=>pages.filter(p=>p.confirmed).length,[pages]);
  const allPagesConfirmed=pages.length>0&&confirmedCount===pages.length;

  /* Tính lại «fullTranscript» khi phụ thuộc thay đổi, gồm «pages». */
  /* Điểm gọi chính gồm «buildFullTranscript». */
  const fullTranscript=useMemo(()=>buildFullTranscript(pages),[pages]);
  /* Tính lại «segments» khi phụ thuộc thay đổi, gồm «pages». */
  /* Điểm gọi chính gồm «extractSelectableSegments». */
  const segments=useMemo(()=>extractSelectableSegments(pages),[pages]);

  useEffect(()=>{
    onVerifyActiveChange?.(scanStep===2&&pages.length>0);
    return()=>onVerifyActiveChange?.(false);
  },[scanStep,pages.length,onVerifyActiveChange]);

  useEffect(()=>()=>{
    abortRef.current?.abort();
  },[]);

  /* Hiệu ứng liên quan đến «setSpanError», «setConfirmError», «setShowOriginalOcr» khi phụ thuộc thay đổi, gồm «activePageId». */
  useEffect(()=>{
    setSpanError('');
    setConfirmError('');
    setShowOriginalOcr(false);
    setPendingRescanId(null);
  },[activePageId]);

  /* Hiệu ứng liên quan đến «setSelectedSegIds», «filter», «segments.some» khi phụ thuộc thay đổi, gồm «scanStep», «segments». */
  useEffect(()=>{
    if(scanStep===3&&segments.length>0){
      setSelectedSegIds(prev=>{
        if(prev&&prev.size>0){
          const valid=new Set([...prev].filter(id=>segments.some(s=>s.id===id)));
          if(valid.size>0)return valid;
        }
        return new Set(segments.map(s=>s.id));
      });
    }
  },[scanStep,segments]);

  /*
   * Điểm gọi chính gồm «onSessionChange».
   * Nhận «patch» từ bên gọi.
   * Điểm gọi trong mã gồm «handleIncomingFiles», «handleMoveFile», «handleRemoveFile».
   * H00776 nhận thao tác từ E00589, E00598, E00600.
   */
  const patchSession=patch=>{
    onSessionChange?.(prev=>({...prev,...patch}));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!list.length», «!error».
   * Nhận «incoming» từ bên gọi.
   * Điểm gọi chính gồm «mergeFileQueue», «patchSession».
   * Các lời gọi cập nhật gồm «setQueueError», «setScanError».
   * H00777 nhận thao tác từ E00592, E00593.
   */
  const handleIncomingFiles=incoming=>{
    const list=Array.from(incoming||[]);
    if(!list.length)return;
    const {files:nextFiles,error}=mergeFileQueue(files,list);
    setQueueError(error);
    if(!error){
      setScanError('');
      patchSession({files:nextFiles});
    }
  };

  /*
   * Điểm gọi chính gồm «patchSession», «moveFileInQueue».
   * Nhận «index», «delta» từ bên gọi.
   * Các lời gọi cập nhật gồm «setQueueError».
   * H00778 nhận thao tác từ E00595, E00596.
   */
  const handleMoveFile=(index,delta)=>{
    setQueueError('');
    patchSession({files:moveFileInQueue(files,index,delta)});
  };

  /*
   * Điểm gọi chính gồm «patchSession», «removeFileFromQueue».
   * Nhận «index» từ bên gọi.
   * Các lời gọi cập nhật gồm «setQueueError».
   * H00779 nhận thao tác từ E00597.
   */
  const handleRemoveFile=index=>{
    setQueueError('');
    patchSession({files:removeFileFromQueue(files,index)});
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «invalid», «!consent», «controller.signal.aborted».
   * Điểm gọi chính gồm «validateScanQueue», «onWorkingChange», «rentalContractsApi.inspectScan», «rentalContractsApi.scanPage», «scannedPages.push», «createPageState».
   * Các lời gọi cập nhật gồm «setQueueError», «setScanError», «setConfirmOverwrite», «setProgress», «setZoom», «setMobilePane».
   * Xử lý lỗi qua «err».
   * H00780 nhận thao tác từ E00599.
   */
  const startScan=async()=>{
    const invalid=validateScanQueue(files);
    if(invalid){setQueueError(invalid);return;}
    if(!consent){
      setScanError(`Vui lòng đánh dấu đồng ý gửi tài liệu tới ${scanProvider} trước khi bắt đầu quét.`);
      return;
    }
    const controller=new AbortController();
    abortRef.current=controller;
    setQueueError('');
    setScanError('');
    setConfirmOverwrite(false);
    onWorkingChange?.(true);
    setProgress({phase:'inspect',current:0,total:0,label:'Đang kiểm tra tệp và xác định số trang trên máy chủ…'});

    try{
      const manifest=await rentalContractsApi.inspectScan(roomId,files,controller.signal);
      if(controller.signal.aborted)return;

      const scannedPages=[];
      let fatalError='';

      for(let i=0;i<manifest.pages.length;i++){
        if(controller.signal.aborted)return;
        const meta=manifest.pages[i];
        setProgress({
          phase:'ocr',
          current:i+1,
          total:manifest.totalPages,
          label:`Đang xử lý trang ${i+1} / ${manifest.totalPages} — ${meta.fileName} (Trang ${meta.sourcePageIndex})`,
        });

        const sourceFile=files[meta.fileIndex];
        try{
          const pageRes=await rentalContractsApi.scanPage(roomId,meta,sourceFile,controller.signal);
          if(controller.signal.aborted)return;
          scannedPages.push(createPageState(pageRes));
        }catch(err){
          if(controller.signal.aborted)return;
          if(err.status===401||err.status===403||err.status===429||err.status===503){
            fatalError=err.message;
            break;
          }
          scannedPages.push(createPageState({
            ...meta,
            extractionMethod:'GEMINI_OCR',
            pageStatus:'unreadable',
            text:'',
            uncertainSpans:[],
            reviewReminders:[],
            error:err.message||'Chưa đọc được trang này. Vui lòng quét lại hoặc thay ảnh rõ hơn.',
          }));
        }
      }

      if(fatalError&&scannedPages.length===0){
        setScanError(fatalError);
        return;
      }

      // Preserve any remaining unreached pages as unreadable if aborted midway by a fatal rate limit
      for(let j=scannedPages.length;j<manifest.pages.length;j++){
        const meta=manifest.pages[j];
        scannedPages.push(createPageState({
          ...meta,
          extractionMethod:'GEMINI_OCR',
          pageStatus:'unreadable',
          text:'',
          uncertainSpans:[],
          reviewReminders:[],
          error:fatalError||'Trang chưa được quét do gián đoạn. Bấm Quét lại trang này.',
        }));
      }

      if(fatalError)setScanError(fatalError);
      patchSession({
        step:2,
        pages:scannedPages,
        activePageId:scannedPages[0]?.pageId||null,
      });
      setZoom(100);
      setMobilePane('image');
    }catch(err){
      if(!controller.signal.aborted){
        setScanError(err.message||'Không thể quét tài liệu lúc này. Nội dung đang nhập được giữ nguyên.');
      }
    }finally{
      if(abortRef.current===controller)abortRef.current=null;
      if(!controller.signal.aborted){
        setProgress(null);
        onWorkingChange?.(false);
      }
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!targetPage», «!fileToSend», «replacementFile».
   * Nhận «targetPage», «replacementFile=null» từ bên gọi.
   * Điểm gọi chính gồm «onWorkingChange», «patchSession», «pages.map», «rentalContractsApi.scanPage», «onSessionChange», «replaceSinglePage».
   * Các lời gọi cập nhật gồm «setConfirmError», «setSpanError», «setPendingRescanId».
   * Xử lý lỗi qua «err».
   * Điểm gọi trong mã gồm «requestRescanActivePage», «handleReplacePageFile».
   * H00781 nhận thao tác từ E00611.
   */
  const executeSinglePageScan=async(targetPage,replacementFile=null)=>{
    if(!targetPage)return;
    const fileToSend=replacementFile||files[targetPage.fileIndex];
    if(!fileToSend){
      setConfirmError('Không tìm thấy tệp gốc của trang này. Vui lòng chọn tệp thay thế.');
      return;
    }
    const sourcePageIndex=replacementFile?1:targetPage.sourcePageIndex;
    const controller=new AbortController();
    abortRef.current=controller;
    setConfirmError('');
    setSpanError('');
    setPendingRescanId(null);
    onWorkingChange?.(true);

    patchSession({
      pages:pages.map(p=>p.pageId===targetPage.pageId?{...p,rescanning:true}:p),
    });

    try{
      const fresh=await rentalContractsApi.scanPage(
        roomId,
        {
          pageId:targetPage.pageId,
          pageNumber:targetPage.pageNumber,
          totalPages:targetPage.totalPages,
          fileIndex:targetPage.fileIndex,
          sourcePageIndex,
        },
        fileToSend,
        controller.signal
      );
      if(controller.signal.aborted)return;
      onSessionChange?.(prev=>({
        ...prev,
        pages:replaceSinglePage(prev.pages||[],targetPage.pageId,fresh),
      }));
    }catch(err){
      if(controller.signal.aborted)return;
      onSessionChange?.(prev=>({
        ...prev,
        pages:(prev.pages||[]).map(p=>p.pageId===targetPage.pageId?{
          ...p,
          rescanning:false,
          error:err.message||'Chưa quét lại được trang này. Thử lại hoặc chọn ảnh rõ hơn.',
        }:p),
      }));
    }finally{
      if(abortRef.current===controller)abortRef.current=null;
      if(!controller.signal.aborted)onWorkingChange?.(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!activePage||busy», «wasModified».
   * Điểm gọi chính gồm «executeSinglePageScan».
   * Các lời gọi cập nhật gồm «setPendingRescanId».
   * H00782 nhận thao tác từ E00608.
   */
  const requestRescanActivePage=()=>{
    if(!activePage||busy)return;
    const wasModified=activePage.editedText!==activePage.originalText||activePage.confirmed;
    if(wasModified){
      setPendingRescanId(activePage.pageId);
      return;
    }
    executeSinglePageScan(activePage,null);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!file||!activePage», «!SCAN_LIMITS.allowedTypes.includes(file.type)||!file.size||file.size>SCAN_LIMITS.maxFileBytes».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «SCAN_LIMITS.allowedTypes.includes», «executeSinglePageScan».
   * Các lời gọi cập nhật gồm «setConfirmError».
   * H00783 nhận thao tác từ E00607.
   */
  const handleReplacePageFile=event=>{
    const file=event.target.files?.[0];
    event.target.value='';
    if(!file||!activePage)return;
    if(!SCAN_LIMITS.allowedTypes.includes(file.type)||!file.size||file.size>SCAN_LIMITS.maxFileBytes){
      setConfirmError('Tệp thay thế phải là ảnh JPG, PNG hoặc PDF và tối đa 5 MB.');
      return;
    }
    executeSinglePageScan(activePage,file);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!activePage», «p.pageId===activePage.pageId».
   * Nhận «nextText» từ bên gọi.
   * Điểm gọi chính gồm «onSessionChange», «map», «updatePageText».
   * Các lời gọi cập nhật gồm «setSpanError», «setConfirmError».
   * Điểm gọi trong mã gồm «handleRestoreOriginal».
   * H00784 nhận thao tác từ E00617.
   */
  const handleTextEdit=nextText=>{
    if(!activePage)return;
    setSpanError('');
    setConfirmError('');
    onSessionChange?.(prev=>({
      ...prev,
      pages:(prev.pages||[]).map(p=>p.pageId===activePage.pageId?updatePageText(p,nextText):p),
    }));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!activePage».
   * Điểm gọi chính gồm «handleTextEdit».
   * H00785 nhận thao tác từ E00616.
   */
  const handleRestoreOriginal=()=>{
    if(!activePage)return;
    handleTextEdit(activePage.originalText);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!activePage», «error», «p.pageId===activePage.pageId».
   * Nhận «code» · mã từ bên gọi.
   * Điểm gọi chính gồm «resolveUncertainSpan», «jumpToToken», «activePage.uncertainSpans.find», «onSessionChange», «map».
   * Các lời gọi cập nhật gồm «setSpanError», «setConfirmError».
   * H00786 nhận thao tác từ E00614.
   */
  const handleResolveSpan=code=>{
    if(!activePage)return;
    const {page:updated,error}=resolveUncertainSpan(activePage,code);
    if(error){
      setSpanError(error);
      jumpToToken(activePage.uncertainSpans.find(s=>s.code===code)?.line||1,`⟦KHÔNG ĐỌC RÕ:${code}⟧`);
      return;
    }
    setSpanError('');
    setConfirmError('');
    onSessionChange?.(prev=>({
      ...prev,
      pages:(prev.pages||[]).map(p=>p.pageId===activePage.pageId?updated:p),
    }));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!activePage», «error», «p.pageId===activePage.pageId».
   * Nhận «checked» từ bên gọi.
   * Điểm gọi chính gồm «onSessionChange», «map».
   * Các lời gọi cập nhật gồm «setPageConfirmed», «setConfirmError».
   * H00787 nhận thao tác từ E00618.
   */
  const handleToggleConfirmPage=checked=>{
    if(!activePage)return;
    const {page:updated,error}=setPageConfirmed(activePage,checked);
    if(error){
      setConfirmError(error);
      return;
    }
    setConfirmError('');
    onSessionChange?.(prev=>({
      ...prev,
      pages:(prev.pages||[]).map(p=>p.pageId===activePage.pageId?updated:p),
    }));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!activePage», «!el».
   * Nhận «line», «token=…» từ bên gọi.
   * Điểm gọi chính gồm «requestAnimationFrame», «findLineSelectionRange», «el.focus», «el.setSelectionRange», «activePage.editedText.split».
   * Các lời gọi cập nhật gồm «setMobilePane».
   * Điểm gọi trong mã gồm «handleResolveSpan».
   * H00788 nhận thao tác từ E00613, E00615.
   */
  const jumpToToken=(line,token='')=>{
    if(!activePage)return;
    setMobilePane('text');
    requestAnimationFrame(()=>{
      const el=textareaRef.current;
      if(!el)return;
      const {start,end}=findLineSelectionRange(activePage.editedText,line,token);
      el.focus();
      el.setSelectionRange(start,end);
      const lineRatio=Math.max(0,(line-1)/Math.max(1,activePage.editedText.split('\n').length));
      el.scrollTop=Math.max(0,lineRatio*el.scrollHeight-el.clientHeight/3);
    });
  };

  /* Tính lại «textToApply» khi phụ thuộc thay đổi, gồm «applyMode», «fullTranscript», «segments», «selectedSegIds». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «applyMode==='all'».
   * Điểm gọi chính gồm «assembleSelectedSegments».
   */
  const textToApply=useMemo(()=>{
    if(applyMode==='all')return fullTranscript;
    return assembleSelectedSegments(segments,selectedSegIds||new Set());
  },[applyMode,fullTranscript,segments,selectedSegIds]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «next.has(id)».
   * Nhận «id» · định danh từ bên gọi.
   * Điểm gọi chính gồm «next.has», «next.delete», «next.add».
   * Các lời gọi cập nhật gồm «setSelectedSegIds», «setConfirmOverwrite».
   * H00790 nhận thao tác từ E00624.
   */
  const toggleSegment=id=>{
    setSelectedSegIds(prev=>{
      const next=new Set(prev||[]);
      if(next.has(id))next.delete(id);
      else next.add(id);
      return next;
    });
    setConfirmOverwrite(false);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!textToApply.trim()», «currentTerms?.trim()&&!confirmOverwrite».
   * Điểm gọi chính gồm «textToApply.trim», «currentTerms.trim», «slice», «join», «files.map», «onApply».
   * Các lời gọi cập nhật gồm «setConfirmOverwrite».
   * H00791 nhận thao tác từ E00626, E00628.
   */
  const handleApplyClick=()=>{
    if(!textToApply.trim())return;
    if(currentTerms?.trim()&&!confirmOverwrite){
      setConfirmOverwrite(true);
      return;
    }
    const sourceName=files.map(f=>f.name).join(', ').slice(0,255);
    onApply?.({
      terms:textToApply,
      fullScannedTranscript:fullTranscript,
      sourceName,
      scanFullDocument:applyMode==='all',
    });
    setConfirmOverwrite(false);
  };

  const activeIndex=activePage?pages.findIndex(p=>p.pageId===activePage.pageId):-1;
  const activeConfirmCheck=activePage?canConfirmPage(activePage):{ok:false,reason:''};
  const activeStatusMeta=activePage?(PAGE_STATUS_META[activePage.pageStatus]||PAGE_STATUS_META.readable):null;

  return (
    <div className="rc-scan-flow">
      {/* SUB-STEPPER: Chọn tệp → Đối chiếu → Áp dụng */}
      <nav className="rc-scan-stepper" aria-label="Các bước quét mẫu hợp đồng">
        {SCAN_STEPS.map(item=>{
          const isActive=scanStep===item.id;
          const isComplete=(item.id===1&&pages.length>0)||(item.id===2&&allPagesConfirmed);
          const disabled=busy||(item.id===2&&pages.length===0)||(item.id===3&&!allPagesConfirmed);
          return (
            <button
              key={item.id}
              type="button"
              className={`rc-scan-step-btn ${isActive?'is-active':''} ${isComplete?'is-complete':''}`}
              aria-current={isActive?'step':undefined}
              disabled={disabled}
              /* khóa khi disabled · cập nhật qua setConfirmOverwrite. E00589 → H00776. Tra nơi truyền E00550. */ onClick={()=>{
                setConfirmOverwrite(false);
                patchSession({step:item.id});
              }}
            >
              <span className="rc-scan-step-num" aria-hidden="true">
                {isComplete&&!isActive?<Check size={12} strokeWidth={2.5}/>:item.id}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* BƯỚC 1: CHỌN TỆP */}
      {scanStep===1&&(
        <div className="rc-scan-stage">
          <div
            className={`rc-dropzone ${dragging?'is-dragging':''}`}
            /* hiển thị phụ thuộc scanStep===1 · cập nhật qua setDragging. E00590. */ onDragOver={e=>{e.preventDefault();if(!busy)setDragging(true);}}
            /* hiển thị phụ thuộc scanStep===1 · cập nhật qua setDragging. E00591. Setter cục bộ, xem effect khi giá trị đổi. */ onDragLeave={()=>setDragging(false)}
            /* hiển thị phụ thuộc scanStep===1 · xét !list.length · cập nhật qua setDragging, setQueueError, setScanError. E00592 → H00777. */ onDrop={e=>{
              /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
              e.preventDefault();
              setDragging(false);
              if(!busy)handleIncomingFiles(e.dataTransfer?.files);
            }}
          >
            <Upload size={22} className="rc-dropzone-icon" aria-hidden="true"/>
            <div className="rc-dropzone-copy">
              <strong>Kéo thả ảnh, PDF hoặc Word (.docx) hợp đồng vào đây</strong>
              <p>Hỗ trợ JPG, PNG, PDF và DOCX. Tối đa 5 tệp, mỗi tệp 5 MB, tổng 10 MB (tối đa 20 trang). Không bỏ bớt tệp tự động khi vượt giới hạn.</p>
            </div>
            <input
              ref={fileInputRef}
              id={`contract-files-${roomId}`}
              className="rm-sr-only"
              type="file"
              multiple
              disabled={busy}
              accept="image/jpeg,image/png,application/pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              /* khóa khi busy · hiển thị phụ thuộc scanStep===1 · xét !list.length · cập nhật qua setQueueError, setScanError. E00593 → H00777. */ onChange={e=>{
                handleIncomingFiles(e.target.files);
                e.target.value='';
              }}
            />
            <MotionButton
              type="button"
              className="p-button"
              disabled={busy}
              /* khóa khi busy · hiển thị phụ thuộc scanStep===1. E00594. */ onClick={()=>fileInputRef.current?.click()}
            >
              <Upload size={15} aria-hidden="true"/>
              <span>Chọn ảnh, PDF hoặc Word</span>
            </MotionButton>
          </div>

          <div className="rc-queue-meta">
            <span>Số tệp: <strong>{files.length} / {SCAN_LIMITS.maxFiles}</strong></span>
            <span>Tổng dung lượng: <strong>{formatFileSize(totalBytes)} / 10 MB</strong></span>
          </div>

          {queueError&&<p className="rc-error" role="alert">{queueError}</p>}

          {files.length>0&&(
            <ul className="rc-queue-list" aria-label="Danh sách tệp theo thứ tự xử lý">
              {files.map((file,idx)=>(
                <li key={`${file.name}-${file.size}-${idx}`} className="rc-queue-item">
                  <span className="rc-queue-order" aria-label={`Thứ tự ${idx+1}`}>{idx+1}</span>
                  <div className="rc-queue-info">
                    <strong>{file.name}</strong>
                    <small>{file.type==='application/pdf'?'PDF':(file.name?.toLowerCase().endsWith('.docx')?'Word (.docx)':'Ảnh')} · {formatFileSize(file.size)}</small>
                  </div>
                  <div className="rc-queue-actions">
                    <button
                      type="button"
                      className="rc-icon-btn"
                      title="Đưa lên trước"
                      aria-label={`Đưa tệp ${file.name} lên trước`}
                      disabled={busy||idx===0}
                      /* khóa khi busy||idx===0 · hiển thị phụ thuộc files.length>0 · cập nhật qua setQueueError. E00595 → H00778. */ onClick={()=>handleMoveFile(idx,-1)}
                    >
                      <ArrowUp size={14}/>
                    </button>
                    <button
                      type="button"
                      className="rc-icon-btn"
                      title="Đưa xuống sau"
                      aria-label={`Đưa tệp ${file.name} xuống sau`}
                      disabled={busy||idx===files.length-1}
                      /* khóa khi busy||idx===files.length-1 · hiển thị phụ thuộc files.length>0 · cập nhật qua setQueueError. E00596 → H00778. */ onClick={()=>handleMoveFile(idx,1)}
                    >
                      <ArrowDown size={14}/>
                    </button>
                    <button
                      type="button"
                      className="rc-icon-btn is-danger"
                      title="Gỡ tệp"
                      aria-label={`Gỡ tệp ${file.name}`}
                      disabled={busy}
                      /* khóa khi busy · hiển thị phụ thuộc files.length>0 · cập nhật qua setQueueError. E00597 → H00779. */ onClick={()=>handleRemoveFile(idx)}
                    >
                      <Trash2 size={14}/>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <label className="rc-checkbox rc-consent-box">
            <input
              id={`contract-scan-consent-${roomId}`}
              type="checkbox"
              checked={consent}
              disabled={busy}
              /* khóa khi busy · hiển thị phụ thuộc scanStep===1 · cập nhật qua setScanError. E00598 → H00776. Tra nơi truyền E00550. */ onChange={e=>{
                setScanError('');
                patchSession({consent:e.target.checked});
              }}
            />
            <span>
              Tôi đồng ý gửi các tệp đã chọn tới {scanProvider} để chép nguyên văn nội dung hợp đồng.
              <small className="rc-consent-sub">Tài liệu chỉ gửi sau khi bạn bấm quét. Hệ thống không tự gửi khi vừa chọn tệp và không lưu nội dung vào log.</small>
            </span>
          </label>

          {!scanAvailable&&(
            <p className="rc-hint" role="status">
              Máy chủ chưa cấu hình quét bằng {scanProvider}. Các trang PDF có lớp chữ chuẩn vẫn trích xuất trực tiếp được.
            </p>
          )}

          {progress&&(
            <div className="rc-scan-progress" role="status" aria-live="polite">
              <div className="rc-scan-progress-top">
                <LoaderCircle size={15} className="spin" aria-hidden="true"/>
                <span>{progress.label}</span>
              </div>
              {progress.total>0&&(
                <div className="rc-progress-track" aria-hidden="true">
                  <div
                    className="rc-progress-fill"
                    style={{width:`${Math.round((progress.current/progress.total)*100)}%`}}
                  />
                </div>
              )}
            </div>
          )}

          {scanError&&<p className="rc-error" role="alert">{scanError}</p>}

          <div className="rc-scan-stage-actions">
            <MotionButton
              type="button"
              className="p-button primary"
              disabled={busy||!files.length||!consent}
              /* khóa khi busy||!files.length||!consent · hiển thị phụ thuộc scanStep===1 · xét invalid · có thể gọi POST /api/host/rental-contracts/scan/inspect, POST /api/host/rental-contracts/scan/page · cập nhật qua setQueueError, setScanError, setConfirmOverwrite. E00599 → H00780. Tra nơi truyền E00552, E00809. Đích có thể có A00302, A00303. */ onClick={startScan}
            >
              {busy?<LoaderCircle size={15} className="spin"/>:<ScanLine size={15}/>}
              <span>{busy?'Đang quét từng trang…':'Quét và chép nguyên văn'}</span>
            </MotionButton>
            {pages.length>0&&!busy&&(
              <MotionButton
                type="button"
                className="p-button"
                /* «Quay lại đối chiếu ( / trang)» · hiển thị phụ thuộc pages.length>0&&!busy. E00600 → H00776. Tra nơi truyền E00550. */ onClick={()=>patchSession({step:2})}
              >
                Quay lại đối chiếu ({confirmedCount}/{pages.length} trang)
              </MotionButton>
            )}
          </div>
        </div>
      )}

      {/* BƯỚC 2: ĐỐI CHIẾU TỪNG TRANG */}
      {scanStep===2&&activePage&&(
        <div className="rc-scan-stage">
          <div className="rc-verify-topbar">
            <div className="rc-verify-progress-summary">
              <strong>Đối chiếu theo từng trang</strong>
              <span className="rc-pill is-room">Đã xác nhận {confirmedCount} / {pages.length} trang</span>
            </div>
            <div className="rc-page-tabs" role="tablist" aria-label="Danh sách trang đã quét">
              {pages.map(p=>{
                const active=p.pageId===activePage.pageId;
                const unresolvedCount=p.uncertainSpans.filter(s=>!s.resolved).length;
                const tone=p.confirmed?'is-done':(p.error||p.pageStatus==='unreadable')?'is-err':unresolvedCount>0?'is-warn':p.pageStatus==='blank'?'is-blank':'';
                return (
                  <button
                    key={p.pageId}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`rc-page-tab ${active?'is-active':''} ${tone}`}
                    /* hiển thị phụ thuộc scanStep===2&&activePage. E00601 → H00776. Tra nơi truyền E00550. */ onClick={()=>patchSession({activePageId:p.pageId})}
                  >
                    <span>Trang {p.pageNumber}</span>
                    {p.confirmed&&<Check size={12} aria-hidden="true"/>}
                    {!p.confirmed&&(p.error||p.pageStatus==='unreadable')&&<AlertTriangle size={12} aria-hidden="true"/>}
                    {!p.confirmed&&unresolvedCount>0&&<span className="rc-mini-badge">{unresolvedCount}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile pane switcher: keeps activePageId unchanged */}
          <div className="rc-mobile-pane-switch" role="group" aria-label="Chế độ xem trên di động">
            <button
              type="button"
              aria-pressed={mobilePane==='image'}
              /* «Ảnh gốc (Trang / )» · hiển thị phụ thuộc scanStep===2&&activePage · cập nhật qua setMobilePane. E00602. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setMobilePane('image')}
            >
              <ImageIcon size={14} aria-hidden="true"/> Ảnh gốc (Trang {activePage.pageNumber}/{pages.length})
            </button>
            <button
              type="button"
              aria-pressed={mobilePane==='text'}
              /* «Văn bản (Trang / )» · hiển thị phụ thuộc scanStep===2&&activePage · cập nhật qua setMobilePane. E00603. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setMobilePane('text')}
            >
              <FileText size={14} aria-hidden="true"/> Văn bản (Trang {activePage.pageNumber}/{pages.length})
            </button>
          </div>

          <div className={`rc-verify-split is-mobile-${mobilePane}`}>
            {/* LEFT: TRANG GỐC */}
            <section className="rc-verify-pane rc-origin-pane" aria-label={`Trang gốc ${activePage.pageNumber} trên ${pages.length}`}>
              <header className="rc-verify-pane-head">
                <div>
                  <strong>Trang gốc · Trang {activePage.pageNumber} / {pages.length}</strong>
                  <small>{activePage.fileName} (Trang nguồn {activePage.sourcePageIndex})</small>
                </div>
                <div className="rc-zoom-controls" aria-label="Phóng to thu nhỏ trang gốc">
                  <button type="button" className="rc-icon-btn" title="Thu nhỏ" aria-label="Thu nhỏ" disabled={zoom<=75} /* «Thu nhỏ» · khóa khi zoom<=75 · hiển thị phụ thuộc scanStep===2&&activePage · cập nhật qua setZoom. E00604. */ onClick={()=>setZoom(z=>Math.max(75,z-25))}>
                    <ZoomOut size={14}/>
                  </button>
                  <span className="rc-zoom-val">{zoom}%</span>
                  <button type="button" className="rc-icon-btn" title="Phóng to" aria-label="Phóng to" disabled={zoom>=225} /* «Phóng to» · khóa khi zoom>=225 · hiển thị phụ thuộc scanStep===2&&activePage · cập nhật qua setZoom. E00605. */ onClick={()=>setZoom(z=>Math.min(225,z+25))}>
                    <ZoomIn size={14}/>
                  </button>
                  {zoom!==100&&(
                    <button type="button" className="rc-icon-btn" title="Đặt lại 100%" aria-label="Đặt lại tỷ lệ 100%" /* «Đặt lại tỷ lệ 100%» · hiển thị phụ thuộc zoom!==100 · cập nhật qua setZoom. E00606. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setZoom(100)}>
                      <RotateCcw size={13}/>
                    </button>
                  )}
                </div>
              </header>

              <div className="rc-origin-canvas">
                {activePage.previewDataUrl?(
                  <img
                    src={activePage.previewDataUrl}
                    alt={`Ảnh trang gốc ${activePage.pageNumber} của ${activePage.fileName}`}
                    style={{width:`${zoom}%`}}
                  />
                ):(
                  <p className="rc-hint">Chưa có ảnh xem trước cho trang này.</p>
                )}
              </div>

              <footer className="rc-origin-actions">
                <input
                  ref={replaceInputRef}
                  type="file"
                  className="rm-sr-only"
                  accept="image/jpeg,image/png,application/pdf"
                  /* hiển thị phụ thuộc scanStep===2&&activePage · xét !file||!activePage · có thể gọi POST /api/host/rental-contracts/scan/page · cập nhật qua setConfirmError. E00607 → H00783. Đích có thể có A00303. */ onChange={handleReplacePageFile}
                />
                <MotionButton
                  type="button"
                  className="p-button rc-btn-compact"
                  disabled={busy}
                  /* khóa khi busy · hiển thị phụ thuộc scanStep===2&&activePage · xét !activePage||busy · có thể gọi POST /api/host/rental-contracts/scan/page · cập nhật qua setPendingRescanId. E00608 → H00782. Đích có thể có A00303. */ onClick={requestRescanActivePage}
                >
                  {activePage.rescanning?<LoaderCircle size={14} className="spin"/>:<RefreshCw size={14}/>}
                  <span>Quét lại trang này</span>
                </MotionButton>
                <MotionButton
                  type="button"
                  className="p-button rc-btn-compact"
                  disabled={busy}
                  /* khóa khi busy · hiển thị phụ thuộc scanStep===2&&activePage. E00609. */ onClick={()=>replaceInputRef.current?.click()}
                >
                  <Upload size={14}/>
                  <span>Thay ảnh trang này</span>
                </MotionButton>
              </footer>

              {pendingRescanId===activePage.pageId&&(
                <div className="rc-inline-alert is-warning" role="alertdialog" aria-label="Xác nhận quét lại trang">
                  <div className="rc-inline-alert-copy">
                    <AlertTriangle size={15} aria-hidden="true"/>
                    <span>Trang {activePage.pageNumber} đã được chỉnh sửa hoặc xác nhận. Quét lại chỉ ghi đè trang này, các trang khác giữ nguyên.</span>
                  </div>
                  <div className="rc-inline-actions">
                    <MotionButton type="button" className="p-button rc-btn-compact" /* «Hủy» · hiển thị phụ thuộc pendingRescanId===activePage.pageId · cập nhật qua setPendingRescanId. E00610. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setPendingRescanId(null)}>Hủy</MotionButton>
                    <MotionButton type="button" className="p-button primary rc-btn-compact" /* «Xác nhận quét lại» · hiển thị phụ thuộc pendingRescanId===activePage.pageId · xét !targetPage · có thể gọi POST /api/host/rental-contracts/scan/page · cập nhật qua setConfirmError, setSpanError, setPendingRescanId. E00611 → H00781. Tra nơi truyền E00552, E00809. Đích có thể có A00303. */ onClick={()=>executeSinglePageScan(activePage,null)}>Xác nhận quét lại</MotionButton>
                  </div>
                </div>
              )}
            </section>

            {/* RIGHT: BẢN CHÉP OCR */}
            <section className="rc-verify-pane rc-ocr-pane" aria-label={`Bản chép OCR Trang ${activePage.pageNumber} trên ${pages.length}`}>
              <header className="rc-verify-pane-head">
                <div>
                  <strong>Bản chép OCR · Trang {activePage.pageNumber} / {pages.length}</strong>
                  <div className="rc-ocr-badges">
                    <span className="rc-pill is-room">
                      {activePage.extractionMethod==='DOCX_TEXT'
                        ?'Trích trực tiếp Word (.docx)'
                        :activePage.extractionMethod==='PDF_TEXT'
                        ?'Trích trực tiếp PDF'
                        :`OCR ${scanProvider}`}
                    </span>
                    {activeStatusMeta&&(
                      <span className={`rc-pill is-status-${activeStatusMeta.tone}`}>{activeStatusMeta.label}</span>
                    )}
                    <span className="rc-pill">{activePage.pageId}</span>
                  </div>
                </div>
                {activePage.editedText!==activePage.originalText&&(
                  <MotionButton
                    type="button"
                    className="p-button rc-btn-compact"
                    /* hiển thị phụ thuộc activePage.editedText!==activePage.originalText · cập nhật qua setShowOriginalOcr. E00612. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setShowOriginalOcr(v=>!v)}
                  >
                    <Eye size={13}/>
                    <span>{showOriginalOcr?'Ẩn bản OCR gốc':'Xem bản OCR gốc'}</span>
                  </MotionButton>
                )}
              </header>

              {(activePage.error||activePage.pageStatus==='unreadable')&&(
                <div className="rc-inline-alert is-error" role="alert">
                  <div className="rc-inline-alert-copy">
                    <AlertTriangle size={16} aria-hidden="true"/>
                    <span>
                      <strong>Trang không đọc được / Lỗi OCR:</strong>{' '}
                      {activePage.error||'Ảnh bị cắt, lóa hoặc mờ đến mức không đọc được (không phải trang trống). Hãy quét lại hoặc thay ảnh rõ hơn cho riêng trang này.'}
                    </span>
                  </div>
                </div>
              )}

              {activePage.pageStatus==='blank'&&!activePage.error&&(
                <div className="rc-inline-alert" role="status">
                  <span><strong>Trang trống thật:</strong> Không phát hiện nội dung trên trang này. Nếu trang gốc thực ra có chữ, hãy dùng nút <strong>Thay ảnh trang này</strong>.</span>
                </div>
              )}

              {/* UNCERTAIN SPANS CHECKLIST */}
              {activePage.uncertainSpans.length>0&&(
                <div className="rc-span-box" aria-label="Danh sách vị trí cần đối chiếu">
                  <div className="rc-span-box-head">
                    <strong>Vị trí chưa đọc rõ ({activePage.uncertainSpans.filter(s=>!s.resolved).length} chưa xử lý)</strong>
                    <small>Sửa ký hiệu <code>⟦KHÔNG ĐỌC RÕ:...⟧</code> theo ảnh gốc rồi bấm xác nhận từng mục.</small>
                  </div>
                  <ul className="rc-span-list">
                    {activePage.uncertainSpans.map(span=>{
                      const markerStillPresent=hasUncertainMarker(activePage.editedText,span.code);
                      return (
                        <li key={span.code} className={`rc-span-item ${span.resolved?'is-resolved':''}`}>
                          <div className="rc-span-item-info">
                            <span className="rc-span-code">{span.code}</span>
                            <span>Dòng {span.line}: {span.reason}</span>
                          </div>
                          <div className="rc-span-item-actions">
                            <button
                              type="button"
                              className="rc-text-link"
                              /* «Nhảy tới dòng» · hiển thị phụ thuộc activePage.uncertainSpans.length>0 · xét !activePage · cập nhật qua setMobilePane. E00613 → H00788. */ onClick={()=>jumpToToken(span.line,`⟦KHÔNG ĐỌC RÕ:${span.code}⟧`)}
                            >
                              Nhảy tới dòng {span.line}
                            </button>
                            {span.resolved?(
                              <span className="rc-span-done"><Check size={13}/> Đã xử lý</span>
                            ):(
                              <MotionButton
                                type="button"
                                className="p-button rc-btn-compact"
                                /* «Đánh dấu đã xử lý» · hiển thị phụ thuộc nhánh của span.resolved · xét !activePage · cập nhật qua setSpanError, setConfirmError. E00614 → H00786. Tra nơi truyền E00550. */ onClick={()=>handleResolveSpan(span.code)}
                                title={markerStillPresent?'Thay ký hiệu trong ô văn bản trước khi đánh dấu đã xử lý':'Đánh dấu đã đối chiếu vị trí này'}
                              >
                                Đánh dấu đã xử lý
                              </MotionButton>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  {spanError&&<p className="rc-error" role="alert">{spanError}</p>}
                </div>
              )}

              {/* SENSITIVE VALUE REMINDERS */}
              {activePage.reviewReminders.length>0&&(
                <div className="rc-reminder-box">
                  <small className="rc-reminder-head">
                    Nhắc đối chiếu số tiền, ngày tháng, mã phòng và số giấy tờ (ngay cả khi OCR không báo lỗi):
                  </small>
                  <div className="rc-reminder-chips">
                    {activePage.reviewReminders.slice(0,14).map(rem=>(
                      <button
                        key={rem.id}
                        type="button"
                        className="rc-reminder-chip"
                        title={`${rem.label} — Dòng ${rem.line}`}
                        /* hiển thị phụ thuộc activePage.reviewReminders.length>0 · xét !activePage · cập nhật qua setMobilePane. E00615 → H00788. */ onClick={()=>jumpToToken(rem.line,rem.value)}
                      >
                        <span className="rc-chip-line">D{rem.line}</span>
                        <code>{rem.value}</code>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {showOriginalOcr&&(
                <div className="rc-original-ocr-box">
                  <div className="rc-original-ocr-head">
                    <strong>Bản chép OCR ban đầu (chỉ đọc)</strong>
                    <button type="button" className="rc-text-link" /* «Khôi phục bản OCR ban đầu» · hiển thị phụ thuộc showOriginalOcr · xét !activePage. E00616 → H00785. */ onClick={handleRestoreOriginal}>
                      Khôi phục bản OCR ban đầu
                    </button>
                  </div>
                  <pre>{activePage.originalText||'(Trống)'}</pre>
                </div>
              )}

              <div className="rc-field rc-ocr-editor-field">
                <label htmlFor={`ocr-page-text-${activePage.pageId}`}>
                  Nội dung nguyên văn Trang {activePage.pageNumber} (chỉnh sửa trực tiếp — không tự định dạng số hay chính tả)
                </label>
                <textarea
                  ref={textareaRef}
                  id={`ocr-page-text-${activePage.pageId}`}
                  className="rc-verbatim-textarea"
                  rows={12}
                  spellCheck={false}
                  autoCorrect="off"
                  autoCapitalize="off"
                  disabled={busy}
                  value={activePage.editedText}
                  /* khóa khi busy · hiển thị phụ thuộc scanStep===2&&activePage · xét !activePage · cập nhật qua setSpanError, setConfirmError. E00617 → H00784. Tra nơi truyền E00550. */ onChange={e=>handleTextEdit(e.target.value)}
                />
                <small>
                  {activePage.editedText.length.toLocaleString('vi-VN')} ký tự ·{' '}
                  {activePage.editedText===activePage.originalText?'Chưa chỉnh sửa từ bản OCR gốc':'Đã chỉnh sửa (giữ riêng với bản OCR gốc)'}
                </small>
              </div>

              <div className={`rc-page-confirm-box ${activePage.confirmed?'is-confirmed':''}`}>
                <label className="rc-checkbox">
                  <input
                    id={`ocr-confirm-${activePage.pageId}`}
                    type="checkbox"
                    checked={activePage.confirmed}
                    disabled={busy||(!activePage.confirmed&&!activeConfirmCheck.ok)}
                    /* khóa khi busy||(!activePage.confirmed&&!activeConfirmCheck.ok) · hiển thị phụ thuộc scanStep===2&&activePage · xét !activePage · cập nhật qua setPageConfirmed, setConfirmError. E00618 → H00787. Tra nơi truyền E00550. */ onChange={e=>handleToggleConfirmPage(e.target.checked)}
                  />
                  <span>
                    <strong>Tôi đã đối chiếu nguyên văn Trang {activePage.pageNumber} với trang gốc</strong>
                    <small>Nếu bạn sửa lại văn bản của trang này sau khi xác nhận, dấu xác nhận sẽ tự động bỏ chọn.</small>
                  </span>
                </label>
                {!activePage.confirmed&&!activeConfirmCheck.ok&&(
                  <p className="rc-hint">{activeConfirmCheck.reason}</p>
                )}
                {confirmError&&<p className="rc-error" role="alert">{confirmError}</p>}
              </div>
            </section>
          </div>

          <div className="rc-verify-nav">
            <div className="rc-inline-actions">
              <MotionButton
                type="button"
                className="p-button"
                disabled={busy||activeIndex<=0}
                /* «Trang trước» · khóa khi busy||activeIndex<=0 · hiển thị phụ thuộc scanStep===2&&activePage. E00619 → H00776. Tra nơi truyền E00550. */ onClick={()=>patchSession({activePageId:pages[activeIndex-1].pageId})}
              >
                Trang trước
              </MotionButton>
              <MotionButton
                type="button"
                className="p-button"
                disabled={busy||activeIndex<0||activeIndex>=pages.length-1}
                /* «Trang sau» · khóa khi busy||activeIndex<0||activeIndex>=pages.length-1 · hiển thị phụ thuộc scanStep===2&&activePage. E00620 → H00776. Tra nơi truyền E00550. */ onClick={()=>patchSession({activePageId:pages[activeIndex+1].pageId})}
              >
                Trang sau
              </MotionButton>
            </div>
            <MotionButton
              type="button"
              className="p-button primary"
              disabled={busy||!allPagesConfirmed}
              title={!allPagesConfirmed?'Xác nhận đối chiếu đầy đủ các trang trước khi sang bước Áp dụng':undefined}
              /* khóa khi busy||!allPagesConfirmed · hiển thị phụ thuộc scanStep===2&&activePage · cập nhật qua setConfirmOverwrite. E00621 → H00776. Tra nơi truyền E00550. */ onClick={()=>{
                setConfirmOverwrite(false);
                patchSession({step:3});
              }}
            >
              <span>Tiếp tục sang Áp dụng ({confirmedCount}/{pages.length})</span>
            </MotionButton>
          </div>
        </div>
      )}

      {/* BƯỚC 3: ÁP DỤNG */}
      {scanStep===3&&(
        <div className="rc-scan-stage">
          <div className="rc-apply-summary">
            <CheckCircle2 size={18} className="rc-apply-ok-icon" aria-hidden="true"/>
            <div>
              <strong>Đã đối chiếu xong {pages.length} / {pages.length} trang</strong>
              <p>Toàn bộ bản chép nguyên văn ({fullTranscript.length.toLocaleString('vi-VN')} ký tự) được giữ nguyên; hệ thống không tự bỏ trang hay nhờ AI viết lại.</p>
            </div>
          </div>

          <div className="rc-apply-mode-group" role="radiogroup" aria-label="Phạm vi đưa vào ô điều khoản">
            <label className={`rc-apply-mode-card ${applyMode==='all'?'is-active':''}`}>
              <input
                type="radio"
                name={`apply-mode-${roomId}`}
                checked={applyMode==='all'}
                /* hiển thị phụ thuộc scanStep===3 · cập nhật qua setApplyMode, setConfirmOverwrite. E00622. */ onChange={()=>{setApplyMode('all');setConfirmOverwrite(false);}}
              />
              <div>
                <strong>Áp dụng toàn bộ bản chép đã đối chiếu</strong>
                <small>Đưa nguyên văn tất cả các trang có nội dung theo đúng thứ tự vào ô điều khoản.</small>
              </div>
            </label>
            <label className={`rc-apply-mode-card ${applyMode==='segments'?'is-active':''}`}>
              <input
                type="radio"
                name={`apply-mode-${roomId}`}
                checked={applyMode==='segments'}
                /* hiển thị phụ thuộc scanStep===3 · cập nhật qua setApplyMode, setConfirmOverwrite. E00623. */ onChange={()=>{setApplyMode('segments');setConfirmOverwrite(false);}}
              />
              <div>
                <strong>Chọn các đoạn cần đưa vào ô điều khoản</strong>
                <small>Chỉ đưa các đoạn đã chọn vào ô điều khoản; bản chép đầy đủ vẫn được giữ lại nguyên vẹn.</small>
              </div>
            </label>
          </div>

          {applyMode==='segments'&&(
            <div className="rc-segment-picker" aria-label="Chọn đoạn văn bản nguyên văn">
              {segments.map(seg=>{
                const checked=Boolean(selectedSegIds?.has(seg.id));
                return (
                  <label key={seg.id} className={`rc-segment-item ${checked?'is-checked':''}`}>
                    <input type="checkbox" checked={checked} /* hiển thị phụ thuộc applyMode==='segments' · xét next.has(id) · cập nhật qua setSelectedSegIds, setConfirmOverwrite. E00624 → H00790. */ onChange={()=>toggleSegment(seg.id)}/>
                    <div>
                      <span className="rc-pill is-room">Trang {seg.pageNumber}</span>
                      <pre>{seg.text}</pre>
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          <div className="rc-apply-preview">
            <strong>Xem lại văn bản nguyên văn sẽ áp dụng ({textToApply.length.toLocaleString('vi-VN')} ký tự)</strong>
            <pre>{textToApply||'(Chưa chọn đoạn nào)'}</pre>
          </div>

          {confirmOverwrite&&(
            <div className="rc-inline-alert is-warning" role="alertdialog" aria-label="Xác nhận thay thế điều khoản hiện tại">
              <div className="rc-inline-alert-copy">
                <AlertTriangle size={16} aria-hidden="true"/>
                <div>
                  <strong>Xác nhận ghi đè điều khoản của phòng {roomNumber}</strong>
                  <p>Ô điều khoản hiện tại đang có {currentTerms.length.toLocaleString('vi-VN')} ký tự sẽ được thay bằng bản chép nguyên văn ({textToApply.length.toLocaleString('vi-VN')} ký tự). Toàn bộ bản chép vẫn được giữ nguyên.</p>
                </div>
              </div>
              <div className="rc-diff-grid">
                <div>
                  <small>Nội dung hiện tại sẽ bị thay thế:</small>
                  <pre>{currentTerms.length>280?`${currentTerms.slice(0,280)}…`:currentTerms}</pre>
                </div>
                <div>
                  <small>Nội dung nguyên văn sẽ áp dụng:</small>
                  <pre>{textToApply.length>280?`${textToApply.slice(0,280)}…`:textToApply}</pre>
                </div>
              </div>
              <div className="rc-inline-actions">
                <MotionButton type="button" className="p-button rc-btn-compact" /* «Hủy» · hiển thị phụ thuộc confirmOverwrite · cập nhật qua setConfirmOverwrite. E00625. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setConfirmOverwrite(false)}>
                  Hủy
                </MotionButton>
                <MotionButton type="button" className="p-button primary rc-btn-compact" /* «Xác nhận áp dụng văn bản» · hiển thị phụ thuộc confirmOverwrite · xét !textToApply.trim() · cập nhật qua setConfirmOverwrite. E00626 → H00791. Tra nơi truyền E00551. */ onClick={handleApplyClick}>
                  Xác nhận áp dụng văn bản
                </MotionButton>
              </div>
            </div>
          )}

          <div className="rc-scan-stage-actions">
            <MotionButton type="button" className="p-button" /* «Quay lại đối chiếu» · hiển thị phụ thuộc scanStep===3. E00627 → H00776. Tra nơi truyền E00550. */ onClick={()=>patchSession({step:2})}>
              Quay lại đối chiếu
            </MotionButton>
            {!confirmOverwrite&&(
              <MotionButton
                type="button"
                className="p-button primary"
                disabled={!textToApply.trim()}
                /* khóa khi !textToApply.trim() · hiển thị phụ thuộc !confirmOverwrite · xét !textToApply.trim() · cập nhật qua setConfirmOverwrite. E00628 → H00791. Tra nơi truyền E00551. */ onClick={handleApplyClick}
              >
                <CheckCircle2 size={15}/>
                <span>Áp dụng văn bản cho phòng {roomNumber}</span>
              </MotionButton>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
