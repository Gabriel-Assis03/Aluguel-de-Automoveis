
const express = require("express");
const router = express.Router();

const PedidoController = require("../controllers/PedidoController");

router.post("/", PedidoController.criar);
router.get("/pendentes", PedidoController.listarPendentes);
router.get("/cliente/:clienteId", PedidoController.listarPorCliente);
router.put("/:id/cancelar", PedidoController.cancelar);
router.put("/:id/avaliar", PedidoController.avaliar);
router.put("/:id", PedidoController.atualizar);
router.get("/aprovados", PedidoController.listarAprovados);

module.exports = router;
