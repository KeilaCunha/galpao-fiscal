/* Galpão Fiscal — sistema neste computador.
   A tela continua a mesma. A base fica em dados/base.json. */
const http = require("http");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname);
const porta = 8765;
const baseFile = path.join(root, "dados", "base.json");
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8"
};

function baseValida(obj) {
  return !!(obj && typeof obj === "object" && obj.config
    && Array.isArray(obj.notas) && Array.isArray(obj.produtos)
    && Array.isArray(obj.clientes) && Array.isArray(obj.fornecedores));
}

function semente() {
  const src = fs.readFileSync(path.join(root, "js", "data.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(src, sandbox, { filename: "data.js" });
  const seed = sandbox.window.SEED;
  if (!baseValida(seed)) throw new Error("A demonstração em js/data.js não serviu de base.");
  seed.config.base = "Arquivo neste computador";
  return seed;
}

function garantirBase() {
  if (fs.existsSync(baseFile)) {
    const atual = JSON.parse(fs.readFileSync(baseFile, "utf8"));
    if (baseValida(atual)) return;
  }
  fs.mkdirSync(path.dirname(baseFile), { recursive: true });
  gravarBase(semente());
}

function gravarBase(obj) {
  fs.mkdirSync(path.dirname(baseFile), { recursive: true });
  const tmp = baseFile + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2));
  fs.renameSync(tmp, baseFile);
}

function arquivoPedido(urlPath) {
  let nome = decodeURIComponent(urlPath.split("?")[0]);
  if (nome === "/") nome = "/index.html";
  const alvo = path.resolve(root, "." + nome);
  if (alvo !== root && !alvo.startsWith(root + path.sep)) return null;
  return alvo;
}

function enviarJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store"
  });
  res.end(body);
}

garantirBase();

const server = http.createServer(function (req, res) {
  const caminho = (req.url || "/").split("?")[0];
  if (caminho === "/api/base" && req.method === "GET") {
    try {
      const obj = JSON.parse(fs.readFileSync(baseFile, "utf8"));
      if (!baseValida(obj)) throw new Error("invalida");
      enviarJson(res, 200, obj);
    } catch (e) {
      enviarJson(res, 500, { erro: "Não consegui ler a base." });
    }
    return;
  }
  if (caminho === "/api/base" && req.method === "PUT") {
    const pedacos = [];
    let tamanho = 0;
    req.on("data", function (c) {
      tamanho += c.length;
      if (tamanho > 12 * 1024 * 1024) { res.writeHead(413); res.end(); req.destroy(); return; }
      pedacos.push(c);
    });
    req.on("end", function () {
      let obj;
      try { obj = JSON.parse(Buffer.concat(pedacos).toString("utf8")); }
      catch (e) { obj = null; }
      if (!baseValida(obj)) { res.writeHead(400); res.end("A base não tem o formato do sistema."); return; }
      try { gravarBase(obj); }
      catch (e) { res.writeHead(500); res.end("Não consegui gravar a base."); return; }
      res.writeHead(204);
      res.end();
    });
    return;
  }
  if (caminho === "/api/base") { res.writeHead(405); res.end(); return; }

  const alvo = arquivoPedido(caminho);
  if (!alvo) { res.writeHead(403); res.end(); return; }
  fs.readFile(alvo, function (erro, corpo) {
    if (erro) { res.writeHead(404); res.end("nao achei"); return; }
    res.writeHead(200, {
      "Content-Type": types[path.extname(alvo)] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    res.end(corpo);
  });
});

server.on("error", function (erro) {
  if (erro.code === "EADDRINUSE") {
    console.error("A porta " + porta + " já está em uso. O Galpão Fiscal pode já estar aberto.");
  } else {
    console.error(erro.message);
  }
  process.exit(1);
});

server.listen(porta, "127.0.0.1", function () {
  console.log("Galpão Fiscal em http://127.0.0.1:" + porta + "/");
  console.log("Base: " + baseFile);
});
