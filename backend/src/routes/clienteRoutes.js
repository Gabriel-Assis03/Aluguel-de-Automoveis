
const express = require("express");
const router = express.Router();

const ClienteController = require("../controllers/ClienteController");

router.get("/usuario/:usuarioId", ClienteController.buscarPorUsuario);
router.post("/", ClienteController.criar);
router.put("/usuario/:usuarioId", ClienteController.atualizar);
router.delete("/usuario/:usuarioId", ClienteController.excluir);

module.exports = router;
