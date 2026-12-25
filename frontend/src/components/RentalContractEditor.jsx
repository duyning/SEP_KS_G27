/*
 * Module Hợp đồng, thuê phòng và định danh · Web React.
 * Cung cấp thành phần giao diện xử lý thuê phòng · hợp đồng.
 * Phụ thuộc nội bộ gồm «RentalContractScanPanel.jsx», «TenantIdentityUpload.jsx», «VndMoneyInput.jsx», «ContractGroupStatusCard.jsx», «MotionUI.jsx», «rental-contracts.js».
 * Được tham chiếu từ «RoomStatusModal.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RentalContractEditor», «blanks», «handleScanWorking», «updateScanSession», «systemSections», «update», «updateOccupants».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RentalContractEditor.jsx · F00216 · docs/modules/M03.md.
 */
import {useEffect,useMemo,useRef,useState} from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  FileText,
  Pencil,
  ScanLine,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import VndMoneyInput from './VndMoneyInput.jsx';
import RentalContractScanPanel from './RentalContractScanPanel.jsx';
import TenantIdentityUpload from './TenantIdentityUpload.jsx';
import ContractGroupStatusCard from './messaging/ContractGroupStatusCard.jsx';
import {MotionButton} from './motion/MotionUI.jsx';
import {
  CONTRACT_LABELS,
  CONTRACT_STEP,
  CONTRACT_STEPS,
  HOUSE_RENTAL_TEMPLATE,
  LANDLORD_IDENTITY_FIELDS,
  MAX_ADDITIONAL_OCCUPANTS,
  contractBlanks,
  contractOccupants,
  contractToday,
  formatContractDate,
  isMeteredWaterUnit,
  parseSystemTermsSections,
  serializeSystemTermsSections,
} from '../services/rental-contracts.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «landlordIdentityStatus==='scanning'», «mode!=='scan'||step!==CONTRACT_STEP.SOURCE», «draft.template==='OWNER_SCAN'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [draft.terms]», «useEffect [selected]», «useEffect [mode,step,onScanVerifyWideChange]».
 * Điểm gọi chính gồm «useState», «useRef», «contractOccupants», «contractBlanks», «rooms.find», «onScanVerifyWideChange».
 * Các lời gọi cập nhật gồm «setScanAppliedNote», «setPendingTemplate», «setConfirmCommon», «setOpenClauses».
 * Trả về cây giao diện cho React render.
 */
