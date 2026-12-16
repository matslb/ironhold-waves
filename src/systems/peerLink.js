// Send one complete description per side over the room, bounded so a blocked
// STUN server cannot stall the handshake. Each link handles a single offer.
const ICE_WAIT_MS = 2000;
const MAX_PACKET = 64 * 1024;
const STATE_BACKLOG = 24 * 1024;
const encoder = new TextEncoder();

export function createPeerLink({
  host, signal, onData, onChange, PeerConnection = globalThis.RTCPeerConnection, clock = globalThis
}) {
  let pc, events, frames, finishGathering;
  let session = "", offered = false, accepted = false, closed = false;
  let ready = null;

  function report(value) {
    if (ready === value) return;
    ready = value;
    onChange(value);
  }

  function stop(failed = false) {
    if (closed) return;
    closed = true;
    finishGathering?.();
    frames?.close();
    events?.close();
    pc?.close();
    if (ready || failed) report(false);
  }

  function update() {
    if (closed) return;
    const states = [pc.connectionState, pc.iceConnectionState];
    if (states.includes("closed") || states.includes("failed")) {
      stop(true);
    } else if (states.includes("disconnected")) {
      // A temporary network switch can recover without a fresh offer.
      if (ready) report(false);
    } else if (events.readyState === "open" && frames.readyState === "open") {
      report(true);
    }
  }

  function channel(label, id, options) {
    // Both endpoints create the same negotiated channels. Old movement
    // packets can expire without delaying an ordered attack or reward.
    const dc = pc.createDataChannel(label, { negotiated: true, id, ...options });
    dc.onopen = update;
    dc.onclose = dc.onerror = () => stop(true);
    dc.onmessage = event => {
      if (!closed && typeof event.data === "string" && event.data.length <= MAX_PACKET) onData(event.data);
    };
    return dc;
  }

  function setup() {
    pc = new PeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    events = channel("events", 0, { ordered: true });
    frames = channel("frames", 1, { ordered: false, maxRetransmits: 0 });
    pc.onconnectionstatechange = pc.oniceconnectionstatechange = update;
  }

  async function describe(description) {
    if (closed) return;
    await pc.setLocalDescription(description);
    if (closed) return;
    if (pc.iceGatheringState !== "complete") {
      await new Promise(resolve => {
        const timer = clock.setTimeout(() => finishGathering?.(), ICE_WAIT_MS);
        finishGathering = () => {
          clock.clearTimeout(timer);
          pc.onicegatheringstatechange = null;
          finishGathering = null;
          resolve();
        };
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === "complete") finishGathering?.();
        };
      });
    }
    if (closed) return;
    // localDescription now includes all candidates gathered before timeout.
    const { type, sdp } = pc.localDescription;
    offered = host;
    await signal({ type, session, sdp });
  }

  async function start() {
    if (closed || pc) return;
    try {
      setup();
      if (host) {
        session = globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
        await describe(await pc.createOffer());
      }
    } catch {
      stop(true);
    }
  }

  async function accept(packet) {
    if (closed || accepted || packet?.type !== (host ? "answer" : "offer")) return;
    const { type, sdp } = packet;
    if (typeof packet.session !== "string" || !packet.session || packet.session.length > 128
        || typeof sdp !== "string" || !sdp || sdp.length > MAX_PACKET) return;
    if (host && (!offered || packet.session !== session)) return;
    // Firebase may replay the last value while setRemoteDescription is pending.
    accepted = true;
    session = packet.session;
    try {
      if (!pc) setup();
      await pc.setRemoteDescription({ type, sdp });
      if (!host && !closed) await describe(await pc.createAnswer());
    } catch {
      stop(true);
    }
  }

  function congested() {
    return !!ready && frames.bufferedAmount >= STATE_BACKLOG;
  }

  function send(raw, transient = false) {
    if (!ready || closed || typeof raw !== "string" || (transient && congested())) return false;
    const dc = transient ? frames : events;
    const remaining = (transient ? MAX_PACKET : MAX_PACKET * 2) - dc.bufferedAmount;
    const limit = Math.min(remaining, MAX_PACKET, pc.sctp?.maxMessageSize || MAX_PACKET);
    // Most messages fit even at three UTF-8 bytes per UTF-16 code unit.
    if (raw.length > limit || (raw.length * 3 > limit && encoder.encode(raw).length > limit)) return false;
    try {
      dc.send(raw);
      return true;
    } catch {
      return false;
    }
  }

  return {
    start, accept, send,
    get open() { return ready === true; },
    get congested() { return congested(); },
    close() { stop(); }
  };
}
