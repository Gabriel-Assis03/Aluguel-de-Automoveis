
const express = require("express");
const router = express.Router();

const AutomovelController = require("../controllers/AutomovelController");

router.get("/", AutomovelController.listar);
router.get("/:id", AutomovelController.buscar);
router.post("/", AutomovelController.criar);
router.put("/:id", AutomovelController.atualizar);
router.delete("/:id", AutomovelController.excluir);

module.exports = router;
