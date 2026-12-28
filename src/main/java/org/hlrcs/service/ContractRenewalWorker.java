package org.hlrcs.service;

import jakarta.annotation.PreDestroy;
import org.hlrcs.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;
import java.time.*;

/** Persisted claims + one alarm; hourly reconciliation only repairs missed lifecycle hooks. */
@Service @lombok.extern.slf4j.Slf4j
public class ContractRenewalWorker {
    private final ContractRenewals service;
    private final ContractRenewalRepository renewals;
    private final RentalContractRepository contracts;
    private final ContractRenewalMail mail;
    private final SingleDueWakeup alarm;
    @Value("${app.contract-renewal.enabled:true}") private boolean enabled;
    public ContractRenewalWorker(ContractRenewals service,ContractRenewalRepository renewals,
                                 RentalContractRepository contracts,ContractRenewalMail mail){
        this.service=service;this.renewals=renewals;this.contracts=contracts;this.mail=mail;
        alarm=new SingleDueWakeup("contract-renewal-due",this::drainAndFindNext);
    }
    @TransactionalEventListener public void committed(ContractRenewals.Changed event){
        if(!enabled)return;
        try{service.sync(event.contractId());}catch(RuntimeException ex){log.warn("Renewal scheduling deferred for contract {} ({})",event.contractId(),ex.getClass().getSimpleName());}
        alarm.request();
    }
    @TransactionalEventListener public void scheduled(ContractRenewals.Scheduled ignored){if(enabled)alarm.request();}
    @EventListener(ApplicationReadyEvent.class) public void ready(){reconcile();}
    @Scheduled(fixedDelayString="${app.contract-renewal.reconcile-delay:PT1H}",initialDelayString="${app.contract-renewal.reconcile-delay:PT1H}")
    public void reconcile(){
        if(!enabled)return;
        long after=0;
        for(;;){var ids=contracts.renewalCandidates(after,LocalDate.now(ContractRenewals.VN),PageRequest.of(0,100));if(ids.isEmpty())break;
            for(var id:ids)service.sync(id);after=ids.get(ids.size()-1);}
        alarm.request();
    }
    private Instant drainAndFindNext(){
        if(!enabled)return null;
        for(var id:renewals.due(Instant.now(),PageRequest.of(0,50))){
            var job=service.claim(id,Instant.now());if(job==null)continue;
            boolean success=false;
            try{mail.send(job);success=true;}catch(Exception ex){log.warn("Renewal mail deferred for contract {} ({})",id,ex.getClass().getSimpleName());}
            service.delivered(job,success,Instant.now());
        }
        return renewals.findFirstByNextDueAtIsNotNullOrderByNextDueAtAscContractIdAsc().map(org.hlrcs.entity.ContractRenewal::getNextDueAt).orElse(null);
    }
    @PreDestroy public void stop(){alarm.close();}
}
