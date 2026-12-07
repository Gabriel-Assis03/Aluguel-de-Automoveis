
const express = require("express");
const router = express.Router();

const ContratoController = require("../controllers/ContratoController");

router.post("/", ContratoController.criar);
router.get("/", ContratoController.listarTodos);
router.get("/pedido/:pedidoId", ContratoController.listarPorPedido);
router.put("/:id/situacao", ContratoController.atualizarSituacao);

module.exports = router;
