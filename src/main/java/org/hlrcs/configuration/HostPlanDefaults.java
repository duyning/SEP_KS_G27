package org.hlrcs.configuration;
@org.springframework.stereotype.Component @lombok.RequiredArgsConstructor
public class HostPlanDefaults implements org.springframework.boot.ApplicationRunner {
 private final org.hlrcs.service.HostPlanService plans;
 public void run(org.springframework.boot.ApplicationArguments args){plans.ensureFree();}
}
