const express = require("express");
const router = express.Router();

const AutomovelController = require("../controllers/AutomovelController");
const { autenticar, validarId } = require("../middlewares/auth");

router.use(autenticar);

router.get("/", AutomovelController.listar);
router.get("/meus", AutomovelController.listarMeus);
router.post("/", AutomovelController.criar);
router.put("/:id", validarId(), AutomovelController.atualizar);
router.delete("/:id", validarId(), AutomovelController.excluir);

module.exports = router;
