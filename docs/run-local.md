# Run the project locally on Windows

## Intermittent connection diagnostics

Chat history/inbox GETs now retry transient failures twice and preserve their last
confirmed data. Sends are not automatically retried. A persistent background read
failure is shown as a sync status, while initial-load/send failures remain errors.
Restoring a tab reconnects SSE and uses its server resync once, rather than emitting
an extra local resync. Tests cover retry recovery, cancellation and duplicate resync.

`ERR_NETWORK_ACCESS_DENIED` in Edge does not identify the responsible network
filter. HTTP 500s were also observed historically but did not reproduce in direct
backend/proxy checks. These changes improve recovery and diagnostics; they do not
prove that persistent browser network blocking has been resolved. VPN was unchanged.

If Edge's Console shows `ERR_NETWORK_ACCESS_DENIED` for `/src/...` or
`/api/auth/me`, the browser/network layer denied the request before an HTTP
response. This was observed on 2026-11-25 while the server endpoints were reachable
from outside that browser. A failed lazy route import previously unmounted React;
the root error boundary now provides a reload action instead of a blank screen.
Do not treat that fallback as a repair for the browser's network restriction.
Check browser VPN/network controls and endpoint protection with the user's consent.
The merge switched App/PortalScreens to lazy route imports. Those route loaders now
retry recognizable module-loading failures twice (350ms and 1000ms), then surface
the root error fallback. Runtime/syntax exceptions are never retried. The network
error alone does not establish that VPN caused it; leave VPN unchanged unless a
controlled comparison establishes a relationship.

Community's SSE connection no longer expires every 60 seconds; it rotates after
five minutes and checks session/account access on every heartbeat/event. Restart
the backend from the Full Stack configuration to apply this backend change; Vite
hot reload alone cannot replace the running Java service. Background feed resyncs
keep the current cards visible and retry temporary failures before reporting them.

## IntelliJ IDEA

Select **HL-RCS Full Stack** under **Application**, then Run. IntelliJ runs Maven `compile` before launching the Java main class.
**HL-RCS Full Stack (Maven)** is also available under **Maven**.
This configuration compiles with Maven and starts Spring Boot plus the Vite frontend.
It has no IntelliJ `Make` step, so it does not depend on the JPS build server connection.
Use the configured Java 17 SDK. The working directory is the repository root.

The shared Full Stack configurations and `run-local.cmd` use Web API port 18080
and Vite port 5173. The launcher sets `API_TARGET` for the Vite proxy. The mobile
launcher uses App API port 8081 and Expo port 8082.

To run both, start one Full Stack configuration, wait for Vite on 5173, then run
`npm run dev` in `mobile`. The mobile launcher reuses the running web services.
If IntelliJ reports that port 18080 is in use, use the existing web session or stop
it from its original launcher before starting a new one.
The JVM socket temporary directory is set to `target` (created by Maven before startup).
On this machine the default short-name TEMP path caused `Selector.open()` to fail with
`UnixDomainSockets.connect0: Invalid argument: connect`; using a project-local directory
passed the same diagnostic. The script also sets TEMP/TMP only for its own child processes.
Existing MySQL credentials in ignored `config/mysql-local.properties` are loaded automatically.
With the bundled Windows MySQL under `.local/`, Spring Boot starts it on demand and waits for
MySQL to respond on port 3306 before configuring the datasource. This also works with the direct `HlRcsApplication`
configuration and `mvnw.cmd spring-boot:run`, when the working directory is the repository root.
A linked worktree can use the bundle from the main checkout. Spring uses the schema in the datasource URL.
For a separately managed MySQL on the same address, pass the JVM option `-Dhlrcs.mysql.auto-start=false`.

## Terminal fallback

From the repository root:

```powershell
.\run-local.cmd
```

This uses `JAVA_HOME` when configured, otherwise the installed JDK at
`C:\Program Files\Java\jdk-17` if present. Node.js and frontend dependencies are resolved
by the existing full-stack launcher. Stop the command with Ctrl+C to stop both processes.

Frontend: http://127.0.0.1:5173/community

Backend: http://127.0.0.1:18080/api/community/posts

## IntelliJ abnormal build process termination

`Permission denied: connect: /127.0.0.1:<port>` from `org.jetbrains.jps.cmdline.BuildMain`
means the IntelliJ build process could not connect to the IDE on its local socket.
It is different from a Java compilation error or a database connection failure.
The Maven configuration above avoids that failing JPS build step; it does not change
firewall, antivirus or Windows network permissions.

JetBrains documentation: https://www.jetbrains.com/help/idea/delegate-build-and-run-actions-to-maven.html
