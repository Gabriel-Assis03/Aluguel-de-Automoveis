const express = require("express");
const router = express.Router();

const AgenteController = require("../controllers/AgenteController");
const { autenticar, exigirPerfil } = require("../middlewares/auth");

router.use(autenticar, exigirPerfil("agente"));

router.get("/me", AgenteController.buscarMeu);
router.post("/", AgenteController.criar);
router.put("/me", AgenteController.atualizar);
router.delete("/me", AgenteController.excluir);

module.exports = router;
