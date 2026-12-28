/*
 * Module Hợp đồng, thuê phòng và định danh · Web React.
 * Cung cấp các thao tác thuê phòng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js», «room-types.js», «utilities-v2.js».
 * Được tham chiếu từ «ExternalContractWizard.jsx», «RentalContractEditor.jsx», «RentalContractPreview.jsx», «RentalContractScanPanel.jsx», «RoomContractsPanel.jsx», «RoomStatusModal.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «roomTypeWaterUnit», «contractOccupants», «toDigitString», «isValidIsoDate», «validLeaseMonths», «leaseEndAfterMonths», «newContractLease».
 * rental-contracts.js · F00600 · docs/modules/M03.md.
 */
import {ApiError,request} from './auth.js';
import {ROOM_AMENITIES} from './room-types.js';
import {waterMethodMeta} from './utilities-v2.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «roomType?.waterCalculationMethod».
 * Nhận «roomType» từ bên gọi.
 * Điểm gọi chính gồm «waterMethodMeta».
 * Điểm gọi trong mã gồm «newContract», «newExternalContract», «extractRoomUtilities».
 * H03093 được tham chiếu từ newContract, newExternalContract.
 */
const roomTypeWaterUnit = (roomType, fallbackMethod) =>
  waterMethodMeta(roomType?.waterCalculationMethod || fallbackMethod || 'PER_PERSON').contractUnit;

const basePath='/api/host/rental-contracts';
export const HOUSE_RENTAL_TEMPLATE='HOUSE_RENTAL';
export const LANDLORD_IDENTITY_FIELDS=[
  'landlordName','landlordIdentity','landlordAddress','landlordBirthDate','landlordIdentityDate','landlordIdentityPlace',
];
export const MAX_ADDITIONAL_OCCUPANTS=199;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «draft.includeOccupants===false».
 * Nhận «draft» từ bên gọi.
 * Điểm gọi trong mã gồm «validateContract», «contractPayload», «buildContractModel».
 * H03094 được tham chiếu từ RentalContractEditor, validateContract.
 */
export const contractOccupants=draft=>draft.includeOccupants===false?[]:draft.additionalOccupants??[];

export const CONTRACT_LABELS={
  contractDate:'Ngày lập hợp đồng',
  landlordName:'Họ tên bên cho thuê (Bên A)',
  landlordBirthDate:'Ngày sinh bên cho thuê',
  landlordAddress:'Nơi đăng ký HK bên cho thuê',
  landlordIdentity:'CMND / CCCD bên cho thuê',
  landlordIdentityDate:'Ngày cấp CMND / CCCD bên A',
  landlordIdentityPlace:'Nơi cấp CMND / CCCD bên A',
  landlordPhone:'Số điện thoại bên cho thuê',
  tenantName:'Họ tên người thuê (Bên B)',
  tenantBirthDate:'Ngày sinh người thuê',
  tenantAddress:'Nơi đăng ký HK thường trú',
  tenantIdentity:'Số CMND / CCCD người thuê',
  tenantIdentityDate:'Ngày cấp CMND / CCCD bên B',
  tenantIdentityPlace:'Nơi cấp CMND / CCCD bên B',
  tenantPhone:'Số điện thoại người thuê',
  tenantEmail:'Email người thuê',
  rent:'Tiền thuê mỗi tháng',
  deposit:'Tiền đặt cọc',
  paymentDay:'Ngày thanh toán hằng tháng',
  paymentMethod:'Hình thức thanh toán',
  electricityPrice:'Tiền điện (đ/kWh)',
  initialElectricityReading:'Chỉ số điện khi bàn giao (kWh)',
  waterPrice:'Tiền nước',
  waterUnit:'Đơn vị tính tiền nước',
  initialWaterReading:'Chỉ số nước khi bàn giao (m³)',
  internetPrice:'Internet / Wifi',
  servicePrice:'Dịch vụ chung',
  startDate:'Ngày bắt đầu thuê',
  endDate:'Ngày kết thúc thuê',
  terms:'Trách nhiệm các bên & điều khoản',
  rentalScope:'Phần diện tích thuê',
  includedEquipment:'Trang thiết bị kèm theo',
  occupantCount:'Số người ở',
  firstPaymentDate:'Ngày thanh toán lần đầu',
  tenantCurrentAddress:'Chỗ ở hiện tại của bên thuê',
  paymentCycle:'Chu kỳ thanh toán',
};

export const HOUSE_RENTAL_FIELDS=[
  'rentalScope','includedEquipment','occupantCount','firstPaymentDate','tenantCurrentAddress','paymentCycle',
];

export const CONTRACT_STEP={SOURCE:1,PARTIES:2,LEASE:3,REVIEW:4};
export const CONTRACT_STEPS=[
  {id:CONTRACT_STEP.SOURCE,label:'Chọn mẫu'},
  {id:CONTRACT_STEP.PARTIES,label:'Hai bên'},
  {id:CONTRACT_STEP.LEASE,label:'Kỳ thuê & chi phí'},
  {id:CONTRACT_STEP.REVIEW,label:'Điều khoản & duyệt'},
];

export const STEP_CONTRACT_FIELDS={
  [CONTRACT_STEP.SOURCE]:['source'],
  [CONTRACT_STEP.PARTIES]:[
    'landlordName','landlordPhone','landlordBirthDate','landlordAddress',
    'landlordIdentity','landlordIdentityDate','landlordIdentityPlace',
    'tenantName','tenantPhone','tenantEmail','tenantBirthDate','tenantIdentity',
    'tenantIdentityDate','tenantIdentityPlace','tenantAddress','additionalOccupants','blankValues',
  ],
  [CONTRACT_STEP.LEASE]:[
    'contractDate','rent','deposit','paymentDay','paymentMethod',
    'electricityPrice','initialElectricityReading','waterPrice','waterUnit','initialWaterReading','internetPrice','servicePrice',
    'rentalScope','includedEquipment','firstPaymentDate','paymentCycle',
  ],
  [CONTRACT_STEP.REVIEW]:['terms','reviewed'],
};

const OPTIONAL_DATE_FIELDS=[
  'contractDate','landlordBirthDate','landlordIdentityDate','tenantBirthDate','tenantIdentityDate',
];

const OPTIONAL_MONEY_FIELDS=[
  'electricityPrice','waterPrice','internetPrice','servicePrice',
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value===null||value===undefined||value===''», «!Number.isFinite(num)||num<0».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «Number», «String».
 * Điểm gọi trong mã gồm «newContract», «newExternalContract».
 * H03095 được tham chiếu từ newContract, newExternalContract.
 */
const toDigitString=value=>{
  if(value===null||value===undefined||value==='')return '';
  const num=Number(value);
  if(!Number.isFinite(num)||num<0)return '';
  return String(Math.round(num));
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{4}-\d{2}-\d{2}$/.test(value||'')||value.startsWith('0000')».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «test», «value.startsWith», «date.getTime», «slice», «date.toISOString».
 * Điểm gọi trong mã gồm «newContractLease», «resolveContractLease», «parseLandlordIdentity».
 * H03096 được tham chiếu từ newContractLease, resolveContractLease.
 */
const isValidIsoDate=value=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value||'')||value.startsWith('0000'))return false;
  const date=new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
};

/*
 * Điểm gọi chính gồm «test», «String», «Number».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «resolveContractLease».
 * H03097 được tham chiếu từ resolveContractLease.
 */
const validLeaseMonths=value=>/^\d+$/.test(String(value))&&Number.isSafeInteger(Number(value))&&Number(value)>0;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isFinite(end.getTime())||end.getUTCFullYear()>9999».
 * Nhận «startDate» · ngày bắt đầu, «months» từ bên gọi.
 * Điểm gọi chính gồm «end.getUTCDate», «end.setUTCMonth», «end.getUTCMonth», «end.getTime», «end.getUTCFullYear», «end.setUTCDate».
 * Điểm gọi trong mã gồm «newContractLease», «resolveContractLease».
 * H03098 được tham chiếu từ newContractLease, resolveContractLease.
 */
