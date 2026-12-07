package org.hlrcs.service;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import java.util.*;
import java.util.concurrent.*;
@Component public class DepositStreams {
 public record Changed(Integer houseId){}
 private final Map<Integer,Set<SseEmitter>> streams=new ConcurrentHashMap<>();
 public SseEmitter subscribe(int house){var e=new SseEmitter(25000L);streams.computeIfAbsent(house,k->ConcurrentHashMap.newKeySet()).add(e);Runnable remove=()->{var set=streams.get(house);if(set!=null){set.remove(e);if(set.isEmpty())streams.remove(house,set);}};e.onCompletion(remove);e.onTimeout(()->{remove.run();e.complete();});e.onError(t->remove.run());try{e.send(SseEmitter.event().data("refresh"));}catch(Exception x){remove.run();}return e;}
 @TransactionalEventListener public void changed(Changed change){for(var e:streams.getOrDefault(change.houseId(),Set.of()))try{e.send(SseEmitter.event().data("refresh"));}catch(Exception x){e.complete();}}
}
