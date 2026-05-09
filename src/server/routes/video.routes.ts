import { Router, Request } from "express";
import { VideoService } from "../services/video.service";
import multer from "multer";

const router = Router();
const upload = multer({ dest: "uploads/" });

// POST /api/videos/upload
router.post("/upload", upload.single("video"), async (req: Request, res, next) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "Aucun fichier fourni" });

    const project = await VideoService.createProject(file.originalname);
    await VideoService.startProcessing(project.id);

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
});

// GET /api/videos/status/:id
router.get("/status/:id", async (req, res) => {
  // Mock status check
  res.json({ id: req.params.id, status: "processing", progress: 45 });
});

export default router;
