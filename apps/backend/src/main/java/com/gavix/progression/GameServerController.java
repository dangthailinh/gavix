package com.gavix.progression;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import static com.gavix.progression.ProgressionDtos.*;

@RestController
@RequestMapping("/api/v1/game-services")
class GameServerController {
    private final PlaySessionService sessions;
    GameServerController(PlaySessionService sessions) {this.sessions=sessions;}
    @PostMapping("/sessions") ServerSession exchange(@RequestHeader("Authorization") String key,@Valid @RequestBody Exchange body) {return sessions.exchange(key,body);}
    @PostMapping("/heartbeat") Session heartbeat(@RequestHeader("Authorization") String key,@Valid @RequestBody ServerHeartbeat body) {return sessions.serverHeartbeat(key,body);}
    @PostMapping("/events") Award event(@RequestHeader("Authorization") String key,@Valid @RequestBody Event body) {return sessions.event(key,body);}
    @PostMapping("/end") @ResponseStatus(HttpStatus.NO_CONTENT) void end(@RequestHeader("Authorization") String key,@Valid @RequestBody ServerEnd body) {sessions.serverEnd(key,body.sessionToken());}
}
