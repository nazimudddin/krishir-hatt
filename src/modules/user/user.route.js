import { Router } from "express";
import { verifyAdmin, verifyOperator } from "../../middlewares/auth.middleware.js";
import * as userController from "./user.controller.js";

export const authRouter = Router();
authRouter.get("/token", userController.issueToken);
authRouter.post("/token", userController.issueToken);

export const adminRouter = Router();
adminRouter.get("/users", verifyAdmin, userController.listUsers);
adminRouter.patch(
  "/users/:id/verify",
  verifyAdmin,
  userController.verifyOperatorAccount
);
adminRouter.get("/batches", verifyAdmin, userController.listAdminBatches);
adminRouter.get("/payments", verifyAdmin, userController.listAdminPayments);
adminRouter.get("/stats", verifyAdmin, userController.getAdminStats);

export const operatorRouter = Router();
operatorRouter.get("/stats", verifyOperator, userController.getOperatorStats);

export default authRouter;