export default function RentalContractEditor({
  step,
  rooms,
  drafts,
  setDrafts,
  selected,
  dates,
  onDateChange,
  errors={},
  leaseErrors={},
  clearError,
  property={},
  user={},
  catalog,
  landlordIdentityStatus,
  landlordScanError,
  onScanLandlordIdentity,
  onLandlordCardRead,
  landlordScanMode,
  onSkipLandlordPreparation,
  electricityHandoverHint=null,
  catalogError,
  onRetryCatalog,
  onWorkingChange,
  scanSessions={},
  setScanSessions,
  onScanVerifyWideChange,
}){
  /* Trạng thái «landlordExpanded» được cập nhật qua «setLandlordExpanded». */
  const [landlordExpanded,setLandlordExpanded]=useState(false);
  /* Trạng thái «tenantExtraOpen» được cập nhật qua «setTenantExtraOpen». K00632 · Nơi đặt lại gồm applyIdentity. */
  const [tenantExtraOpen,setTenantExtraOpen]=useState(false);
  /* Trạng thái «openClauses» được cập nhật qua «setOpenClauses» trong «RentalContractEditor». K00633 · Nơi đặt lại gồm applyTemplateChoice, toggleClause, toggleAllClauses. */
  const [openClauses,setOpenClauses]=useState(()=>new Set(['1']));
  /* Trạng thái «pendingTemplate» được cập nhật qua «setPendingTemplate» trong «RentalContractEditor». K00634 · Nơi đặt lại gồm changeMode, applyTemplateChoice, requestTemplateChange. */
  const [pendingTemplate,setPendingTemplate]=useState(null);
  /* Trạng thái «confirmCommon» được cập nhật qua «setConfirmCommon» trong «RentalContractEditor». K00635 · Nơi đặt lại gồm executeApplyCommon. */
  const [confirmCommon,setConfirmCommon]=useState(false);
  /* Trạng thái «scanBusy» được cập nhật qua «setScanBusy». K00636 · Nơi đặt lại gồm handleScanWorking. */
  const [scanBusy,setScanBusy]=useState(false);
  /* Trạng thái «scanAppliedNote» được cập nhật qua «setScanAppliedNote» trong «RentalContractEditor». K00637 · Nơi đặt lại gồm applyTemplateChoice, handleApplyScannedTranscript. */
  const [scanAppliedNote,setScanAppliedNote]=useState('');
  /* Giữ «nextOccupant» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const nextOccupant=useRef(1);

  const draft=drafts[selected];
  const landlordPreparing=landlordIdentityStatus==='loading'||landlordIdentityStatus==='scanning';
  const landlordProgress=landlordIdentityStatus==='scanning'
    ? 'Đang lấy thông tin CCCD Bên A. Bạn có thể tiếp tục nhập thông tin.'
    : 'Đang kiểm tra thông tin CCCD Bên A…';
  const occupants=contractOccupants(draft);
  const mode=draft.sourceMode;
  const isHouse=draft.template===HOUSE_RENTAL_TEMPLATE;
  /* Tính lại «blanks» khi phụ thuộc thay đổi, gồm «draft.terms». */
  /* Điểm gọi chính gồm «contractBlanks». */
  const blanks=useMemo(()=>contractBlanks(draft.terms),[draft.terms]);
  const room=rooms.find(r=>r.roomId===selected)||rooms[0];
  const roomErrors=errors[selected]||{};
  const currentScanSession=scanSessions[selected]||{step:1,files:[],consent:false,pages:[],activePageId:null};

  /* Hiệu ứng liên quan đến «setScanAppliedNote», «setPendingTemplate», «setConfirmCommon» khi phụ thuộc thay đổi, gồm «selected». */
  useEffect(()=>{
    setScanAppliedNote('');
    setPendingTemplate(null);
    setConfirmCommon(false);
    setOpenClauses(new Set(['1']));
  },[selected]);

  useEffect(()=>{
    if(mode!=='scan'||step!==CONTRACT_STEP.SOURCE){
      onScanVerifyWideChange?.(false);
    }
  },[mode,step,onScanVerifyWideChange]);

  /*
   * Điểm gọi chính gồm «onWorkingChange».
   * Nhận «working» từ bên gọi.
   * Các lời gọi cập nhật gồm «setScanBusy».
   * H00741 nhận thao tác từ E00552.
   */
  const handleScanWorking=working=>{
    setScanBusy(working);
    onWorkingChange?.(working);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «typeof updater==='function'».
   * Nhận «updater» từ bên gọi.
   * Điểm gọi chính gồm «updater».
   * Các lời gọi cập nhật gồm «setScanSessions».
   * H00742 nhận thao tác từ E00550.
   */
  const updateScanSession=updater=>{
    setScanSessions?.(prev=>{
      const base=prev[selected]||{step:1,files:[],consent:false,pages:[],activePageId:null};
      const next=typeof updater==='function'?updater(base):updater;
      return {...prev,[selected]:next};
    });
  };

  const landlordHasError=Boolean(
    roomErrors.landlordName||roomErrors.landlordPhone||roomErrors.landlordBirthDate
    ||roomErrors.landlordAddress||roomErrors.landlordIdentity
    ||roomErrors.landlordIdentityDate||roomErrors.landlordIdentityPlace
  );
  const landlordNeedsInput=!draft.landlordName?.trim()||!draft.landlordPhone?.trim()||landlordHasError;
  const showLandlordFields=landlordExpanded||landlordNeedsInput||isHouse;

  const tenantExtraHasDataOrError=Boolean(
    draft.tenantBirthDate||draft.tenantIdentityDate||draft.tenantIdentityPlace
    ||roomErrors.tenantBirthDate||roomErrors.tenantIdentityDate||roomErrors.tenantIdentityPlace
  );
  const showTenantExtra=tenantExtraOpen||tenantExtraHasDataOrError;

  /* Tính lại «systemSections» khi phụ thuộc thay đổi, gồm «draft.template», «draft.terms». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «draft.template==='OWNER_SCAN'».
   * Điểm gọi chính gồm «parseSystemTermsSections».
   */
  const systemSections=useMemo(()=>{
    if(draft.template==='OWNER_SCAN')return null;
    return parseSystemTermsSections(draft.terms);
  },[draft.template,draft.terms]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «LANDLORD_IDENTITY_FIELDS.includes(key)», «key==='reviewed'», «key!=='reviewed'».
   * Nhận «key», «value» từ bên gọi.
   * Điểm gọi chính gồm «LANDLORD_IDENTITY_FIELDS.includes», «clearError».
   * Các lời gọi cập nhật gồm «setDrafts».
   * Điểm gọi trong mã gồm «changeMode», «updateClauseBody».
   * H00744 nhận thao tác từ E00566, E00569, E00570.
   */
  const update=(key,value)=>{
    if(key.startsWith('landlord'))setLandlordExpanded(true);
    setDrafts(previous=>({
      ...previous,
      [selected]:{
        ...previous[selected],
        [key]:value,
        ...(LANDLORD_IDENTITY_FIELDS.includes(key)
          ? {editedLandlordFields:{...previous[selected].editedLandlordFields,[key]:true}}
          : {}),
        ...(key==='reviewed'?{}:{reviewed:false}),
      },
    }));
    clearError?.(selected,key);
    if(key!=='reviewed')clearError?.(selected,'reviewed');
  };

  /*
   * Điểm gọi chính gồm «change», «clearError».
   * Nhận «change», «include» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDrafts».
   * Điểm gọi trong mã gồm «addOccupant», «chooseOccupants», «applyIdentity».
   * H00745 nhận thao tác từ E00563.
   */
  const updateOccupants=(change,include)=>{
    setDrafts(previous=>({
      ...previous,
      [selected]:{
        ...previous[selected],
        includeOccupants:include??previous[selected].includeOccupants,
        additionalOccupants:change(previous[selected].additionalOccupants),
        reviewed:false,
      },
    }));
    clearError?.(selected,'additionalOccupants');
    clearError?.(selected,'reviewed');
  };

  /*
   * Điểm gọi chính gồm «updateOccupants».
   * Điểm gọi trong mã gồm «chooseOccupants».
   * H00746 nhận thao tác từ E00565.
   */
  const addOccupant=()=>{
    const key=`new-${nextOccupant.current++}`;
    updateOccupants(people=>[...people,{key,name:'',identity:''}],true);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «include&&!draft.additionalOccupants.length».
   * Nhận «include» từ bên gọi.
   * Điểm gọi chính gồm «addOccupant», «updateOccupants», «clearError».
   * H00747 nhận thao tác từ E00561.
   */
  const chooseOccupants=include=>{
    if(include&&!draft.additionalOccupants.length)addOccupant();
    else updateOccupants(people=>people,include);
    clearError?.(selected,'tenantIdentity');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «occupant», «person.key!==occupant.key», «birthDate||identityDate||identityPlace».
   * Nhận «{name,identity,address,birthDate,identityDate,identityPlace}», «occupant=null» từ bên gọi.
   * Điểm gọi chính gồm «updateOccupants», «people.map», «filter», «Boolean», «trim», «String».
   * Các lời gọi cập nhật gồm «setDrafts», «setTenantExtraOpen».
   * H00748 nhận thao tác từ E00560, E00564.
   */
  const applyIdentity=({name,identity,address,birthDate,identityDate,identityPlace},occupant=null)=>{
    const fields={name,identity,address,birthDate,identityDate};
    if(occupant){
      updateOccupants(people=>people.map(person=>{
        if(person.key!==occupant.key)return person;
        const updates=Object.entries(fields).filter(([,value])=>Boolean(value&&String(value).trim()));
        return {...person,...Object.fromEntries(updates)};
      }));
      return;
    }
    const values={tenantName:name,tenantIdentity:identity,tenantAddress:address,tenantBirthDate:birthDate,
      tenantIdentityDate:identityDate,tenantIdentityPlace:identityPlace};
    setDrafts(previous=>{
      const current=previous[selected];
      const updates=Object.entries(values).filter(([,value])=>Boolean(value&&String(value).trim()));
      return {...previous,[selected]:{...current,...Object.fromEntries(updates),reviewed:false}};
    });
    if(birthDate||identityDate||identityPlace){
      setTenantExtraOpen(true);
    }
    for(const key of Object.keys(values))clearError?.(selected,key);
    clearError?.(selected,'reviewed');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!draft.terms?.trim()», «draft.template==='OWNER_SCAN'», «!baseTemplate».
   * Điểm gọi chính gồm «draft.terms.trim», «catalog.templates.find», «baseTemplate.terms.trim».
   * Điểm gọi trong mã gồm «RentalContractEditor», «requestTemplateChange».
   * H00749 được tham chiếu từ RentalContractEditor, requestTemplateChange.
   */
  const isTermsCustomized=()=>{
    if(!draft.terms?.trim())return false;
    if(draft.template==='OWNER_SCAN')return true;
    const baseTemplate=catalog?.templates.find(t=>t.id===draft.template);
    if(!baseTemplate)return true;
    return draft.terms.trim()!==baseTemplate.terms.trim();
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «next!==mode».
   * Nhận «next» từ bên gọi.
   * Điểm gọi chính gồm «update», «clearError».
   * Các lời gọi cập nhật gồm «setPendingTemplate».
   * H00750 nhận thao tác từ E00545, E00546.
   */
  const changeMode=next=>{
    setPendingTemplate(null);
    if(next!==mode)update('sourceMode',next);
    clearError?.(selected,'source');
  };

  /*
   * Điểm gọi chính gồm «clearError».
   * Nhận «template» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDrafts», «setPendingTemplate», «setScanAppliedNote», «setOpenClauses».
   * Điểm gọi trong mã gồm «requestTemplateChange».
   * H00751 nhận thao tác từ E00555.
   */
  const applyTemplateChoice=template=>{
    setDrafts(previous=>({
      ...previous,
      [selected]:{
        ...previous[selected],
        template:template.id,
        sourceMode:'template',
        terms:template.terms,
        sourceName:'',
        fullScannedTranscript:'',
        scanFullDocument:false,
        blankValues:{},
        reviewed:false,
      },
    }));
    clearError?.(selected,'terms');
    clearError?.(selected,'source');
    clearError?.(selected,'reviewed');
    setPendingTemplate(null);
    setScanAppliedNote('');
    setOpenClauses(new Set(['1']));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «id===draft.template», «!template», «isTermsCustomized()».
   * Nhận «id» · định danh từ bên gọi.
   * Điểm gọi chính gồm «catalog.templates.find», «isTermsCustomized», «applyTemplateChoice».
   * Các lời gọi cập nhật gồm «setPendingTemplate».
   * H00752 nhận thao tác từ E00548.
   */
  const requestTemplateChange=id=>{
    if(id===draft.template)return;
    const template=catalog?.templates.find(t=>t.id===id);
    if(!template)return;
    if(isTermsCustomized()){
      setPendingTemplate(template);
      return;
    }
    applyTemplateChoice(template);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!systemSections», «idx===index».
   * Nhận «index», «newBody» từ bên gọi.
   * Điểm gọi chính gồm «systemSections.map», «update», «serializeSystemTermsSections».
   * H00753 nhận thao tác từ E00580.
   */
  const updateClauseBody=(index,newBody)=>{
    if(!systemSections)return;
    const next=systemSections.map((sec,idx)=>idx===index?{...sec,body:newBody}:sec);
    update('terms',serializeSystemTermsSections(next));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «next.has(clauseIndex)».
   * Nhận «clauseIndex» từ bên gọi.
   * Điểm gọi chính gồm «next.has», «next.delete», «next.add».
   * Các lời gọi cập nhật gồm «setOpenClauses».
   * H00754 nhận thao tác từ E00579.
   */
  const toggleClause=clauseIndex=>{
    setOpenClauses(previous=>{
      const next=new Set(previous);
      if(next.has(clauseIndex))next.delete(clauseIndex);
      else next.add(clauseIndex);
      return next;
    });
  };

  const allClausesOpen=Boolean(systemSections&&systemSections.every(sec=>openClauses.has(sec.index)));
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!systemSections», «allClausesOpen».
   * Điểm gọi chính gồm «systemSections.map».
   * Các lời gọi cập nhật gồm «setOpenClauses».
   * H00755 nhận thao tác từ E00578.
   */
  const toggleAllClauses=()=>{
    if(!systemSections)return;
    setOpenClauses(allClausesOpen?new Set():new Set(systemSections.map(sec=>sec.index)));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «previous[selected].terms===terms».
   * Nhận «{terms,fullScannedTranscript,sourceName,scanFullDocument}» từ bên gọi.
   * Điểm gọi chính gồm «clearError».
   * Các lời gọi cập nhật gồm «setDrafts», «setPendingTemplate», «setScanAppliedNote».
   * H00756 nhận thao tác từ E00551.
   */
  const handleApplyScannedTranscript=({terms,fullScannedTranscript,sourceName,scanFullDocument})=>{
    setDrafts(previous=>({
      ...previous,
      [selected]:{
        ...previous[selected],
        template:'OWNER_SCAN',
        sourceMode:'scan',
        terms,
        fullScannedTranscript,
        sourceName,
        scanFullDocument,
        blankValues:previous[selected].terms===terms?previous[selected].blankValues:{},
        reviewed:false,
      },
    }));
    clearError?.(selected,'terms');
    clearError?.(selected,'source');
    clearError?.(selected,'reviewed');
    setPendingTemplate(null);
    setScanAppliedNote(`Đã áp dụng mẫu cho phòng ${room.roomNumber}. Bấm Tiếp tục để điền thông tin.`);
  };

  const otherRoomsHaveCustomTerms=rooms.some(r=>{
    if(r.roomId===selected)return false;
    const other=drafts[r.roomId];
    if(!other?.terms?.trim())return false;
    const base=catalog?.templates.find(t=>t.id===other.template);
    return other.template==='OWNER_SCAN'||!base||other.terms.trim()!==base.terms.trim();
  });

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «d.template===draft.template&&d.terms===draft.terms».
   * Điểm gọi chính gồm «map».
   * Các lời gọi cập nhật gồm «setDrafts», «setConfirmCommon».
   * H00757 nhận thao tác từ E00582, E00584.
   */
  const executeApplyCommon=()=>{
    setDrafts(previous=>Object.fromEntries(Object.entries(previous).map(([id,d])=>[
      id,
      {
        ...d,
        terms:draft.terms,
        template:draft.template,
        sourceMode:draft.sourceMode,
        sourceName:draft.sourceName,
        fullScannedTranscript:draft.fullScannedTranscript,
        scanFullDocument:draft.scanFullDocument,
        blankValues:d.template===draft.template&&d.terms===draft.terms?d.blankValues:{},
        contractDate:draft.contractDate,
        landlordName:draft.landlordName,
        landlordPhone:draft.landlordPhone,
        landlordBirthDate:draft.landlordBirthDate,
        landlordAddress:draft.landlordAddress,
        landlordIdentity:draft.landlordIdentity,
        landlordIdentityDate:draft.landlordIdentityDate,
        landlordIdentityPlace:draft.landlordIdentityPlace,
        editedLandlordFields:draft.editedLandlordFields,
        paymentMethod:draft.paymentMethod,
        internetPrice:draft.internetPrice,
        servicePrice:draft.servicePrice,
        reviewed:false,
      },
    ])));
    setConfirmCommon(false);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «multiline», «fullWidth», «error».
   * Nhận «key», «giá trị theo khai báo» từ bên gọi.
   * Điểm gọi chính gồm «Boolean».
   * Trả về cây giao diện cho React render.
   * Điểm gọi trong mã gồm «RentalContractEditor», «field».
   * H00758 được tham chiếu từ RentalContractEditor, field.
   */
  const renderField=(key,{required=false,maxLength=150,type='text',placeholder='',autoComplete='off',fullWidth=false,labelText,multiline=false,
    id=`contract-${selected}-${key}`,error=roomErrors[key],value=draft[key],onChange=value=>update(key,value),...props}={})=>{
    const Control=multiline?'textarea':'input';
    return (
      <div className={`rc-field ${fullWidth?'is-full':''}`} key={key}>
        <label htmlFor={id}>
          {labelText||CONTRACT_LABELS[key]}
          {required&&<span className="rc-req" aria-hidden="true"> *</span>}
        </label>
        <Control
          id={id}
          value={value||''}
          /* «placeholder» · xét item.key===person.key. E00544 → H00760. */ onChange={e=>onChange(e.target.value)}
          type={multiline?undefined:type}
          maxLength={maxLength}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error?`${id}-error`:undefined}
          {...props}
        />
        {error&&<small id={`${id}-error`} className="rc-error" role="alert">{error}</small>}
      </div>
    );
  };

  return (
    <fieldset disabled={scanBusy} className="rc-lock rc-step-panel" tabIndex={-1}
      aria-label={CONTRACT_STEPS.find(item=>item.id===step)?.label}>
      {step===CONTRACT_STEP.SOURCE&&(
        <div className="rc-step-stack">
          <section className="rc-card" aria-labelledby={`rc-source-heading-${selected}`}>
            <div className="rc-card-head">
              <div className="rc-card-title-row">
                <FileText size={17} aria-hidden="true"/>
                <div>
                  <h3 id={`rc-source-heading-${selected}`}>Chọn mẫu hợp đồng</h3>
                  <p>Chọn mẫu có sẵn hoặc quét mẫu hợp đồng của bạn từ ảnh hay PDF.</p>
                </div>
              </div>
            </div>

            <div className="rc-modes" role="group" aria-label="Cách tạo hợp đồng">
              <MotionButton type="button" aria-pressed={mode==='template'} /* «Mẫu hệ thống» · hiển thị phụ thuộc step===CONTRACT_STEP.SOURCE · xét next!==mode · cập nhật qua setPendingTemplate. E00545 → H00750. */ onClick={()=>changeMode('template')}>
                <FileText size={16}/> Mẫu hệ thống
              </MotionButton>
              <MotionButton type="button" aria-pressed={mode==='scan'} /* «Quét mẫu của tôi» · hiển thị phụ thuộc step===CONTRACT_STEP.SOURCE · xét next!==mode · cập nhật qua setPendingTemplate. E00546 → H00750. */ onClick={()=>changeMode('scan')}>
                <ScanLine size={16}/> Quét mẫu của tôi
              </MotionButton>
            </div>

            {landlordPreparing&&(
              <div className="rc-consent-box">
                <p className="rc-consent-sub" role="status">{landlordProgress}</p>
                <MotionButton type="button" className="p-button rc-btn-compact" /* «Bỏ qua bước đọc CCCD» · hiển thị phụ thuộc landlordPreparing. E00547. Tra nơi truyền E00807. */ onClick={onSkipLandlordPreparation}>
                  Bỏ qua bước đọc CCCD
                </MotionButton>
              </div>
            )}
            {!landlordPreparing&&landlordScanError&&(
              <p className="rc-error" role="alert">{landlordScanError}</p>
            )}
            {landlordIdentityStatus==='available'&&!landlordScanError&&draft.landlordIdentity&&draft.landlordAddress&&(
              <p className="rc-success-note" role="status">Đã đọc CCCD Bên A. Hãy kiểm tra ở bước Hai bên.</p>
            )}

            {mode==='template'?(
              <fieldset className="rc-template-picker">
                <legend className="rm-sr-only">Mẫu hợp đồng có sẵn</legend>
                {catalog ? <div className="rc-template-grid">
                  {catalog.templates.map(template=>{
                    const titleId=`contract-${selected}-template-${template.id}`;
                    const isHouseCard=template.id===HOUSE_RENTAL_TEMPLATE;
                    return <label className="rc-template-option" key={template.id}>
                      <input type="radio" name={`contract-template-${selected}`} value={template.id}
                        aria-labelledby={titleId} checked={draft.template===template.id}
                        /* hiển thị phụ thuộc nhánh của catalog · xét id===draft.template · cập nhật qua setPendingTemplate. E00548 → H00752. */ onChange={()=>requestTemplateChange(template.id)}/>
                      <span className={'rc-template-thumbnail'+(isHouseCard?' is-house':'')} aria-hidden="true">
                        <span className="rc-template-paper-title"/>
                        {Array.from({length:isHouseCard?4:3},(_,index)=><span key={index}/>)}
                      </span>
                      <span className="rc-template-option-copy">
                        <strong id={titleId}>{template.name}</strong>
                        <small>{template.description}</small>
                      </span>
                    </label>;
                  })}
                </div> : !catalogError&&<p role="status">Đang tải mẫu hợp đồng…</p>}
                {catalogError&&(
                  <div className="rc-inline-alert is-error" role="alert">
                    <span>{catalogError}</span>
                    <MotionButton className="p-button rc-btn-compact" type="button" /* «Tải lại mẫu» · hiển thị phụ thuộc catalogError. E00549. Tra nơi truyền E00808. */ onClick={onRetryCatalog}>Tải lại mẫu</MotionButton>
                  </div>
                )}
              </fieldset>
            ):(
              <RentalContractScanPanel
                roomId={selected}
                roomNumber={room.roomNumber}
                currentTerms={isTermsCustomized()?draft.terms:''}
                scanAvailable={Boolean(catalog?.scanAvailable)}
                scanProvider={catalog?.scanProvider}
                session={currentScanSession}
                /* hiển thị phụ thuộc nhánh của mode==='template' · xét typeof updater==='function' · cập nhật qua setScanSessions. E00550 → H00742. */ onSessionChange={updateScanSession}
                /* hiển thị phụ thuộc nhánh của mode==='template' · xét previous[selected].terms===terms · cập nhật qua setDrafts, setPendingTemplate, setScanAppliedNote. E00551 → H00756. */ onApply={handleApplyScannedTranscript}
                /* hiển thị phụ thuộc nhánh của mode==='template' · cập nhật qua setScanBusy. E00552 → H00741. Tra nơi truyền E00809. */ onWorkingChange={handleScanWorking}
                /* hiển thị phụ thuộc nhánh của mode==='template'. E00553. Tra nơi truyền E00810. */ onVerifyActiveChange={onScanVerifyWideChange}
              />
            )}

            {pendingTemplate&&(
              <div className="rc-inline-alert is-warning" role="alertdialog" aria-label="Xác nhận đổi mẫu hợp đồng">
                <div className="rc-inline-alert-copy">
                  <AlertTriangle size={16} aria-hidden="true"/>
                  <span>Đổi sang mẫu <strong>{pendingTemplate.name}</strong> sẽ ghi đè nội dung điều khoản hiện tại của phòng {room.roomNumber}.</span>
                </div>
                <div className="rc-inline-actions">
                  <MotionButton type="button" className="p-button rc-btn-compact" /* «Hủy» · hiển thị phụ thuộc pendingTemplate · cập nhật qua setPendingTemplate. E00554. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setPendingTemplate(null)}>
                    Hủy
                  </MotionButton>
                  <MotionButton type="button" className="p-button primary rc-btn-compact" /* «Xác nhận đổi mẫu» · hiển thị phụ thuộc pendingTemplate · cập nhật qua setDrafts, setPendingTemplate, setScanAppliedNote. E00555 → H00751. */ onClick={()=>applyTemplateChoice(pendingTemplate)}>
                    Xác nhận đổi mẫu
                  </MotionButton>
                </div>
              </div>
            )}

            {mode==='scan'&&scanAppliedNote&&<p className="rc-success-note" role="status">{scanAppliedNote}</p>}
            {roomErrors.source&&<p className="rc-error" role="alert">{roomErrors.source}</p>}
          </section>
        </div>
      )}

      {/* Hai bên và thông tin điền vào mẫu */}
      {step===CONTRACT_STEP.PARTIES&&(
        <div className="rc-step-stack">
          <section className="rc-card" aria-labelledby={`rc-landlord-heading-${selected}`}>
            <div className="rc-card-head">
              <div className="rc-card-title-row">
                <UserCheck size={17} aria-hidden="true"/>
                <div>
                  <h3 id={`rc-landlord-heading-${selected}`}>Bên cho thuê (Bên A)</h3>
                  <p role="status">
                    {landlordPreparing?landlordProgress:
                      landlordIdentityStatus==='available' ? (
                        landlordScanMode==='QR_ONLY'?'Đã đọc mã QR bằng ZXing. Hãy kiểm tra thông tin Bên A.':
                        landlordScanMode==='VLM_ONLY'?'AI đã đọc ảnh CCCD. Hãy kiểm tra thông tin Bên A.':
                        landlordScanMode==='QR_PLUS_VLM'?'Đã đọc mã QR và bổ sung thông tin bằng AI. Hãy kiểm tra lại.':
                        'Đã đọc CCCD Bên A. Hãy kiểm tra lại thông tin.'
                      ):'Bạn có thể chọn ảnh CCCD rõ hơn hoặc điền thông tin Bên A.'}
                  </p>
                </div>
              </div>
              {!landlordNeedsInput&&!isHouse&&(
                <MotionButton
                  type="button"
                  className="p-button rc-btn-compact"
                  aria-expanded={showLandlordFields}
                  /* hiển thị phụ thuộc !landlordNeedsInput&&!isHouse · cập nhật qua setLandlordExpanded. E00556. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setLandlordExpanded(v=>!v)}
                >
                  {showLandlordFields?<><ChevronUp size={14}/> Thu gọn</>:<><Pencil size={14}/> Chỉnh sửa</>}
                </MotionButton>
              )}
            </div>

            {landlordPreparing&&(
              <MotionButton type="button" className="p-button rc-btn-compact" /* «Bỏ qua bước đọc CCCD» · hiển thị phụ thuộc landlordPreparing. E00557. Tra nơi truyền E00807. */ onClick={onSkipLandlordPreparation}>
                Bỏ qua bước đọc CCCD
              </MotionButton>
            )}
            {catalog?.tenantIdentityScanAvailable&&!landlordPreparing&&
              (!draft.landlordIdentity||!draft.landlordAddress)&&(
                <div className="rc-consent-box">
                  <p id={`rc-landlord-scan-help-${selected}`} className="rc-consent-sub">
                    Nếu mã QR thiếu thông tin, NestHub chỉ gửi ảnh mặt trước CCCD đã nộp tới {catalog.tenantIdentityScanProvider||'dịch vụ đọc ảnh'} để AI đọc.
                  </p>
                  <MotionButton
                    type="button"
                    className="p-button rc-btn-compact"
                    aria-describedby={`rc-landlord-scan-help-${selected}`}
                    /* hiển thị phụ thuộc biểu thức tại chỗ. E00558. Tra nơi truyền E00805. */ onClick={onScanLandlordIdentity}
                  >
                    <ScanLine size={14} aria-hidden="true"/>
                    {landlordScanError?'Quét lại ảnh đã nộp':'Quét ảnh đã nộp'}
                  </MotionButton>
                </div>
              )}
            {landlordScanError&&<p className="rc-error" role="alert">{landlordScanError}</p>}
            {!landlordPreparing&&(!draft.landlordIdentity||!draft.landlordAddress)&&(
              <TenantIdentityUpload key={`landlord-${selected}`} roomId={selected}
                available={catalog?.tenantIdentityScanAvailable===true}
                scanProvider={catalog?.tenantIdentityScanProvider} label="Mặt trước CCCD bên cho thuê" frontOnly
                /* «Ảnh CCCD bên cho thuê» · hiển thị phụ thuộc !landlordPreparing&&(!draft.landlordIdentity||!draft.landlordAddress). E00559. Tra nơi truyền E00806. */ onRead={onLandlordCardRead}/>
            )}

            {!showLandlordFields?(
              <dl className="rc-summary-dl">
                <div>
                  <dt>Ông / Bà</dt>
                  <dd>{draft.landlordName}</dd>
                </div>
                <div>
                  <dt>Số điện thoại</dt>
                  <dd>{draft.landlordPhone}</dd>
                </div>
                {draft.landlordIdentity&&(
                  <div>
                    <dt>CMND / CCCD</dt>
                    <dd>{draft.landlordIdentity}</dd>
                  </div>
                )}
                {draft.landlordBirthDate&&(
                  <div>
                    <dt>Sinh ngày</dt>
                    <dd>{formatContractDate(draft.landlordBirthDate)}</dd>
                  </div>
                )}
                {draft.landlordAddress&&(
                  <div className="is-full">
                    <dt>Nơi đăng ký HK</dt>
                    <dd>{draft.landlordAddress}</dd>
                  </div>
                )}
                {user?.email&&!draft.landlordAddress&&(
                  <div>
                    <dt>Email tài khoản</dt>
                    <dd>{user.email}</dd>
                  </div>
                )}
              </dl>
            ):(
              <div className="rc-grid">
                {renderField('landlordName',{required:true,labelText:'Ông / Bà (Họ tên Bên A)',placeholder:'Nhập họ tên bên cho thuê'})}
                {renderField('landlordPhone',{required:true,maxLength:20,type:'tel',labelText:'Số điện thoại',placeholder:'Ví dụ: 0901234567'})}
                {!isHouse&&renderField('landlordBirthDate',{type:'date',min:'1900-01-01',max:'2100-12-31',labelText:'Sinh ngày'})}
                {renderField('landlordIdentity',{maxLength:30,labelText:'CMND / CCCD số',placeholder:'Nhập số CMND hoặc CCCD'})}
                {!isHouse&&renderField('landlordIdentityDate',{type:'date',min:'1950-01-01',max:'2100-12-31',labelText:'Ngày cấp'})}
                {!isHouse&&renderField('landlordIdentityPlace',{maxLength:150,labelText:'Nơi cấp',placeholder:'Ví dụ: Cục CSQLHC về TTXH'})}
                {renderField('landlordAddress',{maxLength:300,fullWidth:true,labelText:'Nơi đăng ký HK',placeholder:'Địa chỉ hộ khẩu thường trú của Bên A'})}
              </div>
            )}
          </section>

          <section className="rc-card" aria-labelledby={`rc-tenant-heading-${selected}`}>
            <div className="rc-card-head">
              <div className="rc-card-title-row">
                <Users size={17} aria-hidden="true"/>
                <div>
                  <h3 id={`rc-tenant-heading-${selected}`}>Bên thuê (Bên B) — Phòng {room.roomNumber}</h3>
                  <p>Điền thông tin người thuê chính và từng người ở cùng.</p>
                </div>
              </div>
            </div>
            <div className="rc-grid">
              <TenantIdentityUpload key={selected} roomId={selected} available={catalog?.tenantIdentityScanAvailable===true}
                scanProvider={catalog?.tenantIdentityScanProvider} label="Ảnh CCCD người thuê chính" /* «Ảnh CCCD người thuê chính» · hiển thị phụ thuộc step===CONTRACT_STEP.PARTIES · xét occupant · cập nhật qua setDrafts, setTenantExtraOpen. E00560 → H00748. */ onRead={details=>applyIdentity(details)}/>
              {renderField('tenantName',{required:true,labelText:'Ông / Bà (Họ tên Bên B)',placeholder:'Nhập họ và tên người thuê'})}
              {renderField('tenantPhone',{required:true,maxLength:20,type:'tel',labelText:'Số điện thoại',placeholder:'Nhập số điện thoại liên hệ'})}
              {renderField('tenantEmail',{maxLength:255,type:'email',labelText:'Email người thuê',placeholder:'Nhập email để nhận hóa đơn'})}
              {renderField('tenantIdentity',{required:occupants.length>0,maxLength:30,labelText:'Số CMND / CCCD',inputMode:'numeric'})}
              {renderField('tenantAddress',{maxLength:300,labelText:'Nơi đăng ký HK thường trú',placeholder:'Địa chỉ thường trú hoặc liên hệ'})}
              <div className="rc-field">
                <label htmlFor={`contract-${selected}-occupants`}>Số người ở</label>
                <select id={`contract-${selected}-occupants`} value={draft.includeOccupants?'multiple':'single'}
                  /* hiển thị phụ thuộc step===CONTRACT_STEP.PARTIES · xét include&&!draft.additionalOccupants.length. E00561 → H00747. */ onChange={event=>chooseOccupants(event.target.value==='multiple')}>
                  <option value="single">1 người · Chỉ người thuê chính</option>
                  <option value="multiple">{occupants.length ? `${occupants.length+1} người · Có người ở cùng` : 'Có người ở cùng'}</option>
                </select>
              </div>
            </div>

            <ContractGroupStatusCard
              preview={{
                propertyName: property?.name || catalog?.propertyName || room?.propertyName || '',
                roomNumber: room?.roomNumber || '',
                tenantEmail: draft.tenantEmail || '',
              }}
            />

            {!isHouse&&<div className="rc-subtoggle-wrap">
              <button
                type="button"
                className="rc-subtoggle-btn"
                aria-expanded={showTenantExtra}
                /* hiển thị phụ thuộc !isHouse · cập nhật qua setTenantExtraOpen. E00562. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setTenantExtraOpen(v=>!v)}
              >
                {showTenantExtra?<ChevronUp size={14} aria-hidden="true"/>:<ChevronDown size={14} aria-hidden="true"/>}
                <span>Thông tin bổ sung theo mẫu hợp đồng (Ngày sinh, ngày cấp &amp; nơi cấp CMND)</span>
              </button>
              {showTenantExtra&&(
                <div className="rc-grid rc-subtoggle-grid">
                  {renderField('tenantBirthDate',{type:'date',min:'1900-01-01',max:'2100-12-31',labelText:'Sinh ngày'})}
                  {renderField('tenantIdentityDate',{type:'date',min:'1950-01-01',max:'2100-12-31',labelText:'Ngày cấp CMND / CCCD'})}
                  {renderField('tenantIdentityPlace',{maxLength:150,fullWidth:true,labelText:'Nơi cấp CMND / CCCD',placeholder:'Ví dụ: Cục CSQLHC về TTXH'})}
                </div>
              )}
            </div>}
          </section>

          {occupants.map((person,index)=>{
            const personId=`contract-${selected}-${person.key}`;
            /*
             * Điểm gọi chính gồm «renderField».
             * Nhận «key», «labelText», «options» từ bên gọi.
             * Điểm gọi trong mã gồm «RentalContractEditor».
             * H00759 được tham chiếu từ RentalContractEditor.
             */
            const field=(key,labelText,options)=>renderField(key,{
              id:`${personId}-${key}`,labelText,value:person[key]??'',
              error:roomErrors.additionalOccupants?.[index]?.[key]??null,
              /*
               * Các điều kiện ảnh hưởng đến kết quả gồm «item.key===person.key».
               * Nhận «value» từ bên gọi.
               * Điểm gọi chính gồm «updateOccupants», «people.map».
               * H00760 nhận thao tác từ E00544.
               */
              onChange:value=>updateOccupants(people=>people.map(item=>item.key===person.key?{...item,[key]:value}:item)),
              ...options,
            });
            return (
              <section key={personId} className="rc-card" aria-labelledby={personId}>
                <div className="rc-card-head">
                  <h3 id={personId}>Người ở cùng {index+1}</h3>
                  {occupants.length>1&&<MotionButton type="button" className="p-button rc-btn-compact"
                    aria-label={`Bỏ người ở cùng ${index+1}`}
                    /* hiển thị phụ thuộc occupants.length>1 · cập nhật qua setDrafts. E00563 → H00745. */ onClick={()=>updateOccupants(people=>people.filter(item=>item.key!==person.key))}>Bỏ</MotionButton>}
                </div>
                <div className="rc-grid">
                  <TenantIdentityUpload roomId={selected} available={catalog?.tenantIdentityScanAvailable===true}
                    scanProvider={catalog?.tenantIdentityScanProvider} label={`Ảnh CCCD người ở cùng ${index+1}`}
                    /* hiển thị phụ thuộc step===CONTRACT_STEP.PARTIES · xét occupant · cập nhật qua setDrafts, setTenantExtraOpen. E00564 → H00748. */ onRead={details=>applyIdentity(details,person)}/>
                  {field('name','Họ và tên',{required:true})}
                  {field('identity','Số CMND / CCCD',{required:true,maxLength:12,inputMode:'numeric'})}
                  {field('phone','Số điện thoại',{type:'tel',maxLength:20})}
                  {field('address','Nơi đăng ký HK thường trú',{maxLength:300})}
                  {field('birthDate','Ngày sinh',{type:'date'})}
                  {field('identityDate','Ngày cấp CMND / CCCD',{type:'date'})}
                </div>
              </section>
            );
          })}
          {occupants.length>0&&occupants.length<MAX_ADDITIONAL_OCCUPANTS&&
            <MotionButton type="button" className="p-button" /* «Thêm người ở cùng» · hiển thị phụ thuộc occupants.length>0&&occupants.length<MAX_ADDITIONAL_OCCUPANTS. E00565 → H00746. */ onClick={addOccupant}>Thêm người ở cùng</MotionButton>}

          {blanks.length>0&&<section className="rc-card" aria-labelledby={`rc-blanks-${selected}`}>
            <div className="rc-card-head"><div className="rc-card-title-row"><div>
              <h3 id={`rc-blanks-${selected}`}>Điền chỗ trống trong mẫu</h3>
              <p>Thông tin nhập ở đây sẽ xuất hiện đúng vị trí trong hợp đồng. Có thể để trống mục dành để ký tay.</p>
            </div></div></div>
            <div className="rc-grid">
              {blanks.map((blank,index)=>{
                const id=`rc-blank-${selected}-${index}`;
                return <div className="rc-field is-full" key={blank.key}>
                  <label htmlFor={id}>Dòng {blank.line+1}{blank.total>1?` · Chỗ trống ${blank.position}/${blank.total}`:''}</label>
                  <small id={`${id}-context`} className="rc-blank-context">
                    {blank.context.slice(0,blank.start)}<mark>{blank.token||'…'}</mark>{blank.context.slice(blank.start+blank.token.length)}
                  </small>
                  <input id={id} value={draft.blankValues?.[blank.key]||''} maxLength={2000}
                    aria-invalid={Boolean(roomErrors.blankValues)} aria-describedby={`${id}-context${roomErrors.blankValues?` rc-blanks-error-${selected}`:''}`}
                    /* hiển thị phụ thuộc blanks.length>0 · xét LANDLORD_IDENTITY_FIELDS.includes(key) · cập nhật qua setDrafts. E00566 → H00744. */ onChange={e=>update('blankValues',{...draft.blankValues,[blank.key]:e.target.value})}/>
                </div>;
              })}
            </div>
            {roomErrors.blankValues&&<p id={`rc-blanks-error-${selected}`} className="rc-error" role="alert">{roomErrors.blankValues}</p>}
          </section>}
        </div>
      )}

      {/* Kỳ thuê và chi phí */}
      {step===CONTRACT_STEP.LEASE&&(
        <div className="rc-step-stack">
          <section className="rc-ref-strip" aria-label="Thông tin phòng tham chiếu">
            <Building2 size={17} aria-hidden="true"/>
            <div>
              <strong>Phòng {room.roomNumber}</strong>
              {room.floor?` · ${room.floor}`:''}
              {room.roomType?` · ${room.roomType}`:''}
              <p>{property?.name||'Nhà trọ'}{property?.address?` — ${property.address}`:''}</p>
            </div>
          </section>

          <section className="rc-card" aria-labelledby={`rc-lease-heading-${selected}`}>
            <div className="rc-card-head">
              <div className="rc-card-title-row">
                <Calendar size={17} aria-hidden="true"/>
                <div>
                  <h3 id={`rc-lease-heading-${selected}`}>Thời gian thuê</h3>
                </div>
              </div>
            </div>
            <div className="rc-grid">
              <div className="rc-field">
                <label htmlFor="bulk-leaseStartDate">Ngày bắt đầu thuê <span className="rc-req" aria-hidden="true">*</span></label>
                <input
                  id="bulk-leaseStartDate"
                  type="date"
                  required
                  min="0001-01-01"
                  max="9999-12-31"
                  value={dates.leaseStartDate||''}
                  /* hiển thị phụ thuộc step===CONTRACT_STEP.LEASE. E00567. Tra nơi truyền E00804. */ onChange={e=>onDateChange('leaseStartDate',e.target.value)}
                  aria-required="true"
                  aria-invalid={Boolean(leaseErrors.leaseStartDate)}
                  aria-describedby={leaseErrors.leaseStartDate?'bulk-leaseStartDate-error':undefined}
                />
                {leaseErrors.leaseStartDate&&<small id="bulk-leaseStartDate-error" className="rc-error" role="alert">{leaseErrors.leaseStartDate}</small>}
              </div>

              <div className="rc-field">
                <label htmlFor="bulk-minimumLeaseMonths">Thời gian thuê tối thiểu (tháng) {!dates.recordedLeaseEndDate&&<span className="rc-req" aria-hidden="true">*</span>}</label>
                <input
                  id="bulk-minimumLeaseMonths"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  required={!dates.recordedLeaseEndDate}
                  value={dates.minimumLeaseMonths}
                  /* hiển thị phụ thuộc step===CONTRACT_STEP.LEASE. E00568. Tra nơi truyền E00804. */ onChange={e=>onDateChange('minimumLeaseMonths',e.target.value)}
                  aria-invalid={Boolean(leaseErrors.minimumLeaseMonths)}
                  aria-describedby={leaseErrors.minimumLeaseMonths?'bulk-minimumLeaseMonths-error':'bulk-lease-end-summary'}
                />
                {leaseErrors.minimumLeaseMonths&&<small id="bulk-minimumLeaseMonths-error" className="rc-error" role="alert">{leaseErrors.minimumLeaseMonths}</small>}
                <small id="bulk-lease-end-summary" role="status">
                  {dates.leaseEndDate
                    ?<>Ngày kết thúc thuê {dates.recordedLeaseEndDate?'đã ghi nhận ':''}là <strong>{formatContractDate(dates.leaseEndDate)}</strong>.</>
                    :'Ngày kết thúc được tính từ ngày bắt đầu và số tháng thuê.'}
                </small>
              </div>

              {isHouse
                ?renderField('contractDate',{type:'date',value:contractToday(),readOnly:true})
                :renderField('contractDate',{type:'date',min:'2000-01-01',max:'2100-12-31',labelText:'Ngày lập hợp đồng (không bắt buộc)'})}
            </div>
          </section>

          <section className="rc-card" aria-labelledby={`rc-finance-heading-${selected}`}>
            <div className="rc-card-head">
              <div className="rc-card-title-row">
                <Coins size={17} aria-hidden="true"/>
                <div>
                  <h3 id={`rc-finance-heading-${selected}`}>Chi phí &amp; thanh toán</h3>
                  <p>Thỏa thuận tiền thuê của đợt này không tự thay đổi giá niêm yết phòng.</p>
                </div>
              </div>
            </div>
            <div className="rc-grid">
              {['rent','deposit'].map(key=>{
                const id=`contract-${selected}-${key}`;
                const error=roomErrors[key];
                return (
                  <div className="rc-field" key={key}>
                    <label htmlFor={id}>{CONTRACT_LABELS[key]} (đ) <span className="rc-req" aria-hidden="true">*</span></label>
                    <VndMoneyInput
                      id={id}
                      value={draft[key]}
                      /* hiển thị phụ thuộc step===CONTRACT_STEP.LEASE · xét LANDLORD_IDENTITY_FIELDS.includes(key) · cập nhật qua setDrafts. E00569 → H00744. */ onChange={e=>update(key,e.target.value)}
                      maxLength={13}
                      aria-required="true"
                      aria-invalid={Boolean(error)}
                      aria-describedby={error?`${id}-error`:undefined}
                    />
                    {error&&<small id={`${id}-error`} className="rc-error" role="alert">{error}</small>}
                  </div>
                );
              })}
              <div className="rc-field">
                <label htmlFor={`contract-${selected}-paymentDay`}>
                  {CONTRACT_LABELS.paymentDay} <span className="rc-req" aria-hidden="true">*</span>
                </label>
                <input
                  id={`contract-${selected}-paymentDay`}
                  type="number"
                  min={1}
                  max={28}
                  maxLength={2}
                  value={draft.paymentDay||''}
                  /* hiển thị phụ thuộc step===CONTRACT_STEP.LEASE · xét LANDLORD_IDENTITY_FIELDS.includes(key) · cập nhật qua setDrafts. E00570 → H00744. */ onChange={e=>update('paymentDay',e.target.value)}
                  aria-required="true"
                  aria-invalid={Boolean(roomErrors.paymentDay)}
                  aria-describedby={roomErrors.paymentDay?`contract-${selected}-paymentDay-error`:`contract-${selected}-paymentDay-hint`}
                />
                <small id={`contract-${selected}-paymentDay-hint`}>Nhập ngày từ 1 đến 28 hằng tháng.</small>
                {roomErrors.paymentDay&&<small id={`contract-${selected}-paymentDay-error`} className="rc-error" role="alert">{roomErrors.paymentDay}</small>}
              </div>
              {renderField('paymentMethod',{maxLength:200,labelText:'Hình thức thanh toán',placeholder:'Ví dụ: Chuyển khoản hoặc tiền mặt'})}
              {isHouse&&renderField('paymentCycle',{maxLength:100,placeholder:'Ví dụ: 1 tháng/lần'})}
              {isHouse&&renderField('firstPaymentDate',{type:'date'})}
            </div>
          </section>

          <section className="rc-card" aria-labelledby={`rc-utilities-heading-${selected}`}>
            <div className="rc-card-head">
              <div className="rc-card-title-row">
                <Zap size={17} aria-hidden="true"/>
                <div>
                  <h3 id={`rc-utilities-heading-${selected}`}>Điện, nước &amp; dịch vụ</h3>
                  <p>Đơn giá sửa ở đây chỉ áp dụng cho hợp đồng này. Để trống để dùng giá của loại phòng.</p>
                </div>
              </div>
            </div>
            <div className="rc-grid">
              <div className="rc-field">
                <label htmlFor={`contract-${selected}-electricityPrice`}>Tiền điện (đ/kWh)</label>
                <VndMoneyInput
                  id={`contract-${selected}-electricityPrice`}
                  value={draft.electricityPrice}
                  onChange={e=>update('electricityPrice',e.target.value)}
                  maxLength={11}
                  placeholder="Theo loại phòng"
                  aria-invalid={Boolean(roomErrors.electricityPrice)}
                />
                <small>Tính theo chỉ số công tơ, thanh toán vào cuối các tháng.</small>
                {roomErrors.electricityPrice&&<small className="rc-error" role="alert">{roomErrors.electricityPrice}</small>}
              </div>

              <div className="rc-field">
                <label htmlFor={`contract-${selected}-initialElectricityReading`}>
                  Chỉ số điện khi bàn giao (kWh) <span className="rc-req" aria-hidden="true">*</span>
                </label>
                <div className="rc-unit-input">
                  <input
                    id={`contract-${selected}-initialElectricityReading`}
                    type="text"
                    inputMode="decimal"
                    maxLength={13}
                    placeholder="Nhập chỉ số công tơ điện hiện tại"
                    value={draft.initialElectricityReading ?? ''}
                    /* «Nhập chỉ số công tơ điện hiện tại» · hiển thị phụ thuộc step===CONTRACT_STEP.LEASE · xét LANDLORD_IDENTITY_FIELDS.includes(key) · cập nhật qua setDrafts. E00572 → H00744. */ onChange={e=>update('initialElectricityReading', e.target.value.replace(',', '.'))}
                    aria-required="true"
                    aria-invalid={Boolean(roomErrors.initialElectricityReading)}
                    aria-describedby={roomErrors.initialElectricityReading
                      ? `contract-${selected}-initialElectricityReading-error`
                      : `contract-${selected}-initialElectricityReading-hint`}
                  />
                  <span className="rc-unit-suffix" aria-hidden="true">kWh</span>
                </div>
                <small id={`contract-${selected}-initialElectricityReading-hint`}>
                  Chỉ số thực tế trên công tơ khi người thuê nhận phòng. Hệ thống sẽ sử dụng làm chỉ số đầu của đợt thuê.
                </small>
                {electricityHandoverHint?.suggestedReading!=null && (
                  <small className="rc-handover-source-note" role="status">
                    Nguồn gợi ý: <strong>{electricityHandoverHint.sourceLabel}</strong>
                    {electricityHandoverHint.recordedOn ? ` (${formatContractDate(electricityHandoverHint.recordedOn)})` : ''}
                    {electricityHandoverHint.previousTenantName ? ` · ${electricityHandoverHint.previousTenantName}` : ''}.
                  </small>
                )}
                {roomErrors.initialElectricityReading&&(
                  <small id={`contract-${selected}-initialElectricityReading-error`} className="rc-error" role="alert">
                    {roomErrors.initialElectricityReading}
                  </small>
                )}
              </div>

              <div className="rc-field">
                <label htmlFor={`contract-${selected}-waterPrice`}>Tiền nước (đ/{draft.waterUnit})</label>
                <VndMoneyInput
                  id={`contract-${selected}-waterPrice`}
                  value={draft.waterPrice}
                  onChange={e=>update('waterPrice',e.target.value)}
                  maxLength={11}
                  placeholder="Theo loại phòng"
                  aria-invalid={Boolean(roomErrors.waterPrice)}
                />
                <small>{isMeteredWaterUnit(draft.waterUnit)?'Tính theo chỉ số đồng hồ nước, thanh toán vào cuối các tháng.':(draft.waterUnit==='phòng'?'Thu cố định theo phòng hằng tháng.':'Thanh toán vào đầu các tháng.')}</small>
                {roomErrors.waterPrice&&<small className="rc-error" role="alert">{roomErrors.waterPrice}</small>}
              </div>

              {isMeteredWaterUnit(draft.waterUnit)&&(
                <div className="rc-field">
                  <label htmlFor={`contract-${selected}-initialWaterReading`}>
                    Chỉ số nước khi bàn giao (m³) <span className="rc-req" aria-hidden="true">*</span>
                  </label>
                  <div className="rc-unit-input">
                    <input
                      id={`contract-${selected}-initialWaterReading`}
                      type="text"
                      inputMode="decimal"
                      maxLength={13}
                      placeholder="Nhập chỉ số đồng hồ nước hiện tại"
                      value={draft.initialWaterReading ?? ''}
                      /* «Nhập chỉ số đồng hồ nước hiện tại» · hiển thị phụ thuộc isMeteredWaterUnit(draft.waterUnit) · xét LANDLORD_IDENTITY_FIELDS.includes(key) · cập nhật qua setDrafts. E00575 → H00744. */ onChange={e=>update('initialWaterReading', e.target.value.replace(',', '.'))}
                      aria-required="true"
                      aria-invalid={Boolean(roomErrors.initialWaterReading)}
                      aria-describedby={roomErrors.initialWaterReading
                        ? `contract-${selected}-initialWaterReading-error`
                        : `contract-${selected}-initialWaterReading-hint`}
                    />
                    <span className="rc-unit-suffix" aria-hidden="true">m³</span>
                  </div>
                  <small id={`contract-${selected}-initialWaterReading-hint`}>
                    Chỉ số thực tế trên đồng hồ nước khi người thuê nhận phòng. Hệ thống sẽ sử dụng làm chỉ số đầu của đợt thuê.
                  </small>
                  {electricityHandoverHint?.suggestedWaterReading!=null && (
                    <small className="rc-handover-source-note" role="status">
                      Nguồn gợi ý: <strong>{electricityHandoverHint.waterSourceLabel}</strong>
                      {electricityHandoverHint.waterRecordedOn ? ` (${formatContractDate(electricityHandoverHint.waterRecordedOn)})` : ''}
                      {electricityHandoverHint.previousTenantName ? ` · ${electricityHandoverHint.previousTenantName}` : ''}.
                    </small>
                  )}
                  {roomErrors.initialWaterReading&&(
                    <small id={`contract-${selected}-initialWaterReading-error`} className="rc-error" role="alert">
                      {roomErrors.initialWaterReading}
                    </small>
                  )}
                </div>
              )}

              <div className="rc-field">
                <label htmlFor={`contract-${selected}-internetPrice`}>Internet / Wifi (đ/phòng/tháng)</label>
                <VndMoneyInput
                  id={`contract-${selected}-internetPrice`}
                  value={draft.internetPrice}
                  /* «Chưa thiết lập» · hiển thị phụ thuộc step===CONTRACT_STEP.LEASE · xét LANDLORD_IDENTITY_FIELDS.includes(key) · cập nhật qua setDrafts. E00576 → H00744. */ onChange={e=>update('internetPrice',e.target.value)}
                  maxLength={11}
                  placeholder="Chưa thiết lập"
                  aria-invalid={Boolean(roomErrors.internetPrice)}
                />
                {roomErrors.internetPrice&&<small className="rc-error" role="alert">{roomErrors.internetPrice}</small>}
              </div>

              <div className="rc-field">
                <label htmlFor={`contract-${selected}-servicePrice`}>Dịch vụ chung (đ/người/tháng)</label>
                <VndMoneyInput
                  id={`contract-${selected}-servicePrice`}
                  value={draft.servicePrice}
                  /* «Chưa thiết lập» · hiển thị phụ thuộc step===CONTRACT_STEP.LEASE · xét LANDLORD_IDENTITY_FIELDS.includes(key) · cập nhật qua setDrafts. E00577 → H00744. */ onChange={e=>update('servicePrice',e.target.value)}
                  maxLength={11}
                  placeholder="Chưa thiết lập"
                  aria-invalid={Boolean(roomErrors.servicePrice)}
                />
                {roomErrors.servicePrice&&<small className="rc-error" role="alert">{roomErrors.servicePrice}</small>}
              </div>
            </div>
          </section>
          {isHouse&&<section className="rc-card" aria-label="Diện tích và trang thiết bị">
            <div className="rc-card-head"><div className="rc-card-title-row"><div>
              <h3>Diện tích và trang thiết bị</h3>
              <p>Lấy từ thông tin phòng {room.roomNumber}.</p>
            </div></div></div>
            <dl className="rc-summary-dl">
              <div><dt>Phần diện tích thuê</dt><dd>{draft.rentalScope||'Chưa có dữ liệu'}</dd></div>
              <div><dt>Trang thiết bị kèm theo</dt><dd>{draft.includedEquipment||'Không có thiết bị ghi nhận'}</dd></div>
            </dl>
          </section>}
        </div>
      )}

      {/* Điều khoản và xác nhận */}
      {step===CONTRACT_STEP.REVIEW&&(
        <div className="rc-step-stack">
          <section className="rc-card" aria-labelledby={`rc-terms-heading-${selected}`}>
            <div className="rc-card-head">
              <div className="rc-card-title-row">
                <div>
                  <h3 id={`rc-terms-heading-${selected}`}>
                    {draft.scanFullDocument?'Nội dung mẫu đã quét':isHouse?'Điều khoản của Mẫu 2':'Trách nhiệm của các bên & trách nhiệm chung'} <span className="rc-req" aria-hidden="true">*</span>
                  </h3>
                  <p>
                    {draft.template==='OWNER_SCAN'
                      ?`Văn bản đã đối chiếu${draft.sourceName?` (${draft.sourceName})`:''}.${blanks.length?' Các ô điền theo mẫu nằm ở bước Hai bên.':''}`
                      :systemSections
                        ?'Mở từng mục để kiểm tra hoặc chỉnh sửa.'
                        :'Chỉnh sửa trực tiếp nội dung điều khoản thỏa thuận.'}
                  </p>
                </div>
              </div>
              {systemSections&&(
                <MotionButton type="button" className="p-button rc-btn-compact" /* hiển thị phụ thuộc systemSections · xét !systemSections · cập nhật qua setOpenClauses. E00578 → H00755. */ onClick={toggleAllClauses}>
                  {allClausesOpen?'Thu gọn tất cả':'Mở tất cả'}
                </MotionButton>
              )}
            </div>

            {systemSections?(
              <div className="rc-clause-list">
                {systemSections.map((sec,idx)=>{
                  const expanded=openClauses.has(sec.index);
                  const clauseId=`contract-${selected}-clause-${sec.index}`;
                  const snippet=sec.body.trim().replace(/\s+/g,' ');
                  return (
                    <div key={sec.index} className={`rc-clause ${expanded?'is-open':''}`}>
                      <button
                        type="button"
                        className="rc-clause-head"
                        aria-expanded={expanded}
                        aria-controls={clauseId}
                        /* hiển thị phụ thuộc nhánh của systemSections · xét next.has(clauseIndex) · cập nhật qua setOpenClauses. E00579 → H00754. */ onClick={()=>toggleClause(sec.index)}
                      >
                        <div className="rc-clause-meta">
                          <strong>{sec.heading}</strong>
                          {!expanded&&snippet&&<span>{snippet}</span>}
                        </div>
                        {expanded?<ChevronUp size={16} aria-hidden="true"/>:<ChevronDown size={16} aria-hidden="true"/>}
                      </button>
                      {expanded&&(
                        <div className="rc-clause-body" id={clauseId}>
                          <label className="rm-sr-only" htmlFor={`${clauseId}-input`}>{sec.heading}</label>
                          <textarea
                            id={`${clauseId}-input`}
                            rows={Math.min(8,Math.max(3,sec.body.split('\n').length+1))}
                            value={sec.body}
                            /* hiển thị phụ thuộc expanded · xét !systemSections. E00580 → H00753. */ onChange={e=>updateClauseBody(idx,e.target.value)}
                            aria-invalid={Boolean(roomErrors.terms)}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ):(
              <div className="rc-field">
                <label className="rm-sr-only" htmlFor={`contract-${selected}-terms`}>Điều khoản thỏa thuận</label>
                <textarea
                  id={`contract-${selected}-terms`}
                  rows={8}
                  maxLength={30000}
                  spellCheck={draft.template!=='OWNER_SCAN'}
                  value={draft.terms||''}
                  /* hiển thị phụ thuộc nhánh của systemSections · xét LANDLORD_IDENTITY_FIELDS.includes(key) · cập nhật qua setDrafts. E00581 → H00744. */ onChange={e=>update('terms',e.target.value)}
                  aria-required="true"
                  aria-invalid={Boolean(roomErrors.terms)}
                  aria-describedby={roomErrors.terms?`contract-${selected}-terms-error`:undefined}
                />
              </div>
            )}

            <div className="rc-terms-foot">
              <small>
                {(draft.terms||'').length.toLocaleString('vi-VN')}/30.000 ký tự
                {draft.fullScannedTranscript&&draft.fullScannedTranscript!==draft.terms
                  ?` · Đang lưu kèm toàn bộ bản chép gốc (${draft.fullScannedTranscript.length.toLocaleString('vi-VN')} ký tự)`:''}
              </small>
              {roomErrors.terms&&<small id={`contract-${selected}-terms-error`} className="rc-error" role="alert">{roomErrors.terms}</small>}
            </div>

            {rooms.length>1&&(
              <div className="rc-common-wrap">
                {!confirmCommon?(
                  <MotionButton
                    type="button"
                    className="p-button"
                    /* hiển thị phụ thuộc nhánh của !confirmCommon · xét d.template===draft.template&&d.terms===draft.terms · cập nhật qua setConfirmCommon, setDrafts. E00582 → H00757. */ onClick={()=>otherRoomsHaveCustomTerms?setConfirmCommon(true):executeApplyCommon()}
                  >
                    {draft.scanFullDocument?'Dùng mẫu quét và bên cho thuê cho tất cả phòng':'Dùng điều khoản và bên cho thuê cho tất cả phòng'}
                  </MotionButton>
                ):(
                  <div className="rc-inline-alert is-warning" role="alertdialog" aria-label="Xác nhận áp dụng chung điều khoản">
                    <div className="rc-inline-alert-copy">
                      <AlertTriangle size={16} aria-hidden="true"/>
                <span>Thao tác này sẽ ghi đè điều khoản, phí Internet, phí dịch vụ và thông tin Bên A ở các phòng khác trong nhóm. Đơn giá điện, nước của từng hợp đồng được giữ nguyên.</span>
                    </div>
                    <div className="rc-inline-actions">
                      <MotionButton type="button" className="p-button rc-btn-compact" /* «Hủy» · hiển thị phụ thuộc nhánh của !confirmCommon · cập nhật qua setConfirmCommon. E00583. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setConfirmCommon(false)}>Hủy</MotionButton>
                      <MotionButton type="button" className="p-button primary rc-btn-compact" /* «Xác nhận áp dụng» · hiển thị phụ thuộc nhánh của !confirmCommon · xét d.template===draft.template&&d.terms===draft.terms · cập nhật qua setDrafts, setConfirmCommon. E00584 → H00757. */ onClick={executeApplyCommon}>Xác nhận áp dụng</MotionButton>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          <section className={`rc-card rc-confirm-card ${draft.reviewed?'is-confirmed':''} ${roomErrors.reviewed?'has-error':''}`}>
            <label className="rc-checkbox rc-confirm-check">
              <input
                id={`contract-${selected}-reviewed`}
                type="checkbox"
                checked={Boolean(draft.reviewed)}
                /* hiển thị phụ thuộc step===CONTRACT_STEP.REVIEW · xét LANDLORD_IDENTITY_FIELDS.includes(key) · cập nhật qua setDrafts. E00585 → H00744. */ onChange={e=>update('reviewed',e.target.checked)}
                aria-invalid={Boolean(roomErrors.reviewed)}
                aria-describedby={roomErrors.reviewed?`contract-${selected}-reviewed-error`:undefined}
              />
              <CheckCircle2 size={18} aria-hidden="true"/>
              <span>
                <strong>Tôi đã đối chiếu thông tin và đọc bản xem trước</strong>
                <small>Áp dụng cho hợp đồng phòng {room.roomNumber}. Nếu chỉnh sửa lại nội dung, bạn sẽ cần xác nhận lại.</small>
              </span>
            </label>
            {roomErrors.reviewed&&(
              <p id={`contract-${selected}-reviewed-error`} className="rc-error" role="alert">{roomErrors.reviewed}</p>
            )}
            <p className="rc-hint">
              Lưu hợp đồng không tự động ký kết. Hợp đồng được lưu ở trạng thái <strong>Chưa ký</strong> và có thể tải nội dung sau khi lưu.
            </p>
          </section>
        </div>
      )}
    </fieldset>
  );
}
