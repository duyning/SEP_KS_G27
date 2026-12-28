/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Màn hình hoặc route cho nhà trọ.
 * Phụ thuộc nội bộ gồm «host-ui.tsx», «room-types-screen.tsx», «rooms-screen.tsx», «viewings-screen.tsx», «host-context.tsx».
 * Điểm đọc đầu tiên gồm «PropertyManagement», «back».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * property-management.tsx · F00977 · docs/modules/M05.md. Mở qua /host/property-management. Kiểm tra layout và phiên theo màn hình.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { RoomTypesScreen } from '@/components/host/room-types-screen';
import { RoomsScreen } from '@/components/host/rooms-screen';
import { ViewingsScreen } from '@/components/host/viewings-screen';
import { HostPage, ResourceState, h } from '@/components/host/host-ui';
import { useHost } from '@/context/host-context';

// Stack entry for the same management components: preserve the property's section on Back.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «host.allowed&&!host.data.properties», «!host.allowed||!owned», «section==='room-types'».
 * Điểm gọi chính gồm «useLocalSearchParams», «useHost», «host.data.properties.records.some», «String».
 * Trả về cây giao diện cho React render.
 */
export default function PropertyManagement(){
 const {propertyId,section}=useLocalSearchParams<{propertyId:string;section:string}>();const host=useHost();
 const owned=host.data.properties?.records.some(record=>String(record.propertyId)===propertyId&&record.propertyId!=null);
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
  * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
  * H04071 nhận thao tác từ E04098, E04099, E04100.
  */
 const back=()=>{if(router.canGoBack())router.back();else router.replace({pathname:'/host/property',params:{id:propertyId}});};
 if(host.allowed&&!host.data.properties)return <HostPage title="Quản lý nhà trọ"><ResourceState resource="properties"/></HostPage>;
 if(!host.allowed||!owned)return <HostPage title="Quản lý nhà trọ"><Text style={h.secondary}>Không tìm thấy nhà trọ trong tài khoản này.</Text></HostPage>;
 if(section==='room-types')return <RoomTypesScreen scopedPropertyId={propertyId} /* xét router.canGoBack(). E04098 → H04071. */ onBack={back}/>;
 if(section==='rooms')return <RoomsScreen scopedPropertyId={propertyId} /* xét router.canGoBack(). E04099 → H04071. */ onBack={back}/>;
 if(section==='viewings')return <ViewingsScreen scopedPropertyId={propertyId} /* xét router.canGoBack(). E04100 → H04071. */ onBack={back}/>;
 return <HostPage title="Quản lý nhà trọ"><Text style={h.secondary}>Không tìm thấy mục quản lý.</Text></HostPage>;
}
