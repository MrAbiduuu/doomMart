import { ok } from "../../src/utilities/api-response.js";
const session = async (req, res) => {
    res.json(ok({ user: req.auth ?? null }, "Authenticated session."));
};
const signOut = async (_req, res) => {
    // Better Auth owns session lifecycle in the web app. This endpoint exists for API parity.
    res.json(ok({ signedOut: true }, "Sign-out should be performed through the Better Auth web flow."));
};
export default { session, signOut };
