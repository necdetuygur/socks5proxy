const net = require("net");

const PORT = 25613;

console.log("Server starting now...");

const server = net.createServer((client) => {
  client.once("data", (chunk) => {
    const ver = chunk[0];
    if (ver !== 5) {
      client.end();
      return;
    }

    client.write(Buffer.from([5, 0]));

    client.once("data", (chunk2) => {
      const atyp = chunk2[3];
      let host;
      let port;
      let offset = 4;

      if (atyp === 1) {
        host = chunk2.slice(offset, offset + 4).join(".");
        offset += 4;
      } else if (atyp === 3) {
        const len = chunk2[offset];
        offset += 1;
        host = chunk2.slice(offset, offset + len).toString();
        offset += len;
      } else {
        client.end();
        return;
      }

      port = chunk2.readUInt16BE(offset);

      const target = net.createConnection(port, host, () => {
        client.write(Buffer.from([5, 0, 0, 1, 0, 0, 0, 0, 0, 0]));

        target.pipe(client);
        client.pipe(target);
      });

      target.on("error", () => client.end());
    });
  });

  client.on("error", () => {});
});

server.listen(PORT, () => {
  console.log(`SOCKS5 Proxy Çalışıyor: 0.0.0.0:${PORT}`);
});
