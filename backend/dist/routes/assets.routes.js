"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middleware/auth.middleware");
const upload_middleware_1 = require("../middleware/upload.middleware");
const assets_controller_1 = require("../controllers/assets.controller");
const router = (0, express_1.Router)();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.use(auth_middleware_1.authMiddleware);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.post('/upload', upload_middleware_1.upload.single('file'), assets_controller_1.uploadAsset);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.get('/', assets_controller_1.getAssets);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.get('/:id', assets_controller_1.getAsset);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.get('/:id/preview', assets_controller_1.previewAsset);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.get('/:id/download', assets_controller_1.downloadAsset);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.delete('/:id', assets_controller_1.removeAsset);
exports.default = router;
//# sourceMappingURL=assets.routes.js.map