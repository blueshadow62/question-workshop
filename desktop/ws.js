// Minimal, zero-dependency RFC 6455 WebSocket server for lightweight change notifications.
'use strict';

const crypto = require('node:crypto');

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function encodeFrame(opcode, payloadBuf) {
  const payload = Buffer.isBuffer(payloadBuf) ? payloadBuf : Buffer.from(String(payloadBuf || ''), 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function attachWebSocket(server, opts) {
  const options = opts || {};
  const wsPath = options.path || '/ws';
  const authorize = typeof options.authorize === 'function' ? options.authorize : () => true;
  const clients = new Set();

  function sendText(socket, obj) {
    if (socket.destroyed || !socket.writable) return;
    try {
      socket.write(encodeFrame(0x01, Buffer.from(JSON.stringify(obj), 'utf8')));
    } catch (_) {}
  }

  function sendControl(socket, opcode, payload) {
    if (socket.destroyed || !socket.writable) return;
    try {
      socket.write(encodeFrame(opcode, payload || Buffer.alloc(0)));
    } catch (_) {}
  }

  server.on('upgrade', (req, socket) => {
    let parsed;
    try {
      parsed = new URL(req.url || '/', 'http://127.0.0.1');
    } catch (_) {
      socket.destroy();
      return;
    }
    if (parsed.pathname !== wsPath) {
      socket.destroy();
      return;
    }
    const wsKey = req.headers['sec-websocket-key'];
    const upgrade = String(req.headers.upgrade || '').toLowerCase();
    if (!wsKey || upgrade !== 'websocket' || !authorize(req, parsed)) {
      socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }

    const accept = crypto.createHash('sha1').update(wsKey + WS_GUID).digest('base64');
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
      'Upgrade: websocket\r\n' +
      'Connection: Upgrade\r\n' +
      'Sec-WebSocket-Accept: ' + accept + '\r\n\r\n'
    );
    socket.setNoDelay(true);

    const code = String(parsed.searchParams.get('code') || '*').trim().toUpperCase().slice(0, 16) || '*';
    const client = { socket, code, alive: true };
    clients.add(client);

    let buf = Buffer.alloc(0);
    socket.on('data', chunk => {
      buf = Buffer.concat([buf, chunk]);
      // Guard against oversized control/text payloads from untrusted clients.
      if (buf.length > 16384) {
        sendControl(socket, 0x08);
        socket.end();
        return;
      }
      while (buf.length >= 2) {
        const b0 = buf[0];
        const b1 = buf[1];
        const opcode = b0 & 0x0f;
        const masked = (b1 & 0x80) !== 0;
        let len = b1 & 0x7f;
        let offset = 2;
        if (len === 126) {
          if (buf.length < 4) return;
          len = buf.readUInt16BE(2);
          offset = 4;
        } else if (len === 127) {
          if (buf.length < 10) return;
          len = Number(buf.readBigUInt64BE(2));
          offset = 10;
        }
        const need = offset + (masked ? 4 : 0) + len;
        if (buf.length < need) return;
        let payload = buf.subarray(offset + (masked ? 4 : 0), need);
        if (masked) {
          const mask = buf.subarray(offset, offset + 4);
          const unmasked = Buffer.alloc(len);
          for (let i = 0; i < len; i++) unmasked[i] = payload[i] ^ mask[i & 3];
          payload = unmasked;
        }
        buf = buf.subarray(need);

        client.alive = true;
        if (opcode === 0x08) {
          sendControl(socket, 0x08);
          socket.end();
          return;
        }
        if (opcode === 0x09) {
          sendControl(socket, 0x0a, payload);
        }
      }
    });

    const cleanup = () => { clients.delete(client); };
    socket.on('close', cleanup);
    socket.on('error', cleanup);
    sendText(socket, { type: 'hello', code });
  });

  const heartbeat = setInterval(() => {
    for (const client of clients) {
      if (!client.alive) {
        client.socket.destroy();
        clients.delete(client);
        continue;
      }
      client.alive = false;
      sendControl(client.socket, 0x09);
    }
  }, 25000);
  heartbeat.unref();

  return {
    broadcastChange(code, rev) {
      const target = String(code || '*').trim().toUpperCase();
      const msg = { type: 'changed', code: target, rev: rev || Date.now() };
      for (const client of clients) {
        if (client.code === '*' || target === '*' || client.code === target) {
          sendText(client.socket, msg);
        }
      }
    },
    clientCount() {
      return clients.size;
    },
    closeAll() {
      clearInterval(heartbeat);
      for (const client of clients) {
        try {
          sendControl(client.socket, 0x08);
          client.socket.destroy();
        } catch (_) {}
      }
      clients.clear();
    }
  };
}

module.exports = {
  attachWebSocket,
  encodeFrame
};
