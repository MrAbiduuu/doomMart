# Final Submission Checklist (Template)

> Fill this in during Stage 12 using **actual configured credentials and URLs only**. Store this file securely. Do not paste Admin credentials into public README files, source code, commits, screenshots, or chat logs.

## Submission Details

| Item | Value | Verified |
|---|---|---|
| Admin Email | `[actual configured admin email]` | `[yes/no]` |
| Admin Password | `[enter only on the secure submission form; do not store in docs]` | `[yes/no]` |
| Live Site URL | `[actual deployed frontend URL]` | `[yes/no]` |
| Frontend GitHub Repository | `[actual frontend repository URL]` | `[yes/no]` |
| Backend GitHub Repository | `[actual backend repository URL]` | `[yes/no]` |
| Backend API Base URL | `[actual deployed API URL]` | `[yes/no]` |
| Submission Date | `[fill]` | `[yes/no]` |

## Credential Handling

- [ ] Admin credentials are real, configured, and tested in the deployed environment.
- [ ] Admin password is not present in public README files, source code, `.env` examples with values, Git history, or documentation.
- [ ] No Stripe secret key, webhook secret, Gemini key, database URI credential, or storage credential is committed.
- [ ] If any secret was exposed, it was rotated before submission.
- [ ] Live URLs and repository links were checked manually.

## Final Acceptance Criteria

- [ ] All mandatory assignment requirements are implemented or explicitly documented as limitations.
- [ ] Critical security tests pass and confirmed vulnerabilities are fixed and re-tested.
- [ ] Production builds pass for frontend and backend.
- [ ] Authentication works after browser refresh on private routes.
- [ ] Stripe payments are verified by Express webhooks.
- [ ] Digital downloads are protected by purchase/ownership checks.
- [ ] Buyer, Seller, and Admin dashboards use actual MongoDB data.
- [ ] AI recommendations work with real approved products.
- [ ] Search, filtering, and pagination work together.
- [ ] Both frontend and backend deployments are accessible.
- [ ] Both repository README files and deployment documentation are complete.
- [ ] Remaining limitations and residual risks are explicitly documented.

## Evidence References

| Evidence | Location / Link | Notes |
|---|---|---|
| Requirement tracking report | `[fill]` | Classification with evidence |
| Final audit report | `[fill]` | Consolidated verification evidence |
| Frontend production build | `[fill]` | `[fill]` |
| Backend production build/start | `[fill]` | `[fill]` |
| Deployment smoke tests | `[fill]` | 404/504/CORS/refresh/assets |
| Security test results | `[fill]` | `[fill]` |
| Stripe test-mode results | `[fill]` | `[fill]` |
| Git commit audit | `[fill]` | Frontend ≥20, backend ≥12 |

## Sign-off

- Prepared by: `[fill]`
- Reviewed by: `[fill]`
- Ready to submit: `[yes/no]`
- Notes / remaining limitations: `[fill]`
