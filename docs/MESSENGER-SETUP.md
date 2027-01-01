# HAP Installments Messenger quote delivery

Automation starts off. The calculator always offers the copy button. While the signed link is pending, unavailable or disabled, the Messenger link uses the original `calc_…` reference.

## Prepare Meta and Vercel

- [ ] At [Meta for Developers](https://developers.facebook.com/), create a **Business** app and add the **Messenger** product.
- [ ] In Messenger settings, connect the HAP Installments Facebook Page and generate a **Page access token** for that Page.
- [ ] Create a free **Upstash Redis** database (Upstash console, or the Upstash integration in the Vercel Marketplace) and copy its **REST URL** and **REST token**. The webhook uses it to skip duplicate deliveries across serverless instances.
- [ ] Copy the **App secret** from the app’s basic settings. Generate two independent random secrets with a password manager, one for webhook verification and one for signing quote references.
- [ ] In the HAP Installments Vercel project, open **Settings → Environment Variables**. Select **Production** for each variable below. Keep the secrets in server-only variables and store the values privately.

| Variable | Value |
| --- | --- |
| `META_APP_SECRET` | Meta app secret |
| `META_PAGE_ACCESS_TOKEN` | HAP Facebook Page access token |
| `META_VERIFY_TOKEN` | Random webhook verification token to enter in Meta |
| `MESSENGER_REF_SECRET` | Separate random secret for signing quote references |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL (`https://…`) |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token |
| `META_GRAPH_API_VERSION` | Optional supported Graph API version in `v<number>.<number>` format. The default is `v21.0`. |

- [ ] Confirm the selected Graph API version is supported by the app. Check the app’s Page permissions and access for the accounts that will test it. Public use may require Meta App Review and Live mode.
- [ ] Set `MESSENGER_AUTOMATION_ENABLED` to `true` **last** in Production. Redeploy the production site. All four secrets and both Upstash variables must be present for the webhook to answer Meta’s verification request. Without the shared store, automation stays off.

## Connect the webhook

- [ ] In the Messenger webhook settings, enter `https://hap-installments.vercel.app/api/messenger/webhook` as the callback URL. Use the exact `META_VERIFY_TOKEN` value as the verify token and select **Verify and save**.
- [ ] Subscribe the HAP Facebook Page to `messages`, `messaging_postbacks` and `messaging_referrals`. Confirm the Page subscription is active.
- [ ] Enable the Page’s **Get Started** button for new conversations.

## Test delivery

- [ ] Open the calculator, select a sample and open the inquiry dialog. Wait for the Messenger link to show a `ref` beginning with `q1-`. Copy the summary for comparison and open Messenger without pasting it.
- [ ] With an existing conversation, check that the `m.me` link produces a `messaging_referrals` event and the Page replies with the same summary.
- [ ] With a test account starting a new conversation, tap **Get Started**. The referral arrives in the postback. Compare the reply with the copied summary, including any rounded final month and Option B fee.
- [ ] If delivery fails, check the Page subscription, token validity, app access and messaging window. The webhook acknowledges signed Page events even when the Send API fails. The server logs only a generic delivery error.

Meta limits `RESPONSE` messaging to the 24-hour window following an eligible user interaction. Opening a link alone may leave that window closed. If no automated quote arrives, the customer can paste the copied summary into the conversation.

## Turn off automation

- [ ] Set `MESSENGER_AUTOMATION_ENABLED` to `false` in Vercel Production and redeploy.
- [ ] Reopen the calculator and confirm the link uses `calc_…` again. The ref endpoint returns `{"enabled":false}` and both webhook methods return HTTP 404.

## Reply content and duplicate deliveries

- The automated reply is the same quote summary the calculator copies, followed by the existing site wording "All figures are sample estimates subject to document review and approval." The clipboard summary on the website is unchanged.
- Repeated deliveries of the same referral event (same sender, ref and timestamp, or message id when no timestamp is present) are skipped for 10 minutes. The check is an atomic `SET … NX EX 600` in the shared Upstash Redis store, so it holds across serverless instances. Only a SHA-256 hash of those values is stored, never the raw sender id.
- If the shared store is unreachable or returns an error, the webhook does not send the quote, logs only a generic error and answers HTTP 503 so Meta retries the delivery later.
