// A socket alone doesn't make a room. Hosts need a confirmed subscription,
// and guests also need a live welcome (a retained host record can be stale).
export function createRoomConnection({
  mqtt, topic, localId, host, hello, onReady, onStatus, onMessage, clock = globalThis
}) {
  let client = null;
  let timer;
  let failures = 0;
  let ready = false;
  let established = false;
  let hostId = "";

  function dispose(force) {
    clock.clearTimeout(timer);
    const previous = client;
    client = null; // Late close events and pending subscription promises become inert.
    ready = false;
    previous?.end(force);
  }

  function retry(reason) {
    dispose(true);
    failures++;
    if (!established && failures >= 3) {
      onStatus(reason, true);
      return;
    }
    timer = clock.setTimeout(start, Math.min(1000 * 2 ** (failures - 1), 8000));
    onStatus(established ? "Reconnecting…" : reason + " Retrying…");
  }

  function confirm() {
    clock.clearTimeout(timer);
    ready = established = true;
    failures = 0;
    onReady();
  }

  function lookForHost() {
    ready = false;
    onStatus(established ? "Reconnecting to host…" : "Looking for host…");
    let attempts = 0;
    function greet() {
      if (++attempts > 3) {
        dispose(true);
        onStatus("No host replied. Check the code and try again.", true);
        return;
      }
      timer = clock.setTimeout(greet, 4000);
      client.publish(topic, hello(), { qos: 0 });
    }
    greet();
  }

  function start() {
    dispose(true);
    const id = localId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 18);
    const options = {
      clean: true,
      connectTimeout: 6000,
      forceNativeWebSocket: true,
      // One client per attempt. Automatic resubscribe can resolve a second
      // subscribe with an empty grant before the broker responds.
      reconnectPeriod: 0,
      resubscribe: false,
      queueQoSZero: false,
      clientId: "ironhold_" + id + "_" + Math.floor(Math.random() * 10000)
    };
    if (host) options.will = { topic, payload: "", qos: 0, retain: true };
    try {
      client = mqtt.connect("wss://broker.emqx.io:8084/mqtt", options);
    } catch {
      retry("Can't reach the room server.");
      return;
    }
    const socket = client;
    let subscribed = false;
    timer = clock.setTimeout(() => retry("Room connection timed out."), 8000);
    socket.on("connect", async () => {
      if (socket !== client) return;
      let grants;
      try {
        grants = await socket.subscribeAsync(topic);
      } catch {
        if (socket === client) retry("Room request failed.");
        return;
      }
      if (socket !== client) return;
      if (!grants?.some(grant => grant.topic === topic && grant.qos === 0)) {
        retry("Room request refused.");
        return;
      }
      clock.clearTimeout(timer);
      subscribed = true;
      if (host) confirm();
      else lookForHost();
    });
    function disconnected() {
      if (socket === client) retry("Lost connection to the room server.");
    }
    socket.on("error", disconnected);
    socket.on("close", disconnected);
    socket.on("message", (channel, payload, packet) => {
      if (socket !== client || channel !== topic || !subscribed) return;
      if (!payload.length) {
        // The broker sends an empty will when the host loses its socket.
        // Give the host a chance to reconnect before ending the session.
        if (!host && ready) lookForHost();
        return;
      }
      let message;
      try {
        message = JSON.parse(payload.toString());
      } catch {
        return;
      }
      if (!message?.id || message.id === localId) return;
      if (!host && !ready) {
        if (message.kind === "kick" && message.targetId === localId) {
          onMessage(message, payload.length);
          return;
        }
        if (message.kind !== "welcome" || !message.state || packet?.retain) return;
        if (message.targetId && message.targetId !== localId) return;
        if (hostId && message.id !== hostId) return;
        hostId = message.id;
        confirm();
      }
      onMessage(message, payload.length);
    });
  }

  return {
    start,
    get congested() {
      // MQTT.js exposes the native WebSocket on its browser stream.
      return (client?.stream?.socket?.bufferedAmount || 0) > 32 * 1024;
    },
    publish(payload, retain = false) {
      if (ready) client.publish(topic, payload, { qos: retain ? 1 : 0, retain });
    },
    end() {
      if (host && ready) client.publish(topic, "", { qos: 1, retain: true });
      dispose(!ready);
    }
  };
}
