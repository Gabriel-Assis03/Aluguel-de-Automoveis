const express = require("express");
const router = express.Router();

const ClienteController = require("../controllers/ClienteController");
const { autenticar, exigirPerfil } = require("../middlewares/auth");

router.use(autenticar, exigirPerfil("cliente"));

router.get("/me", ClienteController.buscarMeu);
router.post("/", ClienteController.criar);
router.put("/me", ClienteController.atualizar);
router.delete("/me", ClienteController.excluir);

module.exports = router;
