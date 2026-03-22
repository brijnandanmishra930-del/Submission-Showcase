import { Router, type IRouter } from "express";
import healthRouter from "./health";
import contentRouter from "./content";
import metricsRouter from "./metrics";
import complianceRouter from "./compliance";

const router: IRouter = Router();

router.use(healthRouter);
router.use(contentRouter);
router.use(metricsRouter);
router.use(complianceRouter);

export default router;
