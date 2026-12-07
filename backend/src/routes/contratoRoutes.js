const express = require("express");
const router = express.Router();

const ContratoController = require("../controllers/ContratoController");
const { autenticar, exigirPerfil, validarId } = require("../middlewares/auth");

router.use(autenticar, exigirPerfil("agente"));

router.post("/", ContratoController.criar);
router.get("/", ContratoController.listarMeus);
router.put("/:id/situacao", validarId(), ContratoController.atualizarSituacao);

module.exports = router;
