# IntelliChat — Free Deployment Guide & Account Reference

A simple reference of where everything is hosted, which accounts/emails are used, and how to troubleshoot in the future. All services below are on **$0/month free tiers**.

---

## 1. Accounts & Services Used

| Component | Platform | Plan | Account / Email | Link / Host |
| :--- | :--- | :--- | :--- | :--- |
| **Source Code** | GitHub | Free | `Ishwar-iitrpr29` (`ishwar.iitrpr@gmail.com`) | [GitHub Repo](https://github.com/Ishwar-iitrpr29/IntelliChat_Real_Time_Microservice-based_App) |
| **Frontend (Next.js)** | Vercel | Hobby (Free) | `ishwariitrpr-5042` (`ishwar4`) | Check **Vercel → Overview → Domains** |
| **Backend (3 Services)** | Render | Free (`render.yaml`) | `My Workplace` (GitHub-linked) | `https://intellichat-user-service.onrender.com`<br>`https://intellichat-chat-service.onrender.com`<br>`https://intellichat-mail-service.onrender.com` |
| **Redis (OTP & Cache)** | Upstash | Free | `Ishwar Amle` (`@gmail.com`) | `awaited-ray-258015.upstash.io` |
| **OTP Email Sender** | Brevo (HTTPS API) | Free (300/day) | `EMAIL_USER` Gmail | `api.brevo.com` |
| **Database** | MongoDB Atlas | Free (M0) | Configured via `MONGO_URI` | Cloud Atlas cluster |
| **Media Storage** | Cloudinary | Free | Configured via `Cloud_Name` | Cloudinary dashboard |
| **AI Chat Summary** | Google Gemini | Free tier | Configured via `GEMINI_API_KEY` | Google AI Studio |
| **Message Queue (Optional)** | CloudAMQP | Loyal Lemming (Free) | `ishwar.iitrpr@gmail.com` | `warthog.lmq.cloudamqp.com` *(optional; Render uses HTTP fallback)* |
| **Old AWS EC2 (Unused)** | AWS | Suspended | `ishwar.iitrpr@gmail.com` | *No longer used* |

---

## 2. Environment Variables Reference

*(Store actual secret values only in Vercel / Render dashboards — never commit `.env` files to GitHub.)*

### Vercel (`frontend` — Root Directory: `frontend`)
- `NEXT_PUBLIC_USER_SERVICE` = `https://intellichat-user-service.onrender.com`
- `NEXT_PUBLIC_CHAT_SERVICE` = `https://intellichat-chat-service.onrender.com`

### Render (`render.yaml` Blueprint)
- **`intellichat-user-service`** (`backend/user`)
  - `MONGO_URI`, `REDIS_URL` (`rediss://...` from Upstash), `JWT_SECRET`, `MAIL_SERVICE_URL` (`https://intellichat-mail-service.onrender.com`), `RABBITMQ_URL` *(optional)*
- **`intellichat-chat-service`** (`backend/chat`)
  - `MONGO_URI`, `JWT_SECRET`, `USER_SERVICE` (`https://intellichat-user-service.onrender.com`), `Cloud_Name`, `Api_Key`, `Api_Secret`, `GEMINI_API_KEY`
- **`intellichat-mail-service`** (`backend/mail`)
  - `BREVO_API_KEY`, `EMAIL_USER`, `PASSWORD`, `RABBITMQ_URL` *(optional)*

---

## 3. How to Redeploy After Code Changes

1. Push your changes to GitHub (`git push origin main`).
2. **Render** auto-deploys `backend/*` services from `main`.
3. **Vercel** auto-deploys `frontend` from `main`.
   - *Note:* Clicking **Redeploy** on an old Vercel deployment re-runs that old commit; always deploy from the latest commit on `main`.

---

## 4. Quick Troubleshooting

- **First request is slow (~30–50s):** Render free services sleep after 15 minutes of inactivity and wake up automatically on the next request.
- **OTP email fails / times out:** Render free tier blocks SMTP (`465`/`587`). Make sure `BREVO_API_KEY` is set on `intellichat-mail-service` and `MAIL_SERVICE_URL` is set on `intellichat-user-service`.
- **`Encrypted Message (No Key Found)` or `(Decryption Failed)`:**
  - E2EE private keys are stored in browser `localStorage` (`chat_private_key`).
  - Use separate browsers/Incognito windows when testing two accounts.
  - To reset a mismatched key: run `localStorage.removeItem("chat_private_key"); location.reload();` in DevTools Console (`F12`), and have the other user refresh their page to fetch the new `publicKey`.
- **Vercel asks to sign in:** Use the main Production domain (under **Overview → Domains**), or turn off **Vercel Authentication** in **Settings → Deployment Protection**.
