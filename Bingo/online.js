let bingoSession = null;

function multiplayerStatus(message, active = false) {
    $("#connection-status").text(message);
    $("#connection").text(active ? "Disconnect" : "Open Connection");
}

function initConnection() {
    if (bingoSession) {
        resetConnection("Disconnected.");
        return;
    }
    if (typeof Peer !== "function") {
        multiplayerStatus("Multiplayer could not load. Reload the page and try again.");
        return;
    }

    const inviteId = gup("room");
    if (inviteId && !/^jahvabingo-v2-[a-f0-9]{32}$/.test(inviteId)) {
        multiplayerStatus("Invalid multiplayer invite. Ask the host for a new link.");
        return;
    }
    const id = inviteId || "jahvabingo-v2-" + Array.from(
        crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")
    ).join("");
    const session = {
        id,
        host: !inviteId,
        clients: new Set(),
        ready: false,
        timer: null,
        fingerprint: JSON.stringify([
            VERSION.id, DIFFICULTY, LAYOUT, SEED,
            $("#bingo td").map((_, square) => square.textContent).get()
        ])
    };
    bingoSession = session;
    multiplayerStatus(session.host ? "Opening connection…" : "Joining the shared board…", true);
    startPeer(session);
}

async function getPeerOptions() {
    const iceServers = [{ urls: "stun:stun.l.google.com:19302" }];
    const endpoint = document.querySelector('meta[name="bingo-turn-credentials"]')?.content;
    if (endpoint) {
        try {
            const response = await fetch(endpoint, { cache: "no-store", signal: AbortSignal.timeout(5000) });
            if (!response.ok) throw new Error("TURN credential request failed");
            const credentials = await response.json();
            if (!Array.isArray(credentials.iceServers)) throw new Error("Invalid TURN credential response");
            iceServers.push(...credentials.iceServers);
        } catch (error) {
            console.warn("TURN credentials unavailable. Trying a direct connection.", error);
        }
    }
    return { secure: true, config: { iceServers } };
}

async function startPeer(session) {
    const options = await getPeerOptions();
    if (bingoSession !== session) return;
    const peer = session.host ? new Peer(session.id, options) : new Peer(options);
    session.peer = peer;
    session.timer = setTimeout(() => {
        resetConnection("Connection timed out. Open it again to retry.");
    }, 15000);

    peer.on("error", error => {
        if (bingoSession !== session || session.peer !== peer) return;
        resetConnection(error.type === "peer-unavailable" ?
            "This invite has expired or the host is offline." :
            "Multiplayer connection failed. Open it again to retry.");
    });

    peer.on("disconnected", () => {
        if (bingoSession === session && session.peer === peer) {
            resetConnection("Lost contact with the signaling server. Open the connection again to retry.");
        }
    });

    peer.on("open", () => {
        if (bingoSession !== session || session.peer !== peer) return;
        if (session.host) {
            clearTimeout(session.timer);
            session.ready = true;
            const invite = new URL(location.href);
            invite.searchParams.set("room", session.id);
            $("#room-invite").prop("hidden", false);
            $("#invite-link").val(invite.href);
            updatePlayerCount(session);
        } else {
            const host = peer.connect(session.id, {
                reliable: true,
                serialization: "json",
                metadata: session.fingerprint
            });
            if (host) watchHost(session, host);
            else resetConnection("Could not join the board. Open the connection again to retry.");
        }
    });

    peer.on("connection", client => {
        if (bingoSession !== session || !session.host) {
            client.close();
            return;
        }
        watchClient(session, client);
    });
}

function watchHost(session, host) {
    session.connection = host;
    host.on("data", message => {
        if (bingoSession !== session || !message) return;
        if (message.type === "wrong-board" && !session.ready) {
            resetConnection("This invite is for a different board. Open the original invite link.");
        } else if (message.type === "board" && !session.ready && Array.isArray(message.colours) &&
            message.colours.length === SQUARE_COUNT && message.colours.every(colour => ALL_COLOURS.includes(colour))) {
            forEachSquare((i, square) => applySquareColour(square, message.colours[i]));
            clearTimeout(session.timer);
            session.ready = true;
            multiplayerStatus("Connected to the host.", true);
        } else if (session.ready && validMark(message)) {
            paintRemoteMark(message);
        }
    });
    const hostLeft = () => {
        if (bingoSession === session) resetConnection("Disconnected from the host. Open the connection again to retry.");
    };
    host.on("close", hostLeft);
    host.on("error", hostLeft);
}

function watchClient(session, client) {
    client.on("open", () => {
        if (bingoSession !== session) return;
        if (client.metadata !== session.fingerprint) {
            client.send({ type: "wrong-board" });
            return;
        }
        const colours = [];
        forEachSquare((i, square) => colours[i] = getColourClass(square));
        session.clients.add(client);
        client.send({ type: "board", colours });
        updatePlayerCount(session);
    });
    client.on("data", message => {
        if (bingoSession !== session || !session.clients.has(client) || !validMark(message)) return;
        paintRemoteMark(message);
        broadcastMark(session, message);
    });
    const removeClient = () => {
        if (session.clients.delete(client) && bingoSession === session) updatePlayerCount(session);
    };
    client.on("close", removeClient);
    client.on("error", removeClient);
}

function updatePlayerCount(session) {
    const count = session.clients.size;
    multiplayerStatus(count === 0 ? "Waiting for players. Copy the invite link to share this board." :
        `Hosting ${count} connected ${count === 1 ? "player" : "players"}.`, true);
}

function validMark(message) {
    return message && message.type === "mark" && Number.isInteger(message.slot) &&
        message.slot >= 1 && message.slot <= SQUARE_COUNT && ALL_COLOURS.includes(message.colour);
}

function paintRemoteMark(message) {
    applySquareColour($("#slot" + message.slot), message.colour);
}

function broadcastMark(session, message) {
    for (const client of session.clients) {
        if (client.open) client.send(message);
    }
}

function updateConnectionSquare(square, colour) {
    const session = bingoSession;
    if (!session?.ready) return;
    const message = { type: "mark", slot: Number(square.attr("id").slice(4)), colour };
    if (session.host) broadcastMark(session, message);
    else if (session.connection.open) session.connection.send(message);
}

function resetConnection(message = "") {
    const session = bingoSession;
    bingoSession = null;
    if (session) {
        clearTimeout(session.timer);
        session.peer?.destroy();
    }
    $("#room-invite").prop("hidden", true);
    $("#invite-link").val("");
    multiplayerStatus(message);
}