function leaseEndAfterMonths(startDate,months){
  const end=new Date(`${startDate}T00:00:00Z`);
  const startDay=end.getUTCDate();
  // Move to the target month's last day before clamping the original day.
  end.setUTCMonth(end.getUTCMonth()+months+1,0);
  if(!Number.isFinite(end.getTime())||end.getUTCFullYear()>9999)return '';
  end.setUTCDate(Math.min(startDay,end.getUTCDate()));
  return end.toISOString().slice(0,10);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «months>0&&leaseEndAfterMonths(leaseStartDate,months)===recordedLeaseEndDate».
 * Nhận «leaseStartDate=''», «recordedLeaseEndDate=''» từ bên gọi.
 * Điểm gọi chính gồm «isValidIsoDate», «end.getUTCFullYear», «start.getUTCFullYear», «end.getUTCMonth», «start.getUTCMonth», «leaseEndAfterMonths».
 * H03099 được tham chiếu từ RoomStatusModal.
 */
export function newContractLease(leaseStartDate='',recordedLeaseEndDate=''){
  const dates={leaseStartDate,minimumLeaseMonths:'',recordedLeaseEndDate:''};
  if(!isValidIsoDate(leaseStartDate)||!isValidIsoDate(recordedLeaseEndDate)||recordedLeaseEndDate<leaseStartDate)return dates;

  const start=new Date(`${leaseStartDate}T00:00:00Z`);
  const end=new Date(`${recordedLeaseEndDate}T00:00:00Z`);
  const months=(end.getUTCFullYear()-start.getUTCFullYear())*12+end.getUTCMonth()-start.getUTCMonth();
  return months>0&&leaseEndAfterMonths(leaseStartDate,months)===recordedLeaseEndDate
    ?{...dates,minimumLeaseMonths:String(months)}
    :{...dates,recordedLeaseEndDate};
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!startValid», «!recordedLeaseEndDate», «!monthsValid».
 * Nhận «lease» từ bên gọi.
 * Điểm gọi chính gồm «isValidIsoDate», «validLeaseMonths», «leaseEndAfterMonths», «Number».
 * H03100 được tham chiếu từ RoomStatusModal.
 */
export function resolveContractLease(lease){
  const {leaseStartDate,minimumLeaseMonths,recordedLeaseEndDate}=lease;
  const errors={};
  const startValid=isValidIsoDate(leaseStartDate);
  const monthsValid=validLeaseMonths(minimumLeaseMonths);
  let leaseEndDate=recordedLeaseEndDate;
  if(!startValid)errors.leaseStartDate='Chọn ngày bắt đầu thuê hợp lệ.';
  if(!recordedLeaseEndDate){
    if(!monthsValid)errors.minimumLeaseMonths='Nhập số tháng thuê nguyên từ 1 trở lên.';
    else if(startValid){
      leaseEndDate=leaseEndAfterMonths(leaseStartDate,Number(minimumLeaseMonths));
      if(!leaseEndDate)errors.minimumLeaseMonths='Thời gian thuê vượt quá ngày 31/12/9999.';
    }
  }
  return {dates:{...lease,leaseEndDate},errors};
}

/*
 * Điểm gọi chính gồm «formatToParts», «parts.map».
 * Nhận «now=new Date()» từ bên gọi.
 * Điểm gọi trong mã gồm «contractPayload», «buildContractModel».
 * H03101 được tham chiếu từ ExternalContractWizard, RentalContractEditor.
 */
export function contractToday(now=new Date()){
  const parts=new Intl.DateTimeFormat('en',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const {year,month,day}=Object.fromEntries(parts.map(({type,value})=>[type,value]));
  return `${year}-${month}-${day}`;
}

export const contractUtilityRates=(roomType,propertyWaterMethod,draft={})=>({
  electricityPrice:draft.electricityPrice === '' || draft.electricityPrice == null
    ? toDigitString(roomType?.electricityPrice) : draft.electricityPrice,
  waterPrice:draft.waterPrice === '' || draft.waterPrice == null
    ? toDigitString(roomType?.waterPrice) : draft.waterPrice,
  waterUnit:roomTypeWaterUnit(roomType,propertyWaterMethod),
});

const equipmentLabels=keys=>keys.map(key=>ROOM_AMENITIES.find(([value])=>value===key)?.[1]||key).join(', ');

export const newContract=(room,user={},roomType=null)=>({
  roomId:room.roomId,
  template:'BASIC',
  sourceMode:'template',
  contractDate:'',
  landlordName:user?.fullName||'',
  landlordPhone:user?.phoneNumber||'',
  landlordBirthDate:'',
  landlordAddress:'',
  landlordIdentity:'',
  landlordIdentityDate:'',
  landlordIdentityPlace:'',
  tenantName:'',
  tenantPhone:'',
  tenantEmail:'',
  tenantBirthDate:'',
  tenantIdentity:'',
  tenantIdentityDate:'',
  tenantIdentityPlace:'',
  tenantAddress:'',
  rent:room.price==null?'':String(room.price),
  deposit:room.deposit!=null?String(room.deposit):room.price!=null?String(room.price):'0',
  paymentDay:'5',
  paymentMethod:'',
  ...contractUtilityRates(roomType),
  initialElectricityReading:'',
  initialWaterReading:'',
  internetPrice:toDigitString(roomType?.internetPrice),
  servicePrice:toDigitString(roomType?.servicePrice),
  terms:'',
  sourceName:'',
  fullScannedTranscript:'',
  scanFullDocument:false,
  blankValues:{},
  rentalScope:(room.areaSqm??roomType?.areaSqm)==null?'':`${new Intl.NumberFormat('vi-VN').format(room.areaSqm??roomType.areaSqm)} m²`,
  includedEquipment:equipmentLabels(room.amenities??roomType?.amenities??[]),
  includeOccupants:false,
  additionalOccupants:[],
  firstPaymentDate:'',
  paymentCycle:'',
  reviewed:false,
});

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!identity||draft.reviewed», «fields.length».
 * Nhận «draft», «identity» từ bên gọi.
 * Điểm gọi chính gồm «LANDLORD_IDENTITY_FIELDS.filter», «fields.map».
 * H03103 được tham chiếu từ ExternalContractWizard, fillDrafts.
 */
export function prefillLandlordIdentity(draft,identity){
  if(!identity||draft.reviewed)return draft;
  const fields=LANDLORD_IDENTITY_FIELDS.filter(key=>identity[key]&&!draft.editedLandlordFields?.[key]);
  return fields.length?{...draft,...Object.fromEntries(fields.map(key=>[key,identity[key]]))}:draft;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value==null», «biểu thức tại chỗ», «LANDLORD_IDENTITY_FIELDS.some(key=>value[key]?.trim())».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «LANDLORD_IDENTITY_FIELDS.some», «test», «some», «isValidIsoDate», «value.key.trim».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «landlordIdentity», «scanLandlordIdentity».
 * H03104 được tham chiếu từ rentalContractsApi.landlordIdentity, rentalContractsApi.scanLandlordIdentity.
 */
function parseLandlordIdentity(value){
  if(value==null)return null;
  if(typeof value!=='object'||Array.isArray(value)||
    LANDLORD_IDENTITY_FIELDS.some(key=>value[key]!=null&&typeof value[key]!=='string')||
    (value.landlordIdentity&&!/^(?:[0-9]{9}|[0-9]{12})$/.test(value.landlordIdentity))||
    ['landlordBirthDate','landlordIdentityDate'].some(key=>value[key]&&!isValidIsoDate(value[key]))){
    throw new ApiError('Chưa đọc được thông tin CCCD đã nộp.',502);
  }
  return LANDLORD_IDENTITY_FIELDS.some(key=>value[key]?.trim())?value:null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «fieldLabel.test(line)&&!matches.length», «matches.length».
 * Nhận «terms» từ bên gọi.
 * Điểm gọi chính gồm «flatMap», «split», «line.matchAll», «fieldLabel.test», «matches.push», «line.trimEnd».
 * Điểm gọi trong mã gồm «fillContractBlanks».
 * H03105 được tham chiếu từ RentalContractEditor, fillContractBlanks.
 */
export function contractBlanks(terms){
  const pattern=/\.(?:[ \t]*\.){2,}|[…‥]+|[_＿]{2,}/g;
  const fieldLabel=/(?:tên|ông\s*[\/]\s*bà|cccd|cmnd|điện thoại|địa chỉ|thường trú|nơi cấp|ngày cấp|ngày sinh|chỗ ở|tiền thuê|tiền cọc|đặt cọc|diện tích|thiết bị|số người|thanh toán)[^:\n]{0,50}:[ \t]*$/iu;
  const occurrences=new Map();
  return (terms||'').split('\n').flatMap((line,index)=>{
    const matches=Array.from(line.matchAll(pattern));
    // Keep a field whose printed underline was omitted by OCR.
    if(fieldLabel.test(line)&&!matches.length)matches.push(Object.assign([''],{index:line.trimEnd().length}));
    const occurrence=(occurrences.get(line)||0)+1;
    if(matches.length)occurrences.set(line,occurrence);
    return matches.map(([token],position)=>{
      const start=matches[position].index;
      return {key:JSON.stringify([line,occurrence,position]),line:index,start,token,
        context:line,position:position+1,total:matches.length};
    });
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!values||!Object.keys(values).length», «!value», «blank.token».
 * Nhận «terms», «values» từ bên gọi.
 * Điểm gọi chính gồm «split», «reverse», «contractBlanks», «values.blank.key.trim», «line.slice», «lines.join».
 * Điểm gọi trong mã gồm «validateContract», «contractPayload», «buildContractModel».
 * H03106 được tham chiếu từ validateContract, contractPayload.
 */
export function fillContractBlanks(terms,values){
  if(!values||!Object.keys(values).length)return terms||'';
  const lines=(terms||'').split('\n');
  for(const blank of contractBlanks(terms).reverse()){
    const value=values[blank.key]?.trim();
    if(!value)continue;
    const line=lines[blank.line];
    lines[blank.line]=line.slice(0,blank.start)+(blank.token?'':' ')+value+line.slice(blank.start+blank.token.length);
  }
  return lines.join('\n');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value&&(value.length>255||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))».
 * Nhận «email» · địa chỉ thư điện tử, «errors» từ bên gọi.
 * Điểm gọi chính gồm «trim», «test».
 * Điểm gọi trong mã gồm «validateContract», «validateExternalContract».
 * H03107 được tham chiếu từ validateContract, validateExternalContract.
 */
function validateTenantEmail(email,errors){
  const value=(email||'').trim();
  if(value&&(value.length>255||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))){
    errors.tenantEmail='Nhập địa chỉ email hợp lệ.';
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «(draft.sourceMode&&scanSelected!==scanned)||(!scanned&&!draft.terms?.trim())», «draft.sourceMode==='scan'», «!draft[field]?.trim()||draft[field].trim().length>150».
 * Nhận «draft» từ bên gọi.
 * Điểm gọi chính gồm «draft.terms.trim», «draft.field.trim», «test», «validateTenantEmail», «contractOccupants», «trim».
 * Điểm gọi trong mã gồm «validateContractStep».
 * H03108 được tham chiếu từ RoomStatusModal, validateContractStep.
 */
export function validateContract(draft){
  const errors={};
  const scanSelected=draft.sourceMode==='scan';
  const scanned=draft.template==='OWNER_SCAN';
  if((draft.sourceMode&&scanSelected!==scanned)||(!scanned&&!draft.terms?.trim())){
    errors.source=draft.sourceMode==='scan'?'Áp dụng bản quét đã đối chiếu để tiếp tục.':'Chọn một mẫu hợp đồng để tiếp tục.';
  }
  for(const field of ['landlordName','tenantName']){
    if(!draft[field]?.trim()||draft[field].trim().length>150){
      errors[field]='Nhập họ tên, tối đa 150 ký tự.';
    }
  }
  for(const field of ['landlordPhone','tenantPhone']){
    if(!/^[+0-9 ()-]{8,20}$/.test(draft[field]?.trim()||'')){
      errors[field]='Nhập số điện thoại hợp lệ, từ 8 đến 20 ký tự.';
    }
  }
  validateTenantEmail(draft.tenantEmail,errors);
  if((draft.landlordIdentity||'').length>30)errors.landlordIdentity='Tối đa 30 ký tự.';
  if((draft.tenantIdentity||'').length>30)errors.tenantIdentity='Tối đa 30 ký tự.';
  const occupants=contractOccupants(draft);
  if(occupants.length){
    const primaryIdentity=(draft.tenantIdentity||'').trim();
    const idPattern=/^(?:[0-9]{9}|[0-9]{12})$/;
    if(!idPattern.test(primaryIdentity))errors.tenantIdentity='Nhập số CMND (9 số) hoặc CCCD (12 số) của người thuê chính.';
    const seen=new Set([primaryIdentity]);
    const invalid={};
    occupants.forEach((person,index)=>{
      const fields={};
      const name=(person.name||'').trim();
      const identity=(person.identity||'').trim();
      if(name.length<2||name.length>150)fields.name='Nhập họ tên, từ 2 đến 150 ký tự.';
      if(!idPattern.test(identity))fields.identity='Nhập số CMND (9 số) hoặc CCCD (12 số).';
      else if(seen.has(identity))fields.identity='Số CMND / CCCD đã được nhập cho người khác.';
      seen.add(identity);
      if(person.phone&&!/^[+0-9 ()-]{8,20}$/.test(person.phone.trim()))fields.phone='Nhập số điện thoại hợp lệ.';
      if((person.address||'').length>300)fields.address='Tối đa 300 ký tự.';
      for(const field of ['birthDate','identityDate']){
        if(person[field]&&!isValidIsoDate(person[field]))fields[field]='Chọn ngày hợp lệ.';
      }
      if(Object.keys(fields).length)invalid[index]=fields;
    });
    if(Object.keys(invalid).length)errors.additionalOccupants=invalid;
  }
  if((draft.landlordAddress||'').length>300)errors.landlordAddress='Tối đa 300 ký tự.';
  if((draft.tenantAddress||'').length>300)errors.tenantAddress='Tối đa 300 ký tự.';
  if((draft.landlordIdentityPlace||'').length>150)errors.landlordIdentityPlace='Tối đa 150 ký tự.';
  if((draft.tenantIdentityPlace||'').length>150)errors.tenantIdentityPlace='Tối đa 150 ký tự.';
  if((draft.paymentMethod||'').length>200)errors.paymentMethod='Tối đa 200 ký tự.';

  const houseTemplate=draft.template===HOUSE_RENTAL_TEMPLATE;
  for(const field of houseTemplate?[]:OPTIONAL_DATE_FIELDS){
    const raw=(draft[field]||'').trim();
    if(raw&&!isValidIsoDate(raw)){
      errors[field]='Chọn ngày hợp lệ (YYYY-MM-DD).';
    }
  }

  for(const field of ['rent','deposit']){
    if(!/^\d{1,10}$/.test(String(draft[field]))||Number(draft[field])<(field==='rent'?1:0)){
      errors[field]='Nhập số tiền VND nguyên hợp lệ, tối đa 9.999.999.999 đ.';
    }
  }
  for(const field of OPTIONAL_MONEY_FIELDS){
    const raw=draft[field]===null||draft[field]===undefined?'':String(draft[field]).trim();
    if(raw&&!/^\d{1,9}$/.test(raw)){
      errors[field]='Nhập số tiền VND nguyên hợp lệ, tối đa 999.999.999 đ.';
    }
  }
  const initElecError=validateInitialElectricityReading(draft.initialElectricityReading,true);
  if(initElecError)errors.initialElectricityReading=initElecError;
  if(isMeteredWaterUnit(draft.waterUnit)){
    const initWaterError=validateInitialWaterReading(draft.initialWaterReading,true);
    if(initWaterError)errors.initialWaterReading=initWaterError;
  }
  if(!/^([1-9]|1\d|2[0-8])$/.test(String(draft.paymentDay))){
    errors.paymentDay='Chọn ngày từ 1 đến 28.';
  }
  const terms=fillContractBlanks(draft.terms,draft.blankValues);
  if(!terms.trim()||terms.length>30000){
    errors.terms='Nhập điều khoản, tối đa 30.000 ký tự.';
    if(draft.blankValues&&Object.keys(draft.blankValues).length&&terms.length>30000)
      errors.blankValues='Rút gọn nội dung điền để hợp đồng không vượt quá 30.000 ký tự.';
  }
  if(!draft.reviewed){
    errors.reviewed='Cần đối chiếu thông tin và xác nhận đã đọc bản xem trước.';
  }
  if(draft.template===HOUSE_RENTAL_TEMPLATE){
    for(const [key,limit] of [['rentalScope',300],['includedEquipment',2000],['paymentCycle',100]]){
      if((draft[key]||'').length>limit)errors[key]=`Tối đa ${limit.toLocaleString('vi-VN')} ký tự.`;
    }
    if(draft.firstPaymentDate&&!isValidIsoDate(draft.firstPaymentDate))errors.firstPaymentDate='Chọn ngày thanh toán hợp lệ.';
  }
  return errors;
}

/*
 * Điểm gọi chính gồm «validateContract», «filter», «allowed.has».
 * Nhận «step», «draft» từ bên gọi.
 * H03109 được tham chiếu từ checkStep.
 */
export function validateContractStep(step,draft){
  const all=validateContract(draft);
  const allowed=new Set(STEP_CONTRACT_FIELDS[step]||[]);
  return Object.fromEntries(Object.entries(all).filter(([key])=>allowed.has(key)));
}

/*
 * Điểm gọi chính gồm «CONTRACT_STEPS.find», «STEP_CONTRACT_FIELDS.id.some», «some».
 * Nhận «contractErrors={}», «leaseErrors={}» từ bên gọi.
 * H03110 được tham chiếu từ RoomStatusModal.
 */
export function firstErrorStep(contractErrors={},leaseErrors={}){
  return CONTRACT_STEPS.find(({id})=>STEP_CONTRACT_FIELDS[id].some(key=>contractErrors[key])
    ||(id===CONTRACT_STEP.LEASE&&Object.values(leaseErrors).some(Boolean)))?.id??null;
}

/*
 * Điểm gọi chính gồm «trim».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «externalContractPayload», «contractPayload».
 * H03111 được tham chiếu từ externalContractPayload, contractPayload.
 */
const optText=value=>{
  const trimmed=(value||'').trim();
  return trimmed||null;
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value===null||value===undefined||String(value).trim()===''».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «trim», «String», «Number».
 * Điểm gọi trong mã gồm «externalContractPayload», «contractPayload».
 * H03112 được tham chiếu từ externalContractPayload, contractPayload.
 */
const optNumber=value=>{
  if(value===null||value===undefined||String(value).trim()==='')return null;
  return Number(value);
};

const METER_READING_PATTERN=/^\d{1,9}(?:\.\d{1,3})?$/;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value===null||value===undefined».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «replace», «trim», «String».
 * Điểm gọi trong mã gồm «validateInitialElectricityReading», «validateInitialWaterReading», «formatMeterReadingDisplay».
 * H03113 được tham chiếu từ validateInitialElectricityReading, validateInitialWaterReading.
 */
export function normalizeMeterReadingInput(value){
  if(value===null||value===undefined)return '';
  return String(value).trim().replace(',','.');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «raw===''», «required», «!METER_READING_PATTERN.test(raw)».
 * Nhận «value», «required=true» từ bên gọi.
 * Điểm gọi chính gồm «normalizeMeterReadingInput», «METER_READING_PATTERN.test».
 * Điểm gọi trong mã gồm «validateContract», «validateExternalContract».
 * H03114 được tham chiếu từ validateContract, validateExternalContract.
 */
export function validateInitialElectricityReading(value,required=true){
  const raw=normalizeMeterReadingInput(value);
  if(raw===''){
    return required?'Vui lòng nhập chỉ số điện khi bàn giao phòng (kWh).':'';
  }
  if(!METER_READING_PATTERN.test(raw)){
    return 'Nhập chỉ số công tơ điện hợp lệ ≥ 0 (tối đa 3 chữ số thập phân).';
  }
  return '';
}

/*
 * Điểm gọi chính gồm «test», «trim», «String».
 * Nhận «unit» từ bên gọi.
 * Điểm gọi trong mã gồm «validateContract», «validateExternalContract», «externalContractPayload».
 * H03115 nhận thao tác từ E00257, E00574.
 */
export function isMeteredWaterUnit(unit){
  return /^m[³3]$/i.test(String(unit||'').trim());
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «raw===''», «required», «!METER_READING_PATTERN.test(raw)».
 * Nhận «value», «required=true» từ bên gọi.
 * Điểm gọi chính gồm «normalizeMeterReadingInput», «METER_READING_PATTERN.test».
 * Điểm gọi trong mã gồm «validateContract», «validateExternalContract».
 * H03116 được tham chiếu từ validateContract, validateExternalContract.
 */
export function validateInitialWaterReading(value,required=true){
  const raw=normalizeMeterReadingInput(value);
  if(raw===''){
    return required?'Vui lòng nhập chỉ số nước khi bàn giao phòng (m³).':'';
  }
  if(!METER_READING_PATTERN.test(raw)){
    return 'Nhập chỉ số đồng hồ nước hợp lệ ≥ 0 (tối đa 3 chữ số thập phân).';
  }
  return '';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!raw||!METER_READING_PATTERN.test(raw)», «fracPart», «cleanFrac».
 * Nhận «value», «unit='kWh'» từ bên gọi.
 * Điểm gọi chính gồm «normalizeMeterReadingInput», «METER_READING_PATTERN.test», «raw.split», «format», «BigInt», «fracPart.replace».
 * Điểm gọi trong mã gồm «formatWaterMeterReadingDisplay», «buildContractModel».
 * H03117 được tham chiếu từ formatWaterMeterReadingDisplay, buildContractModel.
 */
export function formatMeterReadingDisplay(value,unit='kWh'){
  const raw=normalizeMeterReadingInput(value);
  if(!raw||!METER_READING_PATTERN.test(raw))return null;
  const [intPart,fracPart]=raw.split('.');
  const formattedInt=new Intl.NumberFormat('vi-VN').format(BigInt(intPart));
  const cleanFrac=fracPart?fracPart.replace(/0+$/,''):'';
  return cleanFrac?`${formattedInt},${cleanFrac} ${unit}`:`${formattedInt} ${unit}`;
}

/*
 * Điểm gọi chính gồm «formatMeterReadingDisplay».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «buildContractModel».
 * H03118 được tham chiếu từ buildContractModel.
 */
export function formatWaterMeterReadingDisplay(value){
  return formatMeterReadingDisplay(value,'m³');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!raw||!METER_READING_PATTERN.test(raw)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «normalizeMeterReadingInput», «METER_READING_PATTERN.test», «Number».
 * Điểm gọi trong mã gồm «externalContractPayload», «contractPayload».
 * H03119 được tham chiếu từ externalContractPayload, contractPayload.
 */
const optMeterNumber=value=>{
  const raw=normalizeMeterReadingInput(value);
  if(!raw||!METER_READING_PATTERN.test(raw))return null;
  return Number(raw);
};

export const CONTRACT_SOURCE={
  SYSTEM_CREATED:'SYSTEM_CREATED',
  EXTERNAL_UPLOADED:'EXTERNAL_UPLOADED',
};

export const CONTRACT_SOURCE_LABELS={
  SYSTEM_CREATED:'Tạo trên NestHub',
  EXTERNAL_UPLOADED:'Hợp đồng bên ngoài',
};

export const CONTRACT_STATUS_LABELS={
  ACTIVE:'Đang hiệu lực',
  SCHEDULED:'Đặt lịch hiệu lực',
  CLOSED:'Đã kết thúc',
};

export const ROSTER_SIGNED_LABEL='Đã ký theo thông tin chủ trọ cung cấp';
export const isRosterSigned=record=>record?.sourceType===CONTRACT_SOURCE.SYSTEM_CREATED&&record.externalSignedConfirmed===true;

export function contractSourceLabel(sourceType){
  return CONTRACT_SOURCE_LABELS[sourceType]||CONTRACT_SOURCE_LABELS.SYSTEM_CREATED;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «initialTenancy?.monthlyRent!=null», «room.price==null», «initialTenancy?.deposit!=null».
 * Nhận «room», «user={}», «roomType=null», «initialTenancy=null» từ bên gọi.
 * Điểm gọi chính gồm «initialTenancy.occupants.find», «String», «Number», «toDigitString», «roomTypeWaterUnit».
 * H03121 được tham chiếu từ ExternalContractWizard.
 */
export const newExternalContract=(room,user={},roomType=null,initialTenancy=null)=>{
  const primaryTenant=initialTenancy?.occupants?.find(p=>p.primaryTenant);
  return {
    roomId:room.roomId,
    contractNumber:'',
    contractDate:'',
    landlordName:user?.fullName||'',
    landlordPhone:user?.phoneNumber||'',
    landlordBirthDate:'',
    landlordIdentity:'',
    landlordIdentityDate:'',
    landlordIdentityPlace:'',
    landlordAddress:'',
    tenantName:primaryTenant?.name||'',
    tenantPhone:primaryTenant?.phone||'',
    tenantEmail:'',
    tenantBirthDate:'',
    tenantIdentity:'',
    tenantIdentityDate:'',
    tenantIdentityPlace:'',
    tenantAddress:'',
    startDate:initialTenancy?.startDate||room.leaseStartDate||'',
    endDate:initialTenancy?.endDate||room.leaseEndDate||'',
    rent:initialTenancy?.monthlyRent!=null?String(Math.round(Number(initialTenancy.monthlyRent))):(room.price==null?'':String(Math.round(Number(room.price)))),
    deposit:initialTenancy?.deposit!=null?String(Math.round(Number(initialTenancy.deposit))):(room.deposit!=null?String(Math.round(Number(room.deposit))):room.price!=null?String(Math.round(Number(room.price))):'0'),
    paymentDay:'5',
    paymentCycle:'1 tháng/lần',
    paymentMethod:'',
    electricityPrice:toDigitString(roomType?.electricityPrice),
    initialElectricityReading:initialTenancy?.initialElectricityReading!=null?String(initialTenancy.initialElectricityReading):'',
    waterPrice:toDigitString(roomType?.waterPrice),
    waterUnit:initialTenancy?.initialWaterReading!=null?'m³':roomTypeWaterUnit(roomType),
    initialWaterReading:initialTenancy?.initialWaterReading!=null?String(initialTenancy.initialWaterReading):'',
    internetPrice:toDigitString(roomType?.internetPrice),
    servicePrice:toDigitString(roomType?.servicePrice),
    terms:'',
    ocrRawTranscript:'',
    confirmedExternalSigned:false,
  };
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «fileError», «!draft[field]?.trim()||draft[field].trim().length>150», «!/^[+0-9 ()-]{8,20}$/.test(draft[field]?.trim()||'')».
 * Nhận «draft», «files=[]» từ bên gọi.
 * Điểm gọi chính gồm «validateContractFiles», «draft.field.trim», «test», «validateTenantEmail», «isValidIsoDate», «trim».
 * H03122 được tham chiếu từ goFromStep3, handleFinalSubmit.
 */
export function validateExternalContract(draft,files=[]){
  const errors={};
  const fileError=validateContractFiles(files);
  if(fileError)errors.files=fileError;
  for(const field of ['landlordName','tenantName']){
    if(!draft[field]?.trim()||draft[field].trim().length>150){
      errors[field]='Nhập họ tên, tối đa 150 ký tự.';
    }
  }
  for(const field of ['landlordPhone','tenantPhone']){
    if(!/^[+0-9 ()-]{8,20}$/.test(draft[field]?.trim()||'')){
      errors[field]='Nhập số điện thoại hợp lệ, từ 8 đến 20 ký tự.';
    }
  }
  validateTenantEmail(draft.tenantEmail,errors);
  if(!isValidIsoDate(draft.startDate))errors.startDate='Chọn ngày bắt đầu thuê hợp lệ.';
  if(!isValidIsoDate(draft.endDate))errors.endDate='Chọn ngày kết thúc thuê hợp lệ.';
  if(!errors.startDate&&!errors.endDate&&draft.endDate<draft.startDate){
    errors.endDate='Ngày kết thúc thuê phải bằng hoặc sau ngày bắt đầu thuê.';
  }
  for(const field of OPTIONAL_DATE_FIELDS){
    const raw=(draft[field]||'').trim();
    if(raw&&!isValidIsoDate(raw)){
      errors[field]='Chọn ngày hợp lệ (YYYY-MM-DD).';
    }
  }
  for(const field of ['rent','deposit']){
    if(!/^\d{1,10}$/.test(String(draft[field]))||Number(draft[field])<(field==='rent'?1:0)){
      errors[field]='Nhập số tiền VND nguyên hợp lệ, tối đa 9.999.999.999 đ.';
    }
  }
  for(const field of OPTIONAL_MONEY_FIELDS){
    const raw=draft[field]===null||draft[field]===undefined?'':String(draft[field]).trim();
    if(raw&&!/^\d{1,9}$/.test(raw)){
      errors[field]='Nhập số tiền VND nguyên hợp lệ, tối đa 999.999.999 đ.';
    }
  }
  const initElecError=validateInitialElectricityReading(draft.initialElectricityReading,true);
  if(initElecError)errors.initialElectricityReading=initElecError;
  if(isMeteredWaterUnit(draft.waterUnit)){
    const initWaterError=validateInitialWaterReading(draft.initialWaterReading,true);
    if(initWaterError)errors.initialWaterReading=initWaterError;
  }
  if(!/^([1-9]|1\d|2[0-8])$/.test(String(draft.paymentDay))){
    errors.paymentDay='Chọn ngày từ 1 đến 28.';
  }
  if((draft.contractNumber||'').length>80)errors.contractNumber='Tối đa 80 ký tự.';
  if((draft.landlordIdentity||'').length>30)errors.landlordIdentity='Tối đa 30 ký tự.';
  if((draft.tenantIdentity||'').length>30)errors.tenantIdentity='Tối đa 30 ký tự.';
  if((draft.landlordIdentityPlace||'').length>150)errors.landlordIdentityPlace='Tối đa 150 ký tự.';
  if((draft.tenantIdentityPlace||'').length>150)errors.tenantIdentityPlace='Tối đa 150 ký tự.';
  if((draft.landlordAddress||'').length>300)errors.landlordAddress='Tối đa 300 ký tự.';
  if((draft.tenantAddress||'').length>300)errors.tenantAddress='Tối đa 300 ký tự.';
  if((draft.terms||'').length>30000)errors.terms='Tối đa 30.000 ký tự.';
  if(!draft.confirmedExternalSigned){
    errors.confirmedExternalSigned='Cần xác nhận hợp đồng đã được các bên ký kết và thông tin chính xác.';
  }
  return errors;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isMeteredWaterUnit(draft.waterUnit)».
 * Nhận «draft» từ bên gọi.
 * Điểm gọi chính gồm «optText», «trim», «Number», «optNumber», «optMeterNumber», «isMeteredWaterUnit».
 * H03123 được tham chiếu từ handleFinalSubmit.
 */
export function externalContractPayload(draft){
  return {
    roomId:draft.roomId,
    contractNumber:optText(draft.contractNumber),
    contractDate:optText(draft.contractDate),
    landlordName:(draft.landlordName||'').trim(),
    landlordPhone:(draft.landlordPhone||'').trim(),
    landlordBirthDate:optText(draft.landlordBirthDate),
    landlordIdentity:optText(draft.landlordIdentity),
    landlordIdentityDate:optText(draft.landlordIdentityDate),
    landlordIdentityPlace:optText(draft.landlordIdentityPlace),
    landlordAddress:optText(draft.landlordAddress),
    tenantName:(draft.tenantName||'').trim(),
    tenantPhone:(draft.tenantPhone||'').trim(),
    tenantEmail:optText(draft.tenantEmail),
    tenantBirthDate:optText(draft.tenantBirthDate),
    tenantIdentity:optText(draft.tenantIdentity),
    tenantIdentityDate:optText(draft.tenantIdentityDate),
    tenantIdentityPlace:optText(draft.tenantIdentityPlace),
    tenantAddress:optText(draft.tenantAddress),
    startDate:draft.startDate,
    endDate:draft.endDate,
    rent:Number(draft.rent),
    deposit:Number(draft.deposit),
    paymentDay:Number(draft.paymentDay),
    paymentCycle:optText(draft.paymentCycle),
    paymentMethod:optText(draft.paymentMethod),
    electricityPrice:optNumber(draft.electricityPrice),
    initialElectricityReading:optMeterNumber(draft.initialElectricityReading),
    waterPrice:optNumber(draft.waterPrice),
    waterUnit:optText(draft.waterUnit),
    initialWaterReading:isMeteredWaterUnit(draft.waterUnit)?optMeterNumber(draft.initialWaterReading):null,
    internetPrice:optNumber(draft.internetPrice),
    servicePrice:optNumber(draft.servicePrice),
    terms:optText(draft.terms),
    ocrRawTranscript:draft.ocrRawTranscript||null,
    confirmedExternalSigned:Boolean(draft.confirmedExternalSigned),
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «draft.template==='OWNER_SCAN'», «draft.template===HOUSE_RENTAL_TEMPLATE», «isMeteredWaterUnit(draft.waterUnit)».
 * Nhận «draft», «dates=null» từ bên gọi.
 * Điểm gọi chính gồm «fillContractBlanks», «contractOccupants», «trim», «optText», «Number», «terms.trim».
 * H03124 được tham chiếu từ submitSystemContract.
 */
export function contractPayload(draft,dates=null){
  const terms=fillContractBlanks(draft.terms,draft.blankValues);
  const occupants=contractOccupants(draft);
  return {
    roomId:draft.roomId,
    template:draft.template,
    landlordName:(draft.landlordName||'').trim(),
    landlordPhone:(draft.landlordPhone||'').trim(),
    tenantName:(draft.tenantName||'').trim(),
    tenantPhone:(draft.tenantPhone||'').trim(),
    tenantEmail:optText(draft.tenantEmail),
    tenantIdentity:(draft.tenantIdentity||'').trim(),
    tenantAddress:(draft.tenantAddress||'').trim(),
    rent:Number(draft.rent),
    deposit:Number(draft.deposit),
    paymentDay:Number(draft.paymentDay),
    terms:draft.template==='OWNER_SCAN'?terms:terms.trim(),
    sourceName:(draft.sourceName||'').trim(),
    reviewed:Boolean(draft.reviewed),
    contractDate:draft.template===HOUSE_RENTAL_TEMPLATE?contractToday():optText(draft.contractDate),
    landlordBirthDate:optText(draft.landlordBirthDate),
    landlordAddress:optText(draft.landlordAddress),
    landlordIdentity:optText(draft.landlordIdentity),
    landlordIdentityDate:optText(draft.landlordIdentityDate),
    landlordIdentityPlace:optText(draft.landlordIdentityPlace),
    tenantBirthDate:optText(draft.tenantBirthDate),
    tenantIdentityDate:optText(draft.tenantIdentityDate),
    tenantIdentityPlace:optText(draft.tenantIdentityPlace),
    occupantCount:occupants.length+1,
    additionalOccupants:occupants.map(person=>({
      occupantId:person.occupantId??null,
      name:(person.name||'').trim(),
      identity:(person.identity||'').trim(),
      address:optText(person.address),
      phone:optText(person.phone),
      birthDate:optText(person.birthDate),
      identityDate:optText(person.identityDate),
    })),
    paymentMethod:optText(draft.paymentMethod),
    electricityPrice:optNumber(draft.electricityPrice),
    initialElectricityReading:optMeterNumber(draft.initialElectricityReading),
    waterPrice:optNumber(draft.waterPrice),
    waterUnit:optText(draft.waterUnit),
    initialWaterReading:isMeteredWaterUnit(draft.waterUnit)?optMeterNumber(draft.initialWaterReading):null,
    internetPrice:optNumber(draft.internetPrice),
    servicePrice:optNumber(draft.servicePrice),
    fullScannedTranscript:draft.template==='OWNER_SCAN'?draft.fullScannedTranscript||null:null,
    ...(dates?.leaseStartDate?{startDate:dates.leaseStartDate}:draft.startDate?{startDate:draft.startDate}:{}),
    ...(dates?.leaseEndDate?{endDate:dates.leaseEndDate}:draft.endDate?{endDate:draft.endDate}:{}),
    ...(draft.contractNumber?{contractNumber:optText(draft.contractNumber)}:{}),
    scanFullDocument:draft.template==='OWNER_SCAN'&&Boolean(draft.scanFullDocument),
    ...(draft.template===HOUSE_RENTAL_TEMPLATE&&{
      rentalScope:optText(draft.rentalScope),
      includedEquipment:optText(draft.includedEquipment),
      firstPaymentDate:optText(draft.firstPaymentDate),
      paymentCycle:optText(draft.paymentCycle),
    }),
  };
}

/*
 * Điểm gọi chính gồm «filter», «includes», «map», «allowed.filter», «result.fields.key.trim», «slice».
 * Nhận «draft», «result», «sourceName» từ bên gọi.
 */
export function applyScan(draft,result,sourceName){
  const allowed=Object.keys(CONTRACT_LABELS).filter(key=>!['startDate','endDate',...HOUSE_RENTAL_FIELDS].includes(key));
  return {
    ...draft,
    ...Object.fromEntries(
      allowed
        .filter(key=>typeof result.fields[key]==='string'&&result.fields[key].trim())
        .map(key=>[key,result.fields[key]])
    ),
    template:'OWNER_SCAN',
    sourceMode:'scan',
    sourceName:(sourceName||'').slice(0,255),
    reviewed:false,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!files.length||files.length>5», «biểu thức tại chỗ», «files.reduce((sum,f)=>sum+f.size,0)>10*1024*1024».
 * Nhận «files» · các tệp từ bên gọi.
 * Điểm gọi chính gồm «files.some», «includes», «files.reduce».
 * Điểm gọi trong mã gồm «validateExternalContract».
 * H03126 được tham chiếu từ validateExternalContract.
 */
export function validateContractFiles(files){
  if(!files.length||files.length>5)return 'Chọn từ 1 đến 5 ảnh JPG/PNG hoặc PDF, theo thứ tự trang.';
  if(files.some(f=>!['image/jpeg','image/png','application/pdf'].includes(f.type)||!f.size||f.size>5*1024*1024)){
    return 'Chỉ hỗ trợ JPG, PNG hoặc PDF; mỗi tệp tối đa 5 MB.';
  }
  if(files.reduce((sum,f)=>sum+f.size,0)>10*1024*1024)return 'Tổng tài liệu tối đa 10 MB.';
  return '';
}

/*
 * Điểm gọi chính gồm «toAmount», «roomTypeWaterUnit».
 * Nhận «roomType» từ bên gọi.
 * H03127 được tham chiếu từ ExternalContractWizard, RoomStatusModal.
 */
export function extractRoomUtilities(roomType){
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «value===null||value===undefined||value===''||!Number.isFinite(Number(value))».
   * Nhận «value» từ bên gọi.
   * Điểm gọi chính gồm «Number».
   * Điểm gọi trong mã gồm «extractRoomUtilities», «pick».
   * H03128 được tham chiếu từ extractRoomUtilities.
   */
  const toAmount=value=>(value===null||value===undefined||value===''||!Number.isFinite(Number(value)))?null:Number(value);
  return [
    {key:'electricityPrice',label:'Tiền điện',amount:toAmount(roomType?.electricityPrice),unit:'kWh',basis:'Tính theo chỉ số công tơ, thanh toán vào cuối các tháng'},
    {key:'waterPrice',label:'Tiền nước',amount:toAmount(roomType?.waterPrice),unit:roomTypeWaterUnit(roomType),basis:'Thanh toán vào đầu các tháng'},
    {key:'internetPrice',label:'Internet / Wifi',amount:toAmount(roomType?.internetPrice),unit:'phòng / tháng',basis:'Cố định theo phòng'},
    {key:'servicePrice',label:'Dịch vụ chung',amount:toAmount(roomType?.servicePrice),unit:'người / tháng',basis:'Tính theo số người ở'},
  ];
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof terms!=='string'||!terms.trim()», «blocks.length<2», «!match».
 * Nhận «terms» từ bên gọi.
 * Điểm gọi chính gồm «terms.trim», «split», «replace», «block.split», «lines.trim», «heading.match».
 * Điểm gọi trong mã gồm «buildContractModel», «houseRentalSections».
 * H03129 được tham chiếu từ RentalContractEditor, RentalContractPreview.
 */
export function parseSystemTermsSections(terms){
  if(typeof terms!=='string'||!terms.trim())return null;
  const blocks=terms.trim().replace(/\r\n/g,'\n').split(/\n{2,}(?=(?:\d+\.\s+|ĐIỀU\s+\d+:\s+))/i);
  if(blocks.length<2)return null;
  const sections=[];
  for(const block of blocks){
    const lines=block.split('\n');
    const heading=lines[0]?.trim()||'';
    const match=heading.match(/^(?:ĐIỀU\s+)?(\d+)[.:]\s+(.+)$/i);
    if(!match)return null;
    sections.push({
      index:match[1],
      title:match[2].trim(),
      heading,
      body:lines.slice(1).join('\n'),
    });
  }
  return sections;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «body».
 * Nhận «sections» từ bên gọi.
 * Điểm gọi chính gồm «join», «sections.map», «replace».
 * H03130 được tham chiếu từ updateClauseBody.
 */
export function serializeSystemTermsSections(sections){
  return sections.map(section=>{
    const body=(section.body||'').replace(/^\n+/,'');
    return body?`${section.heading}\n${body}`:section.heading;
  }).join('\n\n');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value===null||value===undefined||value===''», «!/^\d+$/.test(raw)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «trim», «String», «test», «format», «Number».
 * Điểm gọi trong mã gồm «buildContractModel».
 * H03131 được tham chiếu từ ExternalContractWizard, buildContractModel.
 */
export function formatContractMoney(value){
  if(value===null||value===undefined||value==='')return null;
  const raw=String(value).trim();
  if(!/^\d+$/.test(raw))return null;
  return `${new Intl.NumberFormat('vi-VN').format(Number(raw))} đ`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isValidIsoDate(value)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «isValidIsoDate», «join», «reverse», «value.split».
 * Điểm gọi trong mã gồm «buildContractModel».
 * H03132 được tham chiếu từ ExternalContractWizard, RentalContractEditor.
 */
export function formatContractDate(value){
  return isValidIsoDate(value)?value.split('-').reverse().join('/'):null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isValidIsoDate(value)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «isValidIsoDate», «value.split».
 * Điểm gọi trong mã gồm «buildContractModel».
 * H03133 được tham chiếu từ buildContractModel.
 */
export function formatVietnameseDateLong(value){
  if(!isValidIsoDate(value))return null;
  const [year,month,day]=value.split('-');
  return `ngày ${day} tháng ${month} năm ${year}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(utilities)», «typeof details.waterUnit==='string'&&details.waterUnit.trim()», «waterUnit==='m³'».
 * Nhận «details», «utilities» từ bên gọi.
 * Điểm gọi chính gồm «map», «details.waterUnit.trim», «byKey.get», «pick», «items.map», «format».
 * Điểm gọi trong mã gồm «buildContractModel».
 * H03134 được tham chiếu từ buildContractModel.
 */
function resolveUtilities(details,utilities){
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «value===null||value===undefined||value===''||!Number.isFinite(Number(value))».
   * Nhận «value» từ bên gọi.
   * Điểm gọi chính gồm «Number».
   * Điểm gọi trong mã gồm «extractRoomUtilities», «pick».
   */
  const toAmount=value=>(value===null||value===undefined||value===''||!Number.isFinite(Number(value)))?null:Number(value);
  const byKey=new Map((Array.isArray(utilities)?utilities:[]).map(u=>[u.key,u]));
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Object.prototype.hasOwnProperty.call(details,key)».
   * Nhận «key» từ bên gọi.
   * Điểm gọi chính gồm «toAmount», «byKey.get».
   * Điểm gọi trong mã gồm «resolveUtilities».
   * H03136 được tham chiếu từ resolveUtilities.
   */
  const pick=key=>Object.prototype.hasOwnProperty.call(details,key)?toAmount(details[key]):(byKey.get(key)?.amount??null);
  const waterUnit=(typeof details.waterUnit==='string'&&details.waterUnit.trim())?details.waterUnit.trim():(byKey.get('waterPrice')?.unit||'người');

  const items=[
    {
      key:'electricityPrice',
      label:'Tiền điện',
      amount:pick('electricityPrice'),
      unit:'kWh',
      basis:'tính theo chỉ số công tơ, thanh toán vào cuối các tháng',
    },
    {
      key:'waterPrice',
      label:'Tiền nước',
      amount:pick('waterPrice'),
      unit:waterUnit,
      basis:waterUnit==='m³'?'tính theo chỉ số đồng hồ, thanh toán vào cuối các tháng':'thanh toán vào đầu các tháng',
    },
    {
      key:'internetPrice',
      label:'Internet / Wifi',
      amount:pick('internetPrice'),
      unit:'phòng / tháng',
      basis:'cố định theo phòng',
    },
    {
      key:'servicePrice',
      label:'Dịch vụ chung',
      amount:pick('servicePrice'),
      unit:'người / tháng',
      basis:'tính theo số người ở',
    },
  ];
  return items.map(item=>({
    ...item,
    display:item.amount==null?null:`${new Intl.NumberFormat('vi-VN').format(item.amount)} đ/${item.unit}`,
  }));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «biểu thức tại chỗ», «isMeteredWater||rawInitialWater!=null».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «formatContractMoney», «test», «String», «resolveUtilities», «normalizedUtilities.find», «normalizedUtilities.filter».
 * Điểm gọi trong mã gồm «contractText».
 * H03137 được tham chiếu từ ExternalContractWizard, RentalContractPreview.
 */
export function buildContractModel({
  sourceType,
  externalSignedConfirmed,
  details={},
  initialElectricityReading=undefined,
  initialWaterReading=undefined,
  propertyName='',
  propertyAddress='',
  roomNumber='',
  startDate='',
  endDate='',
  createdAt='',
  contractCode=null,
  utilities=null,
  ownerSignature=null,
  tenantSignature=null,
}){
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «typeof value==='string'&&value.trim()».
   * Nhận «value» từ bên gọi.
   * Điểm gọi chính gồm «value.trim».
   * Điểm gọi trong mã gồm «buildContractModel».
   * H03138 được tham chiếu từ buildContractModel.
   */
  const clean=value=>(typeof value==='string'&&value.trim())?value.trim():null;
  const rentText=formatContractMoney(details.rent);
  const depositText=formatContractMoney(details.deposit);
  const paymentDayValid=/^([1-9]|1\d|2[0-8])$/.test(String(details.paymentDay??''));
  const normalizedUtilities=resolveUtilities(details,utilities);
  const electricity=normalizedUtilities.find(u=>u.key==='electricityPrice');
  const water=normalizedUtilities.find(u=>u.key==='waterPrice');
  const extraUtilities=normalizedUtilities.filter(u=>['internetPrice','servicePrice'].includes(u.key));
  const rawInitialElec=details.initialElectricityReading!==undefined&&details.initialElectricityReading!==null&&details.initialElectricityReading!==''
    ?details.initialElectricityReading
    :initialElectricityReading;
  const initialElectricityReadingDisplay=formatMeterReadingDisplay(rawInitialElec,'kWh');
  const isMeteredWater=isMeteredWaterUnit(water?.unit);
  const rawInitialWater=details.initialWaterReading!==undefined&&details.initialWaterReading!==null&&details.initialWaterReading!==''
    ?details.initialWaterReading
    :initialWaterReading;
  const initialWaterReadingDisplay=(isMeteredWater||rawInitialWater!=null)?formatWaterMeterReadingDisplay(rawInitialWater):null;
  const showInitialWaterReading=Boolean(initialWaterReadingDisplay||(!createdAt&&isMeteredWater));

  const cleanRoom=clean(roomNumber);
  const cleanProperty=clean(propertyName);
  const cleanAddress=clean(propertyAddress);
  const rentalLocation=[
    cleanRoom?`Phòng ${cleanRoom}`:null,
    cleanProperty,
    cleanAddress,
  ].filter(Boolean).join(' – ')||null;

  const isHouse=details.template===HOUSE_RENTAL_TEMPLATE;
  const declaredSigned=isRosterSigned({sourceType,externalSignedConfirmed});
  const fromRoster=isHouse&&details.sourceName==='Nhập danh sách người thuê từ Excel';
  const equipment=clean(details.includedEquipment);
  const contractDate=isHouse
    ?createdAt?(details.contractDate||createdAt.slice(0,10)):contractToday()
    :details.contractDate;
  const filledTerms=fillContractBlanks(details.terms,details.blankValues);
  const termsClean=clean(filledTerms);
  const parsedSections=(details.template||'BASIC')!=='OWNER_SCAN'?parseSystemTermsSections(termsClean||''):null;
  const isOfficialThreePart=Boolean(
    parsedSections
    &&parsedSections.length===3
    &&/trách nhiệm.*bên a/i.test(parsedSections[0].title)
    &&/trách nhiệm.*bên b/i.test(parsedSections[1].title)
    &&/trách nhiệm chung/i.test(parsedSections[2].title)
  );

  return {
    nationalHeader:'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
    nationalMotto:'Độc lập – Tự do – Hạnh phúc',
    title:isHouse?'HỢP ĐỒNG THUÊ NHÀ TRỌ':'HỢP ĐỒNG THUÊ PHÒNG TRỌ',
    contractCode:contractCode?String(contractCode):null,
    declaredSigned,
    contractStatus:declaredSigned?ROSTER_SIGNED_LABEL:'Chưa ký',
    contractDate:formatContractDate(contractDate),
    contractDateLong:formatVietnameseDateLong(contractDate),
    propertyName:cleanProperty,
    propertyAddress:cleanAddress,
    roomNumber:cleanRoom,
    rentalLocation,
    landlord:{
      name:clean(details.landlordName),
      birthDate:formatContractDate(details.landlordBirthDate),
      address:clean(details.landlordAddress),
      identity:clean(details.landlordIdentity),
      identityDate:formatContractDate(details.landlordIdentityDate),
      identityPlace:clean(details.landlordIdentityPlace),
      phone:clean(details.landlordPhone),
    },
    tenant:{
      name:clean(details.tenantName),
      birthDate:formatContractDate(details.tenantBirthDate),
      address:clean(details.tenantAddress),
      identity:clean(details.tenantIdentity),
      identityDate:formatContractDate(details.tenantIdentityDate),
      identityPlace:clean(details.tenantIdentityPlace),
      phone:clean(details.tenantPhone),
      email:clean(details.tenantEmail),
    },
    lease:{
      startDate:formatContractDate(startDate),
      endDate:formatContractDate(endDate),
      startDateLong:formatVietnameseDateLong(startDate),
      endDateLong:formatVietnameseDateLong(endDate),
    },
    finance:{
      rent:rentText,
      deposit:depositText,
      paymentDay:paymentDayValid?String(details.paymentDay):null,
      paymentMethod:clean(details.paymentMethod),
    },
    electricity,
    initialElectricityReading:initialElectricityReadingDisplay,
    water,
    initialWaterReading:initialWaterReadingDisplay,
    showInitialWaterReading,
    extraUtilities,
    utilities:normalizedUtilities,
    isSavedContract:Boolean(createdAt),
    terms:details.template==='OWNER_SCAN'?filledTerms:termsClean,
    officialSections:isOfficialThreePart?{
      partyA:parsedSections[0],
      partyB:parsedSections[1],
      general:parsedSections[2],
    }:null,
    template:details.template||'BASIC',
    additionalOccupants:contractOccupants(details).map(person=>({
      name:clean(person.name),
      identity:clean(person.identity),
      address:clean(person.address),
      phone:clean(person.phone),
      birthDate:formatContractDate(person.birthDate),
      identityDate:formatContractDate(person.identityDate),
    })),
    houseRental:{
      rentalScope:clean(details.rentalScope),
      fromRoster,
      equipment:fromRoster&&equipment?equipmentLabels(equipment.split(', ')):equipment,
      occupants:typeof details.includeOccupants==='boolean'?String(contractOccupants(details).length+1):
        details.occupantCount?String(details.occupantCount):null,
      firstPayment:formatContractDate(details.firstPaymentDate),
      currentAddress:clean(details.tenantCurrentAddress),
      paymentCycle:clean(details.paymentCycle),
    },
    sourceName:clean(details.sourceName),
    scanFullDocument:details.template==='OWNER_SCAN'&&Boolean(details.scanFullDocument),
    ownerSignature,
    tenantSignature,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «model.tenant.email», «model.houseRental.currentAddress», «model.finance.rent».
 * Nhận «model» từ bên gọi.
 * Điểm gọi chính gồm «partyFields», «tenantFields.push», «tenantFields.splice», «map», «model.utilities.filter», «parseSystemTermsSections».
 * Điểm gọi trong mã gồm «contractText».
 * H03139 được tham chiếu từ HouseRentalDocument, contractText.
 */
export function houseRentalSections(model){
  const placeholder='……………………';
  const {fromRoster}=model.houseRental;
  const partyFields=(party,currentAddress)=>[
    ['Ông/bà',party.name],
    ...(fromRoster&&party.birthDate?[['Ngày sinh',party.birthDate]]:[]),
    ['CMND/CCCD số',party.identity],
    ...(fromRoster&&party.identityDate?[['Ngày cấp',party.identityDate]]:[]),
    ...(fromRoster&&party.identityPlace?[['Nơi cấp',party.identityPlace]]:[]),
    ['Nơi đăng ký thường trú',party.address],
    ...(currentAddress?[['Chỗ ở hiện tại',currentAddress]]:[]),
    ['Điện thoại liên hệ',party.phone],
  ];
  const tenantFields=partyFields(model.tenant,model.houseRental.currentAddress);
  if(model.tenant.email)tenantFields.push(['Email liên hệ',model.tenant.email]);
  const groups=[
    {title:'1.1 Nhà cho thuê',fields:[
      ['Địa chỉ và phòng cho thuê',model.rentalLocation],
      ['Phần diện tích thuê',model.houseRental.rentalScope||'Chưa có dữ liệu'],
      ['Trang thiết bị kèm theo',model.houseRental.equipment||'Không có thiết bị ghi nhận'],
    ]},
    {title:'1.2 Mục đích thuê nhà',fields:[['Số người ở',model.houseRental.occupants]]},
    {title:'1.3 Giá cho thuê',fields:[
      ['Giá thuê',model.finance.rent?model.finance.rent+' / tháng':null],
      ['Tiền đặt cọc',model.finance.deposit],
      ...model.utilities.filter(item=>item.display).map(item=>[item.label,item.display]),
      ...(model.initialElectricityReading||!model.isSavedContract
        ?[[fromRoster?'Chỉ số điện ban đầu':'Chỉ số điện khi bàn giao',model.initialElectricityReading||'Chưa điền']]
        :[]),
      ...(model.showInitialWaterReading
        ?[[fromRoster?'Chỉ số nước ban đầu':'Chỉ số nước khi bàn giao',model.initialWaterReading||'Chưa điền']]
        :[]),
    ]},
    {title:'1.4 Thời hạn cho thuê',fields:[
      ['Thời hạn',model.lease.startDate&&model.lease.endDate?`Từ ${model.lease.startDate} đến ${model.lease.endDate}`:null],
    ]},
    {title:'1.5 Hình thức thanh toán',fields:[
      ['Chu kỳ thanh toán',model.houseRental.paymentCycle],
      ['Ngày thanh toán định kỳ',model.finance.paymentDay],
      ['Ngày thanh toán lần đầu',model.houseRental.firstPayment],
      ['Hình thức thanh toán',model.finance.paymentMethod],
    ]},
  ];
  const terms=parseSystemTermsSections(model.terms||'');
  const articles=terms?terms.map(sec=>{
    if(sec.index!=='1')return {title:sec.heading,body:sec.body};
    const [body,...subsections]=sec.body.split(/^1\.([1-5])\s+[^\n]+\n?/m);
    const groupBodies=new Map();
    for(let i=0;i<subsections.length;i+=2)groupBodies.set(subsections[i],subsections[i+1].trim());
    return {title:sec.heading,body:body.trim(),groups:groups.map((group,index)=>({...group,body:groupBodies.get(String(index+1))}))};
  }):[
    {title:'ĐIỀU 1: NỘI DUNG HỢP ĐỒNG',groups},
    ...(model.terms?[{title:'Điều khoản thỏa thuận',body:model.terms}]:[]),
  ];
  /*
   * Điểm gọi chính gồm «map».
   * Nhận «fields» từ bên gọi.
   * Điểm gọi trong mã gồm «houseRentalSections».
   * H03141 được tham chiếu từ houseRentalSections.
   */
  const withPlaceholders=fields=>(fields||[]).map(([label,value])=>[label,value||placeholder]);
  return [
    {title:'I. BÊN CHO THUÊ NHÀ (BÊN A)',fields:partyFields(model.landlord)},
    {title:'II. BÊN THUÊ NHÀ (BÊN B)',fields:tenantFields},
    ...articles,
  ].map(section=>({...section,fields:withPlaceholders(section.fields),
    groups:(section.groups||[]).map(group=>({...group,fields:withPlaceholders(group.fields)})),
  }));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «m.additionalOccupants.length», «m.scanFullDocument», «occupants.length».
 * Nhận «params» từ bên gọi.
 * Điểm gọi chính gồm «buildContractModel», «m.additionalOccupants.map», «join», «filter», «flatMap», «houseRentalSections».
 */
export function contractText(params){
  const m=buildContractModel(params);
  const occupants=m.additionalOccupants.length?['','NGƯỜI Ở CÙNG',...m.additionalOccupants.map((person,index)=>
    [`${index+1}. ${person.name||'Chưa điền họ tên'}`,person.identity&&`CMND/CCCD: ${person.identity}`,
      person.birthDate&&`Ngày sinh: ${person.birthDate}`,person.identityDate&&`Ngày cấp: ${person.identityDate}`,
      person.address&&`Địa chỉ: ${person.address}`,person.phone&&`Điện thoại: ${person.phone}`].filter(Boolean).join(' · ')
  )]:[];
  if(m.scanFullDocument)return occupants.length?[m.terms,...occupants].join('\n'):m.terms;
  if(m.template===HOUSE_RENTAL_TEMPLATE){
    /*
     * Điểm gọi chính gồm «fields.map».
     * Nhận «fields» từ bên gọi.
     * Điểm gọi trong mã gồm «contractText».
     * H03143 được tham chiếu từ contractText.
     */
    const fieldLines=fields=>fields.map(([label,value])=>`${label}: ${value}`);
    return [
      m.nationalHeader,m.nationalMotto,
      `Hà Nội, ${m.contractDateLong||'ngày …… tháng …… năm ……'}`,
      '',m.title,...(m.contractCode?[`Mã hợp đồng: ${m.contractCode}`]:[]),'','Chúng tôi gồm:',
      ...houseRentalSections(m).flatMap(section=>[
        '',section.title,...fieldLines(section.fields),
        ...section.groups.flatMap(group=>[group.title,...fieldLines(group.fields),...(group.body?[group.body]:[])]),
        ...(section.body?[section.body]:[]),
      ]),
      ...occupants,
      '','BÊN THUÊ NHÀ                              BÊN CHO THUÊ NHÀ',
      m.declaredSigned?m.contractStatus:'(Ký, ghi rõ họ tên)                       (Ký, ghi rõ họ tên)',
    ].join('\n');
  }
  const missing='Chưa điền';
  const paymentMethodLine=m.finance.paymentMethod
    ?(m.finance.paymentDay?`${m.finance.paymentMethod} (hạn trả: ngày ${m.finance.paymentDay} hằng tháng)`:m.finance.paymentMethod)
    :(m.finance.paymentDay?`Thanh toán vào ngày ${m.finance.paymentDay} hằng tháng`:missing);

  const lines=[
    m.nationalHeader,
    m.nationalMotto,
    '------------------',
    '',
    m.title,
    ...(m.contractCode?[`Mã hợp đồng: ${m.contractCode}`]:[]),
    `Trạng thái hợp đồng: ${m.contractStatus}`,
    '',
    `Hôm nay ${m.contractDateLong||'ngày …… tháng …… năm ……'}; tại địa chỉ: ${m.propertyAddress||m.propertyName||'Chưa cập nhật'}`,
    'Chúng tôi gồm:',
    '',
    '1. Đại diện bên cho thuê phòng trọ (Bên A):',
    `Ông/bà: ${m.landlord.name||missing}   |   Sinh ngày: ${m.landlord.birthDate||'Chưa cung cấp'}`,
    `Nơi đăng ký HK: ${m.landlord.address||'Chưa cung cấp'}`,
    `CMND/CCCD số: ${m.landlord.identity||'Chưa cung cấp'}   cấp ngày: ${m.landlord.identityDate||'Chưa cung cấp'}   tại: ${m.landlord.identityPlace||'Chưa cung cấp'}`,
    `Số điện thoại: ${m.landlord.phone||missing}`,
    '',
    '2. Bên thuê phòng trọ (Bên B):',
    `Ông/bà: ${m.tenant.name||missing}   |   Sinh ngày: ${m.tenant.birthDate||'Chưa cung cấp'}`,
    `Nơi đăng ký HK thường trú: ${m.tenant.address||'Chưa cung cấp'}`,
    `Số CMND/CCCD: ${m.tenant.identity||'Chưa cung cấp'}   cấp ngày: ${m.tenant.identityDate||'Chưa cung cấp'}   tại: ${m.tenant.identityPlace||'Chưa cung cấp'}`,
    `Số điện thoại: ${m.tenant.phone||missing}`,
    ...occupants,
    '',
    'Sau khi bàn bạc trên tinh thần dân chủ, hai bên cùng có lợi, cùng thống nhất như sau:',
    `Bên A đồng ý cho bên B thuê 01 phòng ở tại địa chỉ: ${m.rentalLocation||'Chưa cập nhật'}`,
    `Giá thuê: ${m.finance.rent?`${m.finance.rent}/tháng`:missing}`,
    `Hình thức thanh toán: ${paymentMethodLine}`,
    `Tiền điện: ${m.electricity?.display?`${m.electricity.display} ${m.electricity.basis}.`:'Chưa thiết lập'}`,
    ...(m.initialElectricityReading||!m.isSavedContract
      ?[`Chỉ số điện khi bàn giao: ${m.initialElectricityReading||'Chưa điền'}`]
      :[]),
    `Tiền nước: ${m.water?.display?`${m.water.display} ${m.water.basis}.`:'Chưa thiết lập'}`,
    ...(m.showInitialWaterReading
      ?[`Chỉ số nước khi bàn giao: ${m.initialWaterReading||'Chưa điền'}`]
      :[]),
  ];

  for(const extra of m.extraUtilities){
    if(extra.display){
      lines.push(`${extra.label}: ${extra.display} (${extra.basis}).`);
    }
  }

  lines.push(
    `Tiền đặt cọc: ${m.finance.deposit||missing}`,
    `Hợp đồng có giá trị kể từ ${m.lease.startDateLong||'ngày …… tháng …… năm ……'} đến ${m.lease.endDateLong||'ngày …… tháng …… năm ……'}.`,
    '',
  );

  if(m.officialSections){
    lines.push(
      'TRÁCH NHIỆM CỦA CÁC BÊN',
      `* ${m.officialSections.partyA.title}:`,
      m.officialSections.partyA.body.trim(),
      `* ${m.officialSections.partyB.title}:`,
      m.officialSections.partyB.body.trim(),
      '',
      'TRÁCH NHIỆM CHUNG',
      m.officialSections.general.body.trim(),
    );
  }else{
    lines.push(
      'TRÁCH NHIỆM CỦA CÁC BÊN VÀ ĐIỀU KHOẢN THỎA THUẬN',
      m.terms||'Chưa nhập điều khoản.',
    );
  }

  lines.push(
    '',
    'ĐẠI DIỆN BÊN B                                  ĐẠI DIỆN BÊN A',
    '(Ký, ghi rõ họ tên)                          (Ký, ghi rõ họ tên)',
  );
  return lines.join('\n');
}

const signingBasePath = '/api/rental-contract-signing';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof value !== 'string'», «/^https:\/\//i.test(value)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «test», «includes».
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «sendSigningLink».
 * H03144 được tham chiếu từ rentalContractsApi.sendSigningLink.
 */
function validSigningShareUrl(value) {
  if (typeof value !== 'string') return false;
  if (/^https:\/\//i.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname) &&
      !url.username && !url.password && !url.search && url.pathname === '/contracts/sign' &&
      /^#local\.[A-Za-z0-9_-]{43}$/.test(url.hash);
  } catch {
    return false;
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
 * Nhận «path», «options» từ bên gọi.
 * Điểm gọi chính gồm «request», «Date.parse».
 * Xử lý lỗi qua «ApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «requestOwnerOtp», «requestTenantOtp».
 * H03145 được tham chiếu từ rentalContractsApi.requestOwnerOtp, rentalContractsApi.requestTenantOtp.
 */
async function signingSms(path, options) {
  const receipt = await request(path, { method: 'POST', ...options });
  if (typeof receipt?.maskedPhone !== 'string' || !Number.isFinite(Date.parse(receipt.expiresAt))
      || !Number.isFinite(Date.parse(receipt.resendAt))) {
    throw new ApiError('Chưa xác nhận được trạng thái gửi SMS. Vui lòng thử lại.', 502);
  }
  return receipt;
}

export const rentalContractsApi={
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/{id}/signature/otp → RentalContractController.sendOtp».
   * Nhận «id» · định danh, «documentHash», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «signingSms».
   * H03146 nhận thao tác từ E00743.
   */
  requestOwnerOtp(id, documentHash, signal) {
    return signingSms(`/${id}/signature/otp`, { basePath, body: { documentHash }, signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/{id}/signature → RentalContractController.sign».
   * Nhận «id» · định danh, «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * H03147 nhận thao tác từ E00744.
   */
  signOwner(id, body, signal) {
    return request(`/${id}/signature`, { basePath, method: 'POST', body, signal });
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «email», «biểu thức tại chỗ».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy, «email» · địa chỉ thư điện tử từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/{id}/signing-link → RentalContractController.signingLink».
   * Điểm gọi chính gồm «request», «Date.parse», «validSigningShareUrl».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03148 được tham chiếu từ sendLink.
   */
  async sendSigningLink(id, signal, email) {
    const receipt = await request(`/${id}/signing-link`, {
      basePath, method: 'POST', signal, body: email ? { email } : undefined,
    });
    if (typeof receipt?.maskedEmail !== 'string' || !Number.isFinite(Date.parse(receipt.expiresAt))
        || !Number.isFinite(Date.parse(receipt.resendAt))
        || (receipt.shareUrl != null && (!validSigningShareUrl(receipt.shareUrl) || typeof receipt.deliveryError !== 'string'))) {
      throw new ApiError('Chưa xác nhận được trạng thái gửi email. Vui lòng thử lại.', 502);
    }
    return receipt;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!/^local\.[A-Za-z0-9_-]{43}$/.test(link?.token) || !Number.isFinite(Date.parse(link.expiresAt))».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/{id}/signing-link/local → RentalContractController.localSigningLink».
   * Điểm gọi chính gồm «request», «test», «Date.parse».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03149 được tham chiếu từ sendLink.
   */
  async createLocalSigningLink(id, signal) {
    const link = await request(`/${id}/signing-link/local`, { basePath, method: 'POST', signal });
    if (!/^local\.[A-Za-z0-9_-]{43}$/.test(link?.token) || !Number.isFinite(Date.parse(link.expiresAt))) {
      throw new ApiError('Chưa nhận được link ký trên máy này. Vui lòng thử lại.', 502);
    }
    return link;
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/rental-contract-signing/open → RentalContractSigningController.open».
   * Nhận «token», «signal» · tín hiệu hủy từ bên gọi.
   * H03150 được tham chiếu từ ContractSigningView.
   */
  openSigningLink(token, signal) {
    return request('/open', { basePath: signingBasePath, method: 'POST', body: { token }, signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/rental-contract-signing/signature/otp → RentalContractSigningController.sendOtp».
   * Nhận «token», «documentHash», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «signingSms».
   * H03151 nhận thao tác từ E02503.
   */
  requestTenantOtp(token, documentHash, signal) {
    return signingSms('/signature/otp', { basePath: signingBasePath, body: { token, documentHash }, signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/rental-contract-signing/signature → RentalContractSigningController.sign».
   * Nhận «token», «signature», «signal» · tín hiệu hủy từ bên gọi.
   * H03152 nhận thao tác từ E02504.
   */
  signTenant(token, signature, signal) {
    return request('/signature', { basePath: signingBasePath, method: 'POST', body: { token, signature }, signal });
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/rental-contracts/templates → RentalContractController.templates».
   * Điểm gọi chính gồm «request», «value.templates.every».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async templates(signal){
    const value=await request('/templates',{basePath,signal});
    if(!value||!Array.isArray(value.templates)||typeof value.scanAvailable!=='boolean'||!value.templates.every(t=>typeof t.id==='string'&&typeof t.name==='string'&&typeof t.terms==='string')){
      throw new ApiError('Không tải được mẫu hợp đồng.',502);
    }
    return value;
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/rental-contracts/rooms/{roomId}/landlord-identity → RentalContractController.landlordIdentity».
   * Nhận «roomId» · phòng cần xử lý, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «parseLandlordIdentity», «request».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03154 được tham chiếu từ ExternalContractWizard, prepareLandlordIdentity.
   */
  async landlordIdentity(roomId,signal){
    return parseLandlordIdentity(await request(`/rooms/${roomId}/landlord-identity`,{basePath,signal}));
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/rooms/{roomId}/landlord-identity → RentalContractController.scanLandlordIdentity».
   * Nhận «roomId» · phòng cần xử lý, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «parseLandlordIdentity», «request».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03155 được tham chiếu từ prepareLandlordIdentity.
   */
  async scanLandlordIdentity(roomId,signal){
    return parseLandlordIdentity(await request(`/rooms/${roomId}/landlord-identity?consent=true`,{basePath,method:'POST',signal}));
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/rental-contracts/rooms/{roomId}/electricity-handover-hint → RentalContractController.electricityHandoverHint».
   * Nhận «roomId» · phòng cần xử lý, «signal» · tín hiệu hủy từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03156 được tham chiếu từ ExternalContractWizard.
   */
  async electricityHandoverHint(roomId,signal){
    return request(`/rooms/${roomId}/electricity-handover-hint`,{basePath,signal});
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!value||typeof value!=='object'||Array.isArray(value)».
   * Nhận «roomId» · phòng cần xử lý, «images», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/rooms/{roomId}/tenant-identity → RentalContractController.tenantIdentity».
   * Điểm gọi chính gồm «body.append», «images.forEach», «request».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03157 được tham chiếu từ scan.
   */
  async scanTenantIdentity(roomId,images,signal){
    const body=new FormData();
    body.append('consent','true');
    images.forEach((image,index)=>body.append('files',image,`cccd-${index+1}.jpg`));
    const value=await request(`/rooms/${roomId}/tenant-identity`,{basePath,method:'POST',body,signal});
    if(!value||typeof value!=='object'||Array.isArray(value)){
      throw new ApiError('Chưa nhận được kết quả quét CCCD. Vui lòng thử lại.',502);
    }
    return value;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «roomId» · phòng cần xử lý, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/rental-contracts/rooms/{roomId} → RentalContractController.list».
   * Điểm gọi chính gồm «request», «value.every», «includes».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03158 được tham chiếu từ RoomContractReader.
   */
  async list(roomId,signal){
    const value=await request(`/rooms/${roomId}`,{basePath,signal});
    if(!Array.isArray(value)||!value.every(v=>Number.isInteger(v.id)&&v.details&&['ACTIVE','SCHEDULED','CLOSED'].includes(v.status)&&typeof v.details.terms==='string')){
      throw new ApiError('Chưa tải được hợp đồng. Vui lòng thử lại.',502);
    }
    return value;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!value||typeof value.fields!=='object'».
   * Nhận «roomId» · phòng cần xử lý, «transcript», «signal» · tín hiệu hủy, «consent=false» từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/scan/extract → RentalContractController.extractFields».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03159 được tham chiếu từ runVlmScan, rescanSinglePage.
   */
  async extractExternalFields(roomId,transcript,signal,consent=false){
    const value=await request('/scan/extract',{basePath,method:'POST',body:{roomId,transcript,consent},signal});
    if(!value||typeof value.fields!=='object'){
      throw new ApiError('Không trích xuất được trường dữ liệu từ văn bản OCR.',502);
    }
    return value;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!value||!value.room||!value.contract||!Number.isInteger(value.contract.id)».
   * Nhận «roomId» · phòng cần xử lý, «details», «files» · các tệp, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/rooms/{roomId}/external → RentalContractController.createExternal».
   * Điểm gọi chính gồm «body.append», «files.forEach», «request».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03160 được tham chiếu từ handleFinalSubmit.
   */
  async uploadExternalContract(roomId,details,files,signal){
    const body=new FormData();
    body.append('details',new Blob([JSON.stringify(details)],{type:'application/json'}));
    files.forEach(file=>body.append('files',file));
    const value=await request(`/rooms/${roomId}/external`,{basePath,method:'POST',body,signal});
    if(!value||!value.room||!value.contract||!Number.isInteger(value.contract.id)){
      throw new ApiError('Chưa xác nhận được hợp đồng đã lưu trữ. Vui lòng tải lại danh sách.',502);
    }
    return value;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!blob||!blob.size».
   * Nhận «contractId» · hợp đồng, «documentId», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/rental-contracts/{contractId}/documents/{documentId} → RentalContractController.downloadDocument».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03161 được tham chiếu từ ExternalContractArchive, openDocument.
   */
  async downloadDocument(contractId,documentId,signal){
    const blob=await request(`/${contractId}/documents/${documentId}`,{basePath,signal,responseType:'blob'});
    if(!blob||!blob.size){
      throw new ApiError('Không tải được tệp hợp đồng gốc.',502);
    }
    return blob;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!value||typeof value.fields!=='object'||!Array.isArray(value.pages)».
   * Nhận «roomId» · phòng cần xử lý, «files» · các tệp, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/scan/vlm → RentalContractController.scanWithVlm».
   * Điểm gọi chính gồm «body.append», «String», «files.forEach», «request».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03162 được tham chiếu từ runVlmScan.
   */
  async scanVlm(roomId,files,signal){
    const body=new FormData();
    body.append('roomId',String(roomId));
    body.append('consent','true');
    files.forEach(file=>body.append('files',file));
    const value=await request('/scan/vlm',{basePath,method:'POST',body,signal});
    if(!value||typeof value.fields!=='object'||!Array.isArray(value.pages)){
      throw new ApiError('Chưa nhận được kết quả phân tích VLM hợp lệ.',502);
    }
    return value;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!blob||!blob.size».
   * Nhận «roomId» · phòng cần xử lý, «files» · các tệp, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/scan/compile-pdf → RentalContractController.compilePdf».
   * Điểm gọi chính gồm «body.append», «String», «files.forEach», «request».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03163 được tham chiếu từ ensureCompiledPdf.
   */
  async compilePdf(roomId,files,signal){
    const body=new FormData();
    body.append('roomId',String(roomId));
    files.forEach(file=>body.append('files',file));
    const blob=await request('/scan/compile-pdf',{basePath,method:'POST',body,signal,responseType:'blob'});
    if(!blob||!blob.size){
      throw new ApiError('Không tạo được bản PDF từ các trang đã tải lên.',502);
    }
    return blob;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!value||!Array.isArray(value.pages)||!value.pages.length||typeof value.totalPages!=='number'».
   * Nhận «roomId» · phòng cần xử lý, «files» · các tệp, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/scan/inspect → RentalContractController.inspectScan».
   * Điểm gọi chính gồm «body.append», «files.forEach», «request».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03164 được tham chiếu từ startScan, scanExternalContractPages.
   */
  async inspectScan(roomId,files,signal){
    const body=new FormData();
    body.append('roomId',roomId);
    body.append('consent','true');
    files.forEach(file=>body.append('files',file));
    const value=await request('/scan/inspect',{basePath,method:'POST',body,signal});
    if(!value||!Array.isArray(value.pages)||!value.pages.length||typeof value.totalPages!=='number'){
      throw new ApiError('Không kiểm tra được danh sách trang từ tài liệu đã chọn.',502);
    }
    return value;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «roomId» · phòng cần xử lý, «meta», «file» · tệp, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/scan/page → RentalContractController.scanPage».
   * Điểm gọi chính gồm «body.append», «String», «request».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03165 được tham chiếu từ rescanSinglePage, startScan.
   */
  async scanPage(roomId,meta,file,signal){
    const body=new FormData();
    body.append('roomId',roomId);
    body.append('consent','true');
    body.append('pageId',meta.pageId);
    body.append('pageNumber',String(meta.pageNumber));
    body.append('totalPages',String(meta.totalPages));
    body.append('fileIndex',String(meta.fileIndex??0));
    body.append('sourcePageIndex',String(meta.sourcePageIndex??1));
    body.append('file',file);
    const value=await request('/scan/page',{basePath,method:'POST',body,signal});
    if(!value||typeof value.pageId!=='string'||typeof value.pageStatus!=='string'||typeof value.text!=='string'){
      throw new ApiError('Kết quả đọc trang không hợp lệ.',502);
    }
    return value;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!value||!Array.isArray(value.pages)||!value.pages.length».
   * Nhận «roomId» · phòng cần xử lý, «files» · các tệp, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/rental-contracts/scan → RentalContractController.scan».
   * Điểm gọi chính gồm «body.append», «files.forEach», «request».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async scan(roomId,files,signal){
    const body=new FormData();
    body.append('roomId',roomId);
    body.append('consent','true');
    files.forEach(file=>body.append('files',file));
    const value=await request('/scan',{basePath,method:'POST',body,signal});
    if(!value||!Array.isArray(value.pages)||!value.pages.length){
      throw new ApiError('Chưa đọc được thông tin hợp lệ từ tài liệu.',502);
    }
    return value;
  },
};
