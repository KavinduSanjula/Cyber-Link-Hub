import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import roadmapRouter from "./roadmap";
import tasksRouter from "./tasks";
import notesRouter from "./notes";
import portfolioRouter from "./portfolio";
import achievementsRouter from "./achievements";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(roadmapRouter);
router.use(tasksRouter);
router.use(notesRouter);
router.use(portfolioRouter);
router.use(achievementsRouter);
router.use(analyticsRouter);

export default router;
