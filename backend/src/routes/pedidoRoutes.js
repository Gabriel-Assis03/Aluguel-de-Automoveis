const express = require("express");
const router = express.Router();

const PedidoController = require("../controllers/PedidoController");
const { autenticar, exigirPerfil, validarId } = require("../middlewares/auth");

router.use(autenticar);

// Cliente
router.post("/", exigirPerfil("cliente"), PedidoController.criar);
router.get("/meus", exigirPerfil("cliente"), PedidoController.listarMeus);
router.put("/:id/cancelar", exigirPerfil("cliente"), validarId(), PedidoController.cancelar);
router.put("/:id", exigirPerfil("cliente"), validarId(), PedidoController.atualizar);

// Agente
router.get("/pendentes", exigirPerfil("agente"), PedidoController.listarPendentes);
router.get("/aprovados", exigirPerfil("agente"), PedidoController.listarAprovados);
router.put("/:id/avaliar", exigirPerfil("agente"), validarId(), PedidoController.avaliar);
router.put("/:id/executar", exigirPerfil("agente"), validarId(), PedidoController.executar);

module.exports = router;
