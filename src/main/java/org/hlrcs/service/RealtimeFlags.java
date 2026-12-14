package org.hlrcs.service;

import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component @lombok.RequiredArgsConstructor
public class RealtimeFlags {
    private final Environment environment;
    public boolean enabled(){return environment.getProperty("app.realtime.enabled",Boolean.class,true);}
    public boolean allows(String type){
        String family=type.substring(0,type.indexOf('.'));
        return enabled()&&environment.getProperty("app.realtime.flows."+family,Boolean.class,true);
    }
}
