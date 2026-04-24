import { Router } from "express";
import { directorController } from "../controllers/director.controller";
import { validateBody } from "../middlewares/validationmiddleware";
import { createDirectorSchema, updateDirectorSchema } from "../middlewares/director.schema";

const directorRouter = Router();

directorRouter.post("/", validateBody(createDirectorSchema), directorController.create.bind(directorController));
directorRouter.get("/", directorController.findAll.bind(directorController));
directorRouter.get("/:id", directorController.findOne.bind(directorController));
directorRouter.get("/:id/movies", directorController.findMovies.bind(directorController));
directorRouter.put("/:id", validateBody(updateDirectorSchema), directorController.update.bind(directorController));
directorRouter.delete("/:id", directorController.remove.bind(directorController));

export default directorRouter;
