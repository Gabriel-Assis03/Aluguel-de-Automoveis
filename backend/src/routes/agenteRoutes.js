
const express = require("express");
const router = express.Router();

const AgenteController = require("../controllers/AgenteController");

router.get("/", AgenteController.listar);
router.get("/:id", AgenteController.buscar);
router.post("/", AgenteController.criar);
router.put("/:id", AgenteController.atualizar);
router.delete("/:id", AgenteController.excluir);

module.exports = router;
