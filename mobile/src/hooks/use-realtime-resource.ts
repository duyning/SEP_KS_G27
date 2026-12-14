import {useCallback,useRef,useEffect} from 'react';
import {useFocusEffect} from 'expo-router';
import {subscribeRealtimeSignals,type RealtimeSignal} from '@/services/realtime-signals';

/** Only the focused screen reacts; push is a signal, not a source of private DTOs. */
export function useRealtimeResource(types:readonly string[],onChange:(event:RealtimeSignal)=>void,enabled=true){
 const callback=useRef(onChange);useEffect(()=>{callback.current=onChange;},[onChange]);
 const key=JSON.stringify(types);
 useFocusEffect(useCallback(()=>{if(!enabled)return;return subscribeRealtimeSignals(JSON.parse(key),event=>callback.current(event));},[key,enabled]));
}
