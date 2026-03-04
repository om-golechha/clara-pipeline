# Retell AI Import Guide — Ben's Electric Solutions

This guide walks you through importing the generated agent configuration into Retell AI. No technical knowledge required.

---

## Prerequisites

- A Retell AI account (https://app.retellai.com)
- The generated `agent-spec.json` file from `outputs/accounts/bens-electric-001/v2/`

---

## Step 1: Log in to Retell AI

1. Go to **https://app.retellai.com** and sign in.
2. You will see the Retell dashboard.

---

## Step 2: Create a New Agent

1. Click **"Create Agent"** or **"+ New Agent"** in the top-right.
2. Select **"Voice Agent"** as the agent type.
3. Enter the agent name: **`Clara — Ben's Electric Solutions`**
4. Click **Create**.

---

## Step 3: Configure the System Prompt

1. In the agent editor, find the **"System Prompt"** or **"Instructions"** section.
2. Open the file `outputs/accounts/bens-electric-001/v2/agent-spec.json`.
3. Copy the ENTIRE value of the `"system_prompt"` field (everything between the outer quotes).
4. Paste it into the **System Prompt** text box in Retell.
5. **Important:** Make sure no extra quotes or escape characters (`\n`) appear. The prompt should read as natural text with proper line breaks.

---

## Step 4: Configure Voice Settings

1. In the **Voice** section of the agent editor:
   - **Language:** English (US) — `en-US`
   - **Voice:** Choose a professional female voice. Recommended: "Rachel" or "Emily" (or any natural-sounding option Retell offers).
   - **Speed:** Normal (1.0x)
   - **Style:** Professional and friendly

---

## Step 5: Configure Call Transfer

1. In the **Functions** or **Tools** section, add a **Transfer Call** function.
2. Set the transfer number to **Ben Penoyer's cell phone number**.
   - ⚠️ **If the number is listed as "to be configured"** in the spec, you must ask Ben for his second personal phone number before going live.
3. Set **Transfer Timeout:** 30 seconds
4. Set **Retries:** 1
5. Set **Fallback Behavior:** End call gracefully with the message:
   > "I apologize, Ben is not available right now. I have all your details and he will call you back as soon as possible."

---

## Step 6: Configure Notifications (Post-Call Webhook)

1. In the **Webhook** or **Post-Call** section:
   - Set the notification email to: `info@benselectricsolutionsteam.com`
   - Enable SMS notification to Ben's main line.
2. Configure the webhook to send: caller name, phone number, reason for calling, and call summary.

---

## Step 7: Configure Business Hours

1. In the **Availability** or **Schedule** section (if available):
   - **Business Hours:** Monday to Friday, 8:30 AM to 5:00 PM
   - **Timezone:** Mountain Time (MT)
2. If Retell does not have a built-in hours feature, the system prompt already handles this by switching between the business hours and after-hours call flows based on context.

---

## Step 8: Set Up the Phone Number

1. Go to **Phone Numbers** in the Retell dashboard.
2. Either:
   - **Purchase a new number** from Retell, or
   - **Import your existing number** by following Retell's porting guide.
3. Assign the phone number to the **Clara — Ben's Electric Solutions** agent.

---

## Step 9: Test the Agent

1. Use Retell's **"Test Call"** button to make a test call.
2. Test these scenarios:
   - **During hours:** General service inquiry → Should greet, collect info, attempt transfer.
   - **After hours, non-emergency:** → Should say office is closed, collect info, confirm next day follow-up.
   - **After hours, emergency from G&M:** → Should recognize VIP, collect info, attempt transfer to Ben.
   - **Pricing question:** → Should mention $115 callout + $98/hr only when asked.
   - **Service not offered:** → Should politely decline gemstone lights / full hot tub install.
3. Check that email and SMS notifications are received after each test call.

---

## Step 10: Go Live

1. Set up call forwarding from Ben's main business line to the Retell phone number.
   - **Android setup:** Go to Phone app → Settings → Call Forwarding → "Forward when unanswered" → Enter Retell number.
2. Make a real test call to the business line to confirm forwarding works.
3. Monitor the first few live calls via the Retell dashboard and Clara dashboard.

---

## Handling UNKNOWN Fields

If any field in the agent spec shows as empty or "to be configured":

| Field | What to Do |
|---|---|
| Transfer phone number | Ask Ben for his second personal cell number |
| Greg's details | Wait until Greg starts in his operations manager role |
| Office address | Ask Ben for his billing/office address |
| Shelley K's number | Check the onboarding call chat messages for G&M contact details |

---

## Quick Reference

| Setting | Value |
|---|---|
| Agent Name | Clara — Ben's Electric Solutions |
| Language | en-US |
| Business Hours | Mon–Fri, 8:30 AM – 5:00 PM MT |
| Transfer Timeout | 30 seconds |
| Callout Fee | $115 (mention only if asked) |
| Hourly Rate | $98/hr residential |
| VIP Customer | G&M Pressure Washing / Shelley K |
| Notification Email | info@benselectricsolutionsteam.com |
