/*
 * Module Thông báo và realtime · Mobile Expo.
 * Màn hình hoặc route cho thông báo.
 * Phụ thuộc nội bộ gồm «host-ui.tsx», «profile-ui.tsx», «host-context.tsx», «host.ts».
 * Điểm đọc đầu tiên gồm «Notifications».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * notifications.tsx · F00973 · docs/modules/M10.md. Mở qua /host/notifications. Kiểm tra layout và phiên theo màn hình.
 */
import { Text, View, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useHost } from '@/context/host-context';
import { formatHostDate } from '@/services/host';
import { Action, ResourceState, h } from '@/components/host/host-ui';
import { ProfileHeader } from '@/components/profile/profile-ui';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «host.allowed», «host.data.inbox», «host.data.inbox?.hasNext».
 * Điểm gọi chính gồm «useHost».
 * Trả về cây giao diện cho React render.
 */
export default function Notifications(){const host=useHost();return <SafeAreaView style={h.screen}><ProfileHeader title="Thông báo"/>{host.allowed?<FlatList data={host.data.inbox?.items||[]} keyExtractor={item=>String(item.notificationId)} contentContainerStyle={{padding:20,paddingBottom:28}} refreshing={host.loading} /* hiển thị phụ thuộc nhánh của host.allowed. E04040. */ onRefresh={()=>{void host.store.refresh();}} ListHeaderComponent={<ResourceState resource="inbox"/>} ListEmptyComponent={<Text style={h.secondary}>{host.data.inbox?'Chưa có thông báo.':''}</Text>} ItemSeparatorComponent={()=><View style={{height:12}}/>} renderItem={({item})=><View style={h.card}><Text style={[h.itemTitle,!item.read&&{fontWeight:'700'}]}>{item.content}</Text><Text style={h.small}>{formatHostDate(item.createdAt)}</Text>{!item.read&&<Action label="Đánh dấu đã đọc" icon="check" disabled={host.busy} /* «Đánh dấu đã đọc» · khóa khi host.busy · hiển thị phụ thuộc !item.read. E04041. */ onPress={()=>{void host.store.mutate(`/viewings/notifications/${item.notificationId}/read`,undefined,'PUT').catch(()=>{});}}/>}{host.data.viewings?.viewings.some(v=>v.bookingId===item.bookingId)&&<Action label="Xem yêu cầu" icon="calendar" /* «Xem yêu cầu» · hiển thị phụ thuộc host.data.viewings?.viewings.some(v=>v.bookingId===item.bookingId). E04042. */ onPress={()=>router.push({pathname:'/host/viewing',params:{id:item.bookingId}})}/>}</View>} ListFooterComponent={host.data.inbox?.hasNext?<Action label={host.busy?'Đang tải…':'Tải thêm thông báo'} icon="chevron-down" disabled={host.busy} /* «host.busy?'Đang tải…':'Tải thêm thông báo'» · khóa khi host.busy · hiển thị phụ thuộc nhánh của host.data.inbox?.hasNext. E04043. */ onPress={()=>{void host.store.loadNotifications();}}/>:undefined}/>:<View style={h.body}><Text style={h.heading}>Bạn không có quyền truy cập</Text></View>}</SafeAreaView>;}
