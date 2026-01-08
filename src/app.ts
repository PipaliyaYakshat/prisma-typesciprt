import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import globalErrorHandler from './app/middlewares/globalErrorHandler';
import router from "./app/routes";

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api", router);

// Global Error Handler (must be last)
app.use(globalErrorHandler);

export default app;
