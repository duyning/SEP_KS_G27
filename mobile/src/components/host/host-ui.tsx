/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «index.ts», «profile-ui.tsx», «host-context.tsx», «accommodations.ts», «host.ts».
 * Được tham chiếu từ «notifications.tsx», «property-management.tsx», «property-registration.tsx», «property.tsx», «room-type-detail.tsx», «room.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Badge», «HostPage», «Action», «Section», «ResourceState», «PropertyCard», «ViewingCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * host-ui.tsx · F01051 · docs/modules/M04.md.
 */
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authColors as c } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { ContentLoading } from '@/components/loading';
import { ProfileHeader } from '@/components/profile/profile-ui';
import { useHost } from '@/context/host-context';
import { getApiBase } from '@/services/accommodations';
import { formatHostDate, type HostProperty, type HostViewing } from '@/services/host';
export const statusLabel:Record<string,string>={PENDING:'Chờ phản hồi',APPROVED:'Đã xác nhận',REJECTED:'Đã từ chối',CANCELLED:'Đã hủy',VISIBLE:'Đang hiển thị',ACTIVE:'Hoạt động',INACTIVE:'Tạm ẩn',NEEDS_SUPPLEMENT:'Cần bổ sung',VACANT:'Đang trống',OCCUPIED:'Đang thuê'};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «['PENDING','NEEDS_SUPPLEMENT'].includes(value)», «value==='REJECTED'».
 * Nhận «{value}:{value:string}» từ bên gọi.
 * Điểm gọi chính gồm «includes».
 * Trả về cây giao diện cho React render.
 */
export function Badge({value}:{value:string}){return <Text style={[h.badge,{color:['PENDING','NEEDS_SUPPLEMENT'].includes(value)?'#A35B08':value==='REJECTED'?c.error:c.primary}]}>{statusLabel[value]||value}</Text>;}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «root», «host.allowed».
 * Nhận «{title,root=false,children}:{title:string root?:boolean children:ReactNode}» từ bên gọi.
 * Điểm gọi chính gồm «useHost».
 * Trả về cây giao diện cho React render.
 */
export function HostPage({title,root=false,children}:{title:string;root?:boolean;children:ReactNode}){const host=useHost();return <SafeAreaView style={h.screen} edges={root?['top','left','right']:['top','left','right','bottom']}>
  {!root&&<ProfileHeader title={title}/>}{host.allowed?<ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentInsetAdjustmentBehavior={root?'automatic':'never'} refreshControl={<RefreshControl refreshing={host.loading} /* hiển thị phụ thuộc nhánh của host.allowed. E04979. */ onRefresh={()=>{void host.store.refresh();}} tintColor={c.primary}/>} contentContainerStyle={h.body}>{children}</ScrollView>:<View style={h.body}><Text style={h.heading}>Khu vực dành cho chủ trọ</Text><Text style={h.secondary}>Tài khoản hiện tại không có quyền quản lý nhà trọ.</Text><Action label="Quay về Trang chủ" icon="home" /* «Quay về Trang chủ» · hiển thị phụ thuộc nhánh của host.allowed. E04980. */ onPress={()=>router.replace('/home')}/></View>}
</SafeAreaView>;}
/*
 * Trả về cây giao diện cho React render.
 * Nhận «giá trị theo khai báo» từ bên gọi.
 */
export function Action({label,icon,onPress,disabled}:{label:string;icon:ComponentProps<typeof Feather>['name'];onPress():void;disabled?:boolean}){return <AnimatedPressable disabled={disabled} accessibilityLabel={label} scaleTo={0.98} style={h.action} /* khóa khi disabled. E04981. Tra nơi truyền E04041, E04042. */ onPress={onPress}><Feather name={icon} size={21} color={c.primary}/><Text style={h.actionText}>{label}</Text><Feather name="chevron-right" size={18} color={c.textMuted}/></AnimatedPressable>;}
/*
 * Trả về cây giao diện cho React render.
 * Nhận «{title,action,onPress,children}:{title:string action?:string onPress?():void children:ReactNode}» từ bên gọi.
 */
export function Section({title,action,onPress,children}:{title:string;action?:string;onPress?():void;children:ReactNode}){return <View style={{gap:12}}><View style={h.between}><Text style={h.heading}>{title}</Text>{action&&onPress&&<AnimatedPressable style={h.touch} /* hiển thị phụ thuộc action&&onPress. E04982. Tra nơi truyền E05037, E05043. */ onPress={onPress} accessibilityLabel={`${action} ${title}`}><Text style={h.link}>{action}</Text></AnimatedPressable>}</View>{children}</View>;}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «error», «!host.data[resource]», «empty».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useHost».
 */
export function ResourceState({resource,empty}:{resource:'dashboard'|'properties'|'rooms'|'viewings'|'inbox'|'roomTypes';empty?:boolean}){const host=useHost(); const error=host.errors[resource];return error?<View style={h.card}><Text style={h.secondary}>{error}</Text><Action label="Thử lại" icon="refresh-cw" /* «Thử lại» · hiển thị phụ thuộc nhánh của error. E04983. */ onPress={()=>{void host.store.refresh();}}/></View>:!host.data[resource]?<ContentLoading variant="list" count={3} message="Đang tải dữ liệu quản lý..." />:empty?<Text style={h.secondary}>Chưa có dữ liệu trong mục này.</Text>:null;}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «photo&&imageToken&&!failed», «item.totalRooms==null».
 * Nhận «{item}:{item:HostProperty}» từ bên gọi.
 * Điểm gọi chính gồm «useHost», «useState», «getApiBase».
 * Trả về cây giao diện cho React render.
 */
