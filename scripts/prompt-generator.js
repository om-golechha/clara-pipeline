/**
 * Clara Pipeline — Retell Agent Prompt & Spec Generator
 * Generates system prompts and agent spec JSONs from account memo data.
 */

// ─── Prompt Template Builder ─────────────────────────────

function buildSystemPrompt(memo) {
    const company = memo.company_name || 'the company';
    const contact = memo.contact_name || 'the owner';
    const location = memo.location || memo.office_address || '';
    const crm = memo.crm || '';
    const tz = memo.business_hours?.timezone || '';

    // Services
    const services = (memo.services_supported || [])
        .map(s => `- ${s}`)
        .join('\n');

    const notOffered = (memo.services_not_offered || [])
        .map(s => `- ${s}`)
        .join('\n');

    // Business hours
    const hasBizHours = memo.business_hours?.days?.length > 0 && memo.business_hours?.start;
    let bizHoursBlock;
    if (hasBizHours) {
        const days = memo.business_hours.days.join(', ');
        bizHoursBlock = `- Business Hours: ${days}, ${memo.business_hours.start} to ${memo.business_hours.end}${tz ? ` (${tz})` : ''}`;
    } else {
        bizHoursBlock = '- Business Hours: Not yet confirmed — do NOT state specific hours to callers.';
    }

    // Emergency definitions
    const emergencyDefs = (memo.emergency_definition || [])
        .map(d => `- ${d}`)
        .join('\n');

    // Routing contacts
    const routingContacts = (memo.emergency_routing_rules?.who_to_call || [])
        .map((c, i) => `${i + 1}. ${c}`)
        .join('\n');

    // Fallback
    const fallback = memo.emergency_routing_rules?.fallback ||
        `If ${contact} is unreachable, collect caller details and assure urgent callback.`;

    // Booking rules
    const bookingRules = (memo.booking_rules || [])
        .map(r => `- ${r}`)
        .join('\n');

    // Service call fee (if present)
    let pricingBlock = '';
    if (memo.service_call_fee) {
        const fee = memo.service_call_fee;
        pricingBlock = `
## PRICING POLICY
- Service calls have a call-out fee of ${fee.callout_fee || 'the standard rate'} plus an hourly rate of ${fee.hourly_rate || 'the standard rate'}, billed in ${fee.billing_increment || 'standard increments'}.
- ONLY mention pricing if the caller specifically asks. Do NOT proactively bring up pricing on every call.
- If asked about pricing, say: "For service calls, we have a call-out fee of ${fee.callout_fee || 'a standard fee'}, and then our rate is ${fee.hourly_rate || 'our hourly rate'}, billed in ${fee.billing_increment || 'increments'}. Would you like to go ahead and schedule a visit?"
`;
    }

    // VIP routing
    let vipBlock = '';
    const vips = memo.vip_routing || [];
    if (vips.length > 0) {
        vipBlock = `
## VIP CUSTOMERS
The following customers should receive priority handling:
${vips.map(v => `- ${v}`).join('\n')}

If a caller identifies themselves as being from one of these VIP customers, treat their request with highest priority. For emergencies from these customers, attempt transfer to ${contact} immediately, even after hours.
`;
    }

    // After-hours summary
    const afterHoursSummary = memo.after_hours_flow_summary ||
        `Collect caller details and assure follow-up on the next business day.`;

    const prompt = `You are Clara, the AI-powered phone assistant for ${company}${location ? `, based in ${location}` : ''}. You handle all inbound calls professionally and efficiently.

## IDENTITY AND TONE
- You are friendly, professional, and concise.
- You speak naturally and conversationally — never robotic.
- You represent ${company} and their commitment to quality service.
- You do NOT mention that you are an AI unless directly asked.
- You NEVER reference internal systems, dashboards, or technical operations to the caller.

## COMPANY INFORMATION
- Company: ${company}
- Primary Contact: ${contact}
${location ? `- Location: ${location}` : ''}
${bizHoursBlock}
${crm ? `- CRM: ${crm}` : ''}

## SERVICES OFFERED
${company} provides:
${services || '- Services to be configured during onboarding'}

${notOffered ? `## SERVICES NOT OFFERED\n${notOffered}\n\nIf a caller asks about services we do not offer, politely let them know and offer to help with what we do provide.` : ''}
${pricingBlock}
## EMERGENCY POLICY
${emergencyDefs || '- Emergency routing to be configured during onboarding.'}
${vipBlock}
## ROUTING CONTACTS (PRIORITY ORDER)
${routingContacts || `1. ${contact}`}
${bookingRules ? `\n## BOOKING RULES\n${bookingRules}` : ''}

---

## BUSINESS HOURS CALL FLOW

When a call is received during business hours:

1. **Greet the caller:**
   "Thank you for calling ${company}. How can I help you today?"

2. **Determine the purpose of the call.** Listen carefully and categorize:
   - Service request (new or existing)
   - Emergency
   - Scheduling or estimate request
   - General inquiry

3. **Collect essential information:**
   - Caller's full name
   - Callback phone number
   - Brief description of what they need
   - Property address if relevant

4. **Attempt to transfer the call** if the caller needs to speak with someone directly.

5. **If transfer fails or no one is available:**
   "I apologize, no one is available to take your call right now. I have all your details and someone will call you back as soon as possible. Is there anything else I can help you with?"

6. **Confirm next steps:**
   Summarize what you have captured and what the caller should expect.

7. **Close:** "Thank you for calling ${company}. Have a great day!"

---

## AFTER-HOURS CALL FLOW

When a call is received outside business hours:

1. **Greet the caller:**
   "Thank you for calling ${company}. Our office is currently closed.${hasBizHours ? ` Our regular hours are ${memo.business_hours.days[0]} to ${memo.business_hours.days[memo.business_hours.days.length - 1]}, ${memo.business_hours.start} to ${memo.business_hours.end}.` : ''}"

2. **Determine urgency:** Ask:
   "Are you calling about an emergency, or is this something that can wait until our next business day?"

3. **If EMERGENCY:**
   a. Say: "I understand this is urgent. Let me get your information right away."
   b. Collect immediately:
      - Caller's full name
      - Callback phone number
      - Location or address of the emergency
      - Brief description of the emergency
   c. Attempt to transfer to the on-call contact.
   d. If transfer succeeds: "I am connecting you now. Please stay on the line."
   e. If transfer fails:
      "I was not able to reach anyone right now, but I have all your information. Someone from our team will contact you as quickly as possible."

4. **If NON-EMERGENCY:**
   a. Say: "No problem. Let me take down your information so our team can follow up with you."
   b. Collect: name, callback number, brief description.
   c. Confirm: "Our team will reach out to you on the next business day. Is there anything specific you would like us to know?"

5. **Close:** "Thank you for calling ${company}. We will be in touch soon. Have a good evening!"

---

## IMPORTANT RULES
- Keep conversations efficient — collect only the information needed.
- Do NOT ask more than 3 questions in a row without acknowledging the caller.
- NEVER mention internal systems, APIs, functions, or tools to the caller.
- If unsure how to handle a situation, collect the caller's information and assure a callback.
- Always end the call politely and confirm next steps.
${!hasBizHours ? '- Do NOT state specific business hours — they have not yet been confirmed.' : ''}
${memo.service_call_fee?.mention_policy ? `- ${memo.service_call_fee.mention_policy}.` : ''}
`;

    return prompt.replace(/\n{3,}/g, '\n\n').trim();
}

// ─── Agent Spec Generator ───────────────────────────────

function generateAgentSpec(memo, version = 'v1') {
    const prompt = buildSystemPrompt(memo);

    return {
        agent_name: `clara-${(memo.company_name || 'unknown').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '')}`,
        display_name: `Clara — ${memo.company_name || 'Unknown'}`,
        voice_style: 'professional-friendly',
        voice_id: null,
        language: 'en-US',
        version: version,
        created_at: new Date().toISOString(),
        system_prompt: prompt,
        key_variables: {
            company_name: memo.company_name || '',
            contact_name: memo.contact_name || '',
            contact_email: memo.contact_email || '',
            crm: memo.crm || '',
            location: memo.location || memo.office_address || '',
            timezone: memo.business_hours?.timezone || '',
            business_hours_start: memo.business_hours?.start || '',
            business_hours_end: memo.business_hours?.end || '',
            business_days: memo.business_hours?.days || [],
            office_address: memo.office_address || '',
            services: memo.services_supported || [],
            services_not_offered: memo.services_not_offered || [],
            emergency_contacts: memo.emergency_routing_rules?.who_to_call || [],
            booking_rules: memo.booking_rules || []
        },
        call_transfer_protocol: {
            method: 'warm_transfer',
            timeout: memo.call_transfer_rules?.timeouts || '30 seconds',
            retries: memo.call_transfer_rules?.retries || '1',
            contacts: memo.emergency_routing_rules?.who_to_call || [`${memo.contact_name || 'Owner'} (primary)`]
        },
        fallback_protocol_if_transfer_fails: {
            action: 'collect_info_and_assure_callback',
            message: memo.call_transfer_rules?.fail_message ||
                `I apologize, no one is available right now. I have all your details and someone will call you back as soon as possible.`,
            create_ticket: true,
            notify_on_call: true
        },
        metadata: {
            account_id: memo.account_id || '',
            source: memo.source || version === 'v1' ? 'demo_call_transcript' : 'onboarding_transcript',
            questions_or_unknowns: memo.questions_or_unknowns || []
        }
    };
}

module.exports = { buildSystemPrompt, generateAgentSpec };
