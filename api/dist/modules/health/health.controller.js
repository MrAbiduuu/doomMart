import { ok } from "../../src/utilities/api-response.js";
import healthService from "./health.service.js";
const getHealth = async (_req, res) => {
    const data = await healthService.getHealth();
    res.json(ok(data, "API is healthy."));
};
export default { getHealth };