export function PropertyCard({item}:{item:HostProperty}){const {imageToken}=useHost();const [failed,setFailed]=useState(false);const photo=item.photos?.[0];return <AnimatedPressable accessibilityLabel={`Nhà trọ ${item.name}`} scaleTo={0.98} style={[h.card,{flexDirection:'row',gap:12}]} /* onPress của AnimatedPressable chuyển tới router.push. E04984. */ onPress={()=>router.push({pathname:'/host/property',params:{id:item.propertyId||'',registrationId:item.registrationId||''}})}>
  <View style={h.photo}>{photo&&imageToken&&!failed?<Image source={{uri:`${getApiBase()}/api/host/property/photos/${photo.documentId}`,headers:{Authorization:`Bearer ${imageToken}`}}} cachePolicy="none" contentFit="cover" style={{width:'100%',height:'100%'}} /* hiển thị phụ thuộc nhánh của photo&&imageToken&&!failed · cập nhật qua setFailed. E04985. Setter cục bộ, xem effect khi giá trị đổi. */ onError={()=>setFailed(true)}/>:<Feather name="home" size={26} color={c.primary}/>}</View>
  <View style={{flex:1,gap:5}}><Text style={h.itemTitle}>{item.name}</Text><Text style={h.secondary} numberOfLines={2}>{item.address}</Text><Badge value={item.displayStatus}/><Text style={h.small}>{item.totalRooms==null?'Hồ sơ nhà trọ':`${item.totalRooms} phòng · ${item.vacantRooms??'—'} trống`}</Text></View><Feather name="chevron-right" size={18} color={c.textMuted}/>
</AnimatedPressable>;}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «compact».
 * Nhận «{item,compact=false}:{item:HostViewing compact?:boolean}» từ bên gọi.
 * Điểm gọi chính gồm «formatHostDate».
 * Trả về cây giao diện cho React render.
 */
export function ViewingCard({item,compact=false}:{item:HostViewing;compact?:boolean}){return <AnimatedPressable accessibilityLabel={`Yêu cầu ${item.bookingId}`} scaleTo={0.98} style={[h.card,compact&&{padding:12}]} /* onPress của AnimatedPressable chuyển tới router.push. E04986. */ onPress={()=>router.push({pathname:'/host/viewing',params:{id:item.bookingId}})}>{compact?<View style={{flexDirection:'row',gap:12}}><View style={h.icon}><Feather name="calendar" size={20} color={c.primary}/></View><View style={{flex:1,gap:3}}><Text style={h.itemTitle}>{item.roomType}</Text><Text style={h.secondary} numberOfLines={2}>{item.propertyName} · {item.renterName}</Text><Text style={h.small}>{formatHostDate(item.scheduledDate)}</Text><Badge value={item.status}/></View></View>:<><View style={h.between}><View style={h.icon}><Feather name="calendar" size={20} color={c.primary}/></View><Badge value={item.status}/></View><Text style={[h.itemTitle,{marginTop:10}]}>{item.roomType}</Text><Text style={h.secondary}>{item.propertyName} · {item.renterName}</Text><Text style={h.small}>{formatHostDate(item.scheduledDate)}</Text></>}</AnimatedPressable>;}
export const h=StyleSheet.create({screen:{flex:1,backgroundColor:c.background},body:{padding:20,paddingBottom:28,gap:24},title:{fontSize:28,lineHeight:36,fontWeight:'700',color:c.forestInk},heading:{fontSize:19,lineHeight:27,fontWeight:'700',color:c.forestInk},itemTitle:{fontSize:16,lineHeight:23,fontWeight:'600',color:c.forestInk},secondary:{fontSize:13,lineHeight:21,color:c.textSecondary},small:{fontSize:12,lineHeight:19,color:c.textSecondary},card:{padding:16,borderRadius:18,borderWidth:1,borderColor:c.border,backgroundColor:c.surface,gap:7},between:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap'},link:{fontSize:13,lineHeight:21,color:c.primary,fontWeight:'600'},touch:{minHeight:44,justifyContent:'center'},action:{minHeight:56,padding:14,borderWidth:1,borderColor:c.border,borderRadius:16,backgroundColor:c.surface,flexDirection:'row',gap:12,alignItems:'center'},actionText:{flex:1,fontSize:14,lineHeight:21,color:c.forestInk,fontWeight:'600'},badge:{fontSize:12,lineHeight:19,paddingHorizontal:9,paddingVertical:4,backgroundColor:c.softMint,borderRadius:8,alignSelf:'flex-start'},icon:{height:40,width:40,borderRadius:12,backgroundColor:c.softMint,alignItems:'center',justifyContent:'center'},photo:{width:80,height:96,borderRadius:12,overflow:'hidden',backgroundColor:c.softMint,alignItems:'center',justifyContent:'center'}});



