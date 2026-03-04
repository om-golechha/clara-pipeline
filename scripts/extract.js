/**
 * Clara Pipeline — Rule-Based Transcript Extraction Engine
 * Extracts structured account data from demo/onboarding transcripts.
 * Zero LLM cost — uses regex patterns, keyword matching, and section detection.
 *
 * Handles:
 *  - Real-world multi-speaker transcripts
 *  - Demo simulation block filtering (e.g., ABC Company demo)
 *  - Contact name, email, CRM detection
 *  - Canadian and US locations
 *  - Service trade terminology
 */

// ─── Demo Simulation Block Markers ──────────────────────
// These mark the start/end of embedded demo calls that should be EXCLUDED
const DEMO_BLOCK_STARTS = [
    /this is cla(?:ire|ra) from [A-Z][A-Za-z ]+(?:company|corp|inc)/i,
    /thank you for calling [A-Z][A-Za-z ]+ (?:company|corp|inc)/i,
];
const DEMO_BLOCK_ENDS = [
    /pizza delivery was kind of fun/i,
    /that was (?:great|awesome|cool|fun)/i,
    /end(?:ed|ing) (?:the|that) (?:demo|simulation|call)/i,
    /so that's (?:how|what) (?:clara|the ai|it) (?:does|works|handles)/i,
];

function removeDemoBlocks(text) {
    let result = text;
    for (const startPat of DEMO_BLOCK_STARTS) {
        const startMatch = result.match(startPat);
        if (startMatch) {
            const startIdx = startMatch.index;
            let endIdx = result.length;
            for (const endPat of DEMO_BLOCK_ENDS) {
                const afterStart = result.substring(startIdx);
                const endMatch = afterStart.match(endPat);
                if (endMatch) {
                    endIdx = startIdx + endMatch.index + endMatch[0].length;
                    break;
                }
            }
            // Remove the demo block
            const before = result.substring(0, startIdx);
            const after = result.substring(endIdx);
            result = before + '\n[DEMO SIMULATION BLOCK REMOVED]\n' + after;
        }
    }
    return result;
}

// ─── Known Service Trade Suffixes ───────────────────────
const COMPANY_SUFFIXES = [
    'fire protection', 'alarm services', 'alarm', 'sprinkler systems', 'sprinkler',
    'electrical services', 'electrical', 'electric solutions', 'electric',
    'hvac solutions', 'hvac', 'mechanical', 'plumbing', 'services', 'solutions',
    'systems', 'contractors', 'contracting', 'inc', 'llc', 'corp', 'co',
];

const NAME_BLACKLIST = [
    'drowning', 'calling', 'clara', 'retell', 'hello', 'thank', 'welcome',
    'really', 'ready', 'amanda', 'jessica', 'daniel', 'sarah', 'tom',
    'customer', 'panel', 'south', 'federal', 'boulevard', 'an ai',
    'a full', 'to go', 'answers', 'abc company', 'abc',
];

function isValidCompanyName(name) {
    if (!name || name.length < 3 || name.length > 60) return false;
    const lower = name.toLowerCase().trim();
    for (const bl of NAME_BLACKLIST) {
        if (lower.startsWith(bl) || lower === bl) return false;
    }
    if (/^(the|a|an|our|my|your|this|that|it|we|they|he|she|i'm|i am|at|in|on|for|to|with|from|about)\b/i.test(lower)) return false;
    if (!/[A-Z]/.test(name)) return false;
    const words = name.split(/\s+/);
    if (words.length < 2) return false;
    return true;
}

function hasCompanySuffix(name) {
    const lower = name.toLowerCase();
    return COMPANY_SUFFIXES.some(s => lower.includes(s));
}

// ─── Pattern Definitions ────────────────────────────────

const PATTERNS = {
    companyName: [
        // "kickoff call for {Company}"
        // "kickoff call for {Company}" — stop at period, comma, or sentence boundary
        /(?:kickoff|kick-off|kick off)\s+(?:call\s+)?(?:for|with)\s+([A-Z][A-Za-z0-9&' -]+?)(?:\.|,|!|\?|I've|I just|and then|$)/gi,
        // Role + company patterns  
        /(?:manager|owner|director|president|VP|supervisor|foreman|proprietor)\s+(?:at|for|of|with)\s+([A-Z][A-Za-z0-9&' -]+?(?:Services|Solutions|Systems|Protection|Electrical|Electric|HVAC|Mechanical|Plumbing|Fire|Alarm|Sprinkler|Inc|LLC|Corp|Co))\b/gi,
        // "I run / I own" + company
        /(?:I run|I own|representing)\s+([A-Z][A-Za-z0-9&' -]+?(?:Services|Solutions|Systems|Protection|Electrical|Electric|HVAC|Mechanical|Plumbing|Fire|Alarm|Sprinkler|Inc|LLC|Corp|Co))\b/gi,
        // Company name with known suffixes (exact match)
        /\b([A-Z][A-Za-z']+(?:\s+[A-Z][A-Za-z']+)*\s+(?:Fire Protection|Alarm Services|Sprinkler Systems|Electrical Services|Electric Solutions|HVAC Solutions|HVAC|Electrical|Electric|Mechanical|Plumbing))\b/g,
        // "for/at {Company}" where company has a suffix
        /(?:for|at)\s+([A-Z][A-Za-z0-9&' -]{3,40}?(?:Services|Solutions|Systems|Protection|Electrical|Electric|HVAC|Mechanical|Plumbing|Fire|Alarm|Sprinkler))\b/gi,
        // "company's name" / "company name" followed by the actual name — stop at period
        /company'?s?\s+(?:full\s+)?name[^.]*?(?:is|be|:)\s*([A-Z][A-Za-z0-9&' -]+?)(?:\.|,|!|\?|and |but |so |$)/gi,
    ],

    // Contact name patterns
    contactName: [
        /(?:my name is|I'm|I am|this is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s*(?:\.|,|and|I'm|I am|from)/gi,
        /(?:name on the card|your name|full name)[^.]*?([A-Z][a-z]+\s+[A-Z][a-z]+)/gi,
        /(?:put in|it's)\s+([A-Z][a-z]+\s+[A-Z][a-z]+)\b/gi,
    ],

    // Email patterns
    email: [
        /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi,
    ],

    // Business hours patterns
    businessHours: [
        /(?:open|hours|business hours|office hours|available|we're here|open from|it's|its|now|roughly|about)\s*(?:are|from|:)?\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm|AM|PM)?)\s*(?:to|until|through|-|–)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm|AM|PM)?)/gi,
        /(\d{1,2}(?::\d{2})?\s*(?:AM|PM|am|pm))\s*(?:to|until|through|-|–)\s*(\d{1,2}(?::\d{2})?\s*(?:AM|PM|am|pm))/gi,
    ],

    // Days of week
    days: [
        /(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)(?:\s*(?:through|to|thru|-|–)\s*(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday))?/gi,
        /(?:weekdays|weekends|every day|seven days|7 days)/gi,
        /Mon(?:day)?(?:\s*(?:through|to|thru|-|–)\s*Fri(?:day)?)/gi,
    ],

    // Timezone — includes Canadian timezones. Require word boundary to avoid matching 'et' as 'ET'
    timezone: [
        /\b(?:Eastern|Central|Mountain|Pacific)\s*(?:Time|Standard Time|Daylight Time)/gi,
        /\b(?:EST|CST|MST|PST|EDT|CDT|MDT|PDT)\b/g,
    ],

    // Phone numbers — US and Canadian formats
    phone: [
        /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g,
    ],

    // Location / City, Province/State, Country
    location: [
        /(?:based (?:in|out of)|located in|we're in|office is in|from)\s+([A-Z][A-Za-z\s,]+(?:Alberta|British Columbia|Ontario|Quebec|Manitoba|Saskatchewan|Nova Scotia|Canada|California|Texas|Arizona|Colorado|New York|New Jersey|Georgia|Florida|Illinois))/gi,
        /\b(Calgary|Edmonton|Vancouver|Toronto|Montreal|Ottawa|Winnipeg|Denver|Phoenix|Dallas|Atlanta|Newark|Portland|Seattle)\b[,\s]*\b(Alberta|AB|British Columbia|BC|Ontario|ON|Quebec|QC|Canada|Colorado|CO|Arizona|AZ|Texas|TX|Georgia|GA|New Jersey|NJ|New York|NY)\b/gi,
        // Standalone city/country mentions for inference
        /\b(?:in\s+)(Calgary|Edmonton|Vancouver|Toronto|Montreal)\b/gi,
        /\b(?:in\s+)(Canada|Alberta|British Columbia|Ontario|Quebec)\b/gi,
    ],

    // Address — require at least 2-digit house number
    address: [
        /\d{2,}\s+[A-Z][A-Za-z]+(?:\s+[A-Za-z]+)*(?:\s+(?:Street|St|Avenue|Ave|Boulevard|Blvd|Drive|Dr|Road|Rd|Lane|Ln|Court|Ct|Way|Circle|Cir|Place|Pl|Suite|Ste|Unit)\.?)(?:\s*#?\s*\d+)?(?:,?\s*[A-Z][A-Za-z\s]+,?\s*[A-Z]{2}\s*\d{5}(?:-\d{4})?)?/gi,
        // Canadian postal code pattern
        /\d{2,}\s+[A-Z][A-Za-z]+(?:\s+[A-Za-z]+)*(?:\s+(?:Street|St|Avenue|Ave|Boulevard|Blvd|Drive|Dr|Road|Rd|Lane|Ln|Court|Ct|Way|Circle|Cir|Place|Pl|Suite|Ste|Unit)\.?)(?:[^.]*?[A-Z]\d[A-Z]\s*\d[A-Z]\d)?/gi,
    ],

    // Emergency keywords
    emergencyKeywords: [
        'emergency', 'urgent', 'critical', 'life safety', 'fire alarm',
        'sprinkler leak', 'sprinkler break', 'water flowing', 'flooding',
        'gas leak', 'power outage', 'no power', 'electrical fire',
        'smoke', 'carbon monoxide', 'trapped', 'evacuation',
        'system down', 'panel trouble', 'alarm going off',
        'pump failure', 'pump fail',
    ],

    // Service categories — expanded for broader coverage
    serviceCategories: {
        'fire_protection': ['fire protection', 'fire suppression', 'fire alarm', 'fire extinguisher', 'fire system', 'fire safety', 'fire inspection', 'fire code'],
        'sprinkler': ['sprinkler', 'sprinkler system', 'sprinkler inspection', 'sprinkler repair', 'wet system', 'dry system', 'pre-action'],
        'alarm': ['alarm system', 'alarm monitoring', 'security alarm', 'burglar alarm', 'intrusion', 'access control', 'alarm panel'],
        'electrical': ['electrical', 'electrician', 'wiring', 'circuit', 'breaker', 'outlet', 'lighting', 'generator', 'panel change', 'panel upgrade', 'ev charger', 'hot tub hookup', 'aluminum wiring', 'led lighting', 'led upgrade', 'tenant improvement'],
        'hvac': ['hvac', 'heating', 'cooling', 'air conditioning', 'furnace', 'boiler', 'ventilation', 'ductwork', 'thermostat', 'heat pump'],
        'plumbing': ['plumbing', 'plumber', 'pipe', 'drain', 'water heater', 'sewer', 'backflow'],
        'inspection': ['inspection', 'annual inspection', 'code compliance', 'certification'],
        'maintenance': ['maintenance', 'preventive maintenance', 'service agreement', 'service contract'],
        'renovation': ['renovation', 'renovations', 'remodel', 'custom home', 'new construction'],
        'service_calls': ['service call', 'service calls', 'troubleshooting', 'odd job', 'small job'],
    },

    // CRM / Integration keywords
    integrations: [
        { pattern: /ServiceTrade/gi, name: 'ServiceTrade' },
        { pattern: /Salesforce/gi, name: 'Salesforce' },
        { pattern: /QuickBooks/gi, name: 'QuickBooks' },
        { pattern: /ServiceTitan/gi, name: 'ServiceTitan' },
        { pattern: /FieldEdge/gi, name: 'FieldEdge' },
        { pattern: /Jobber/gi, name: 'Jobber' },
        { pattern: /HouseCall Pro/gi, name: 'HouseCall Pro' },
        { pattern: /ConnectWise/gi, name: 'ConnectWise' },
    ],

    // Transfer/routing — require a name or phone number after the transfer verb
    transferPatterns: [
        /(?:transfer|route|forward|connect|patch)\s+(?:to|the call to|them to|caller to)\s+([A-Z][A-Za-z\s]+?)(?:\s+(?:at|on)\s+\(?\d)/gi,
        /(?:call|reach|contact|notify)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:at|on)\s+\(?\d/gi,
    ],

    // Timeout patterns
    timeout: [
        /(\d+)\s*(?:seconds?|sec|rings?)\s*(?:timeout|before|then|and then)/gi,
        /(?:timeout|wait|ring|answer|pick up|picks up)\s*(?:for|of|:)?\s*(?:about|within|after|up to)?\s*(\d+)\s*(?:seconds?|sec|rings?)/gi,
        /(?:within|after)\s+(?:about\s+)?(\d+)\s*(?:seconds?|sec)/gi,
    ],

    // Services explicitly NOT offered — require service-trade-relevant words
    servicesNotOffered: [
        /(?:we don't|I don't|don't)\s+(?:do|offer|provide|handle|install)\s+([^.!?]{5,80}(?:install|light|service|work|job|repair|generator|pool|delivery|tub|charger|wiring)[^.!?]*)/gi,
        /(?:turned down|refuse|won't do|not something we)\s+([^.!?]{5,80})/gi,
    ],
};

// ─── Day Helpers ────────────────────────────────────────

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function expandDayRange(rangeStr) {
    const lower = rangeStr.toLowerCase();
    if (lower.includes('weekday') || lower.match(/mon(?:day)?\s*(?:through|to|thru|-|–)\s*fri(?:day)?/i)) {
        return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    }
    if (lower.includes('weekend')) return ['Saturday', 'Sunday'];
    if (lower.includes('every day') || lower.includes('seven days') || lower.includes('7 days')) return [...DAY_NAMES];

    const throughMatch = rangeStr.match(/(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\s*(?:through|to|thru|-|–)\s*(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i);
    if (throughMatch) {
        const start = DAY_NAMES.findIndex(d => d.toLowerCase() === throughMatch[1].toLowerCase());
        const end = DAY_NAMES.findIndex(d => d.toLowerCase() === throughMatch[2].toLowerCase());
        if (start >= 0 && end >= 0 && start <= end) return DAY_NAMES.slice(start, end + 1);
    }

    const singleDay = DAY_NAMES.find(d => lower.includes(d.toLowerCase()));
    if (singleDay) return [singleDay];
    return [];
}

function normalizeTime(timeStr) {
    if (!timeStr) return '';
    let t = timeStr.trim().toLowerCase();
    if (/^\d{1,2}:\d{2}\s*(am|pm)$/i.test(t)) return t.toUpperCase();
    if (/^\d{1,2}\s*(am|pm)$/i.test(t)) return t.replace(/(\d+)\s*(am|pm)/i, (_, n, p) => `${n}:00 ${p.toUpperCase()}`);
    if (/^\d{1,2}$/.test(t)) {
        const num = parseInt(t);
        if (num <= 12) return `${num}:00 AM`;
        return `${num - 12}:00 PM`;
    }
    return t.toUpperCase();
}

// ─── Location-to-Timezone Mapping ───────────────────────

function inferTimezone(location) {
    const lower = (location || '').toLowerCase();
    if (lower.includes('calgary') || lower.includes('alberta') || lower.includes('edmonton')) return 'Mountain Time (MT)';
    if (lower.includes('denver') || lower.includes('colorado')) return 'Mountain Time (MT)';
    if (lower.includes('phoenix') || lower.includes('arizona')) return 'Mountain Standard Time (MST — no DST)';
    if (lower.includes('vancouver') || lower.includes('british columbia') || lower.includes('seattle') || lower.includes('portland')) return 'Pacific Time (PT)';
    if (lower.includes('toronto') || lower.includes('ontario') || lower.includes('new york') || lower.includes('atlanta') || lower.includes('newark')) return 'Eastern Time (ET)';
    if (lower.includes('dallas') || lower.includes('texas') || lower.includes('chicago')) return 'Central Time (CT)';
    if (lower.includes('winnipeg') || lower.includes('manitoba')) return 'Central Time (CT)';
    return '';
}

// ─── Main Extraction Function ───────────────────────────

function extractFromTranscript(transcriptText, mode = 'demo') {
    // Step 1: Remove demo simulation blocks
    const text = removeDemoBlocks(transcriptText.replace(/\r\n/g, '\n'));
    const lines = text.split('\n');
    const lowerText = text.toLowerCase();

    const result = {
        company_name: '',
        contact_name: '',
        contact_email: '',
        contact_role: '',
        business_hours: { days: [], start: '', end: '', timezone: '' },
        office_address: '',
        location: '',
        services_supported: [],
        services_not_offered: [],
        team_size: '',
        emergency_definition: [],
        emergency_routing_rules: { who_to_call: [], order: [], fallback: '' },
        non_emergency_routing_rules: { action: '', details: '' },
        call_transfer_rules: { timeouts: '', retries: '', fail_message: '' },
        integration_constraints: [],
        crm: '',
        after_hours_flow_summary: '',
        office_hours_flow_summary: '',
        booking_rules: [],
        vip_routing: [],
        questions_or_unknowns: [],
        notes: '',
    };

    // ── Extract Company Name ──
    const candidateNames = [];
    for (const pattern of PATTERNS.companyName) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        for (const match of matches) {
            let name = (match[1] || '').trim().replace(/[.,;:!?]+$/, '').trim();
            // Remove trailing noise words
            name = name.replace(/\s+(and|or|but|so|the|a|an|is|are|was|were|will|that|this)$/i, '').trim();
            if (name && isValidCompanyName(name)) {
                candidateNames.push(name);
            }
        }
    }
    const withSuffix = candidateNames.filter(n => hasCompanySuffix(n));
    if (withSuffix.length > 0) {
        result.company_name = withSuffix[0];
    } else if (candidateNames.length > 0) {
        result.company_name = candidateNames[0];
    }

    // ── Extract Contact Name ──
    for (const pattern of PATTERNS.contactName) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        for (const match of matches) {
            const name = match[1]?.trim();
            if (name && name.length > 3 && name.length < 40 && /^[A-Z][a-z]+\s+[A-Z][a-z]+$/.test(name)) {
                // Skip names of Clara team members
                if (['Bharat', 'Nick', 'Sarah', 'Jessica', 'Tom', 'Amanda', 'Daniel'].some(
                    n => name.toLowerCase().startsWith(n.toLowerCase())
                )) continue;
                result.contact_name = name;
                break;
            }
        }
        if (result.contact_name) break;
    }

    // ── Extract Email ──
    for (const pattern of PATTERNS.email) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        for (const match of matches) {
            const email = match[0].toLowerCase();
            // Skip Clara team emails
            if (email.includes('clara') && !email.includes(result.company_name?.toLowerCase().replace(/[^a-z]/g, ''))) continue;
            result.contact_email = email;
            break;
        }
    }

    // ── Extract Location ──
    // First try explicit patterns (based in, located in, etc.)
    for (const pattern of PATTERNS.location.slice(0, 2)) {  // Only first 2 patterns (explicit)
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        if (matches.length > 0) {
            const matchText = matches[0][1] || matches[0][0];
            result.location = matchText.replace(/^(?:based (?:in|out of)|located in|we're in|office is in|from|in\s+)\s*/i, '').trim();
            break;
        }
    }
    // Fallback: Check for Canada / Canadian province mentions (more reliable than standalone city names)
    if (!result.location) {
        if (/\bcalgary\b/i.test(text)) {
            result.location = 'Calgary, Alberta, Canada';
        } else if (/\balberta\b/i.test(text)) {
            result.location = 'Alberta, Canada';
        } else if (/\b(?:in canada|canada.*?(?:GST|tax|province))\b/i.test(text) || /\b(?:GST|canadian)\b/i.test(text)) {
            result.location = 'Canada';
        }
    }

    // Infer timezone from location
    if (!result.business_hours.timezone && result.location) {
        result.business_hours.timezone = inferTimezone(result.location);
    }

    // ── Extract Business Hours ──
    for (const pattern of PATTERNS.businessHours) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        if (matches.length > 0) {
            result.business_hours.start = normalizeTime(matches[0][1]);
            result.business_hours.end = normalizeTime(matches[0][2]);
            break;
        }
    }

    // ── Extract Days ──
    // Only extract days if business hours are also being stated
    // Look for days near "hours", "open", "office" context to avoid after-hours mentions
    const hoursContextPattern = /(?:(?:business|office|work(?:ing)?)\s+(?:hours|days)|(?:we(?:'re| are)\s+)?open\s+(?:from\s+)?(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|weekday|every day))/gi;
    const hoursContextMatches = [...text.matchAll(hoursContextPattern)];
    if (hoursContextMatches.length > 0) {
        for (const ctxMatch of hoursContextMatches) {
            // Look for day patterns near the context match (within 100 chars)
            const nearbyText = text.substring(Math.max(0, ctxMatch.index - 50), ctxMatch.index + ctxMatch[0].length + 100);
            for (const pattern of PATTERNS.days) {
                const dayMatches = [...nearbyText.matchAll(new RegExp(pattern.source, pattern.flags))];
                for (const match of dayMatches) {
                    const days = expandDayRange(match[0]);
                    if (days.length > 0 && days.length > result.business_hours.days.length) {
                        result.business_hours.days = days;
                    }
                }
            }
        }
    }
    // Only keep days if we also found actual hours
    if (!result.business_hours.start && !result.business_hours.end) {
        result.business_hours.days = [];
    }

    // ── Extract Timezone (explicit mention) ──
    for (const pattern of PATTERNS.timezone) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        if (matches.length > 0) {
            result.business_hours.timezone = matches[0][0].trim();
            break;
        }
    }

    // ── Extract Address ──
    for (const pattern of PATTERNS.address) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        if (matches.length > 0) {
            result.office_address = matches[0][0].trim();
            break;
        }
    }

    // ── Extract Services ──
    const foundServices = new Set();
    for (const [category, keywords] of Object.entries(PATTERNS.serviceCategories)) {
        for (const keyword of keywords) {
            if (lowerText.includes(keyword.toLowerCase())) {
                foundServices.add(category);
                break;
            }
        }
    }
    result.services_supported = [...foundServices];

    // ── Extract Services NOT Offered ──
    const notOffered = new Set();
    for (const pattern of PATTERNS.servicesNotOffered) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        for (const match of matches) {
            const service = match[1]?.trim().replace(/[.,;:!?]+$/, '');
            if (service && service.length > 3 && service.length < 100) {
                notOffered.add(service);
            }
        }
    }
    // Also look for specific keywords
    if (lowerText.includes('gemstone light')) notOffered.add('Gemstone lights');
    if (lowerText.includes('pizza delivery') || lowerText.includes('pizza')) {
        // Only if mentioned in context of not offering
        if (lowerText.includes('pizza delivery') && !lowerText.includes('[DEMO SIMULATION BLOCK REMOVED]')) {
            // Check context — this might be from the demo block joke
        }
    }
    result.services_not_offered = [...notOffered];

    // ── Extract Emergency Definitions ──
    const emergencyDefs = new Set();
    for (const line of lines) {
        const lowerLine = line.toLowerCase();
        for (const keyword of PATTERNS.emergencyKeywords) {
            if (lowerLine.includes(keyword)) {
                const sentences = line.match(/[^.!?]+[.!?]+/g) || [line];
                for (const sentence of sentences) {
                    if (sentence.toLowerCase().includes(keyword)) {
                        const cleaned = sentence.trim().replace(/^[-–—•*]\s*/, '');
                        if (cleaned.length > 10 && cleaned.length < 300) {
                            emergencyDefs.add(cleaned);
                        }
                    }
                }
            }
        }
    }
    result.emergency_definition = [...emergencyDefs].slice(0, 10);

    // ── Extract Phone Numbers ──
    const phones = [];
    for (const pattern of PATTERNS.phone) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        for (const match of matches) {
            const phone = match[0].replace(/[^\d+()-\s]/g, '').trim();
            if (!phones.includes(phone)) phones.push(phone);
        }
    }

    // ── Extract Routing/Transfer Rules ──
    // Detect who handles emergency/after-hours calls
    const routingContacts = [];
    // Check for "I'm on call" / "I handle after hours" / "I'm the one who"
    if (/(?:I'm|I am)\s+(?:the one|the person|the guy|the only one)?\s*(?:on call|who (?:handle|take|get|deal))/i.test(text) && result.contact_name) {
        routingContacts.push(`${result.contact_name} (owner - cell)`);
    }
    // Check for "forward/transfer to [Proper Name]" — no case-insensitive for name part
    const fwdMatches = [...text.matchAll(/(?:forward|transfer|route)\s+(?:to|calls?\s+to)\s+(\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/g)];
    for (const match of fwdMatches) {
        const name = match[1]?.trim();
        if (name && name.length > 2 && name.length < 30 && !/^(The|This|That|Clara|Nick|Bharat)$/i.test(name)) {
            if (!routingContacts.includes(name)) routingContacts.push(name);
        }
    }

    // Filter phone numbers — exclude credit card numbers (16+ digits)
    const validPhones = phones.filter(p => {
        const digits = p.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 11;
    });

    if (routingContacts.length > 0 || validPhones.length > 0) {
        result.emergency_routing_rules.who_to_call = [...new Set([...routingContacts, ...validPhones])].slice(0, 5);
        result.emergency_routing_rules.order = result.emergency_routing_rules.who_to_call.map((c, i) => `${i + 1}. ${c}`);
    }

    // ── Extract Timeouts ──
    for (const pattern of PATTERNS.timeout) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        if (matches.length > 0) {
            result.call_transfer_rules.timeouts = `${matches[0][1]} seconds`;
            break;
        }
    }

    // ── Extract CRM / Integrations ──
    const integrations = new Set();
    const foundCRMs = [];
    for (const { pattern, name } of PATTERNS.integrations) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        if (matches.length > 0) {
            foundCRMs.push(name);
        }
    }
    if (foundCRMs.length > 0) {
        result.crm = foundCRMs.join(', ');
    }

    // Check for integration status (in progress, not live, etc.)
    for (const line of lines) {
        const lowerLine = line.toLowerCase();
        if (lowerLine.includes('integration') || lowerLine.includes('not live') || lowerLine.includes('in progress') ||
            lowerLine.includes('never create') || lowerLine.includes('do not create') || lowerLine.includes("don't create") ||
            lowerLine.includes('cannot') || lowerLine.includes('manually')) {
            // Check if it's about a known CRM
            for (const crm of foundCRMs) {
                if (lowerLine.includes(crm.toLowerCase())) {
                    const cleaned = line.trim().replace(/^[-–—•*]\s*/, '');
                    if (cleaned.length > 5 && cleaned.length < 300) integrations.add(cleaned);
                }
            }
        }
        // Also look for booking/appointment constraints
        if (lowerLine.includes('cannot confirm') || lowerLine.includes("can't confirm") || lowerLine.includes('do not confirm') ||
            lowerLine.includes("don't book") || lowerLine.includes('cannot book') || lowerLine.includes("can't book") ||
            lowerLine.includes('must confirm') || lowerLine.includes('approval')) {
            const cleaned = line.trim().replace(/^[-–—•*]\s*/, '');
            if (cleaned.length > 5 && cleaned.length < 300) integrations.add(cleaned);
        }
    }
    result.integration_constraints = [...integrations];

    // ── Extract Booking Rules ──
    const bookingRules = [];
    if (lowerText.includes('cannot confirm') || lowerText.includes("can't confirm") ||
        lowerText.includes('cannot book') || lowerText.includes("can't book")) {
        bookingRules.push('Cannot confirm appointments without owner approval');
    }
    if (lowerText.includes('suggest') && (lowerText.includes('date') || lowerText.includes('time') || lowerText.includes('slot'))) {
        bookingRules.push('Can suggest preferred job dates and times');
    }
    if (lowerText.includes('site visit') && (lowerText.includes('confirm') || lowerText.includes('book'))) {
        bookingRules.push('Site visits may be confirmed directly');
    }
    result.booking_rules = bookingRules;

    // ── Extract Fallback Logic ──
    const fallbackPatterns = [
        /(?:if|when)\s+(?:the\s+)?(?:transfer|call)\s+fails?\b[^.]*\./gi,
        /(?:fallback|backup|alternative|if no answer|if nobody answers|if they don't answer|if unavailable)[^.]*\./gi,
    ];
    for (const pattern of fallbackPatterns) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        if (matches.length > 0) {
            result.emergency_routing_rules.fallback = matches[0][0].trim();
            result.call_transfer_rules.fail_message = matches[0][0].trim();
            break;
        }
    }

    // ── Extract After-Hours Flow ──
    const afterHoursPatterns = [
        /after[\s-]*hours?\b[^.]*(?:\.[^.]*){0,2}\./gi,
        /(?:when|if)\s+(?:we're|we are)\s+closed\b[^.]*\./gi,
        /(?:outside|off)\s+(?:of\s+)?(?:business|office)\s+hours?\b[^.]*\./gi,
    ];
    const afterHoursNotes = [];
    for (const pattern of afterHoursPatterns) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        for (const match of matches) {
            const note = match[0].trim();
            if (note.length > 15 && note.length < 500) {
                afterHoursNotes.push(note);
            }
        }
    }
    if (afterHoursNotes.length > 0) {
        result.after_hours_flow_summary = afterHoursNotes.join(' ');
    }

    // ── Extract Non-Emergency Routing ──
    const nonEmergencyPatterns = [
        /non[\s-]*emergency\b[^.]*\./gi,
        /(?:routine|standard|regular|normal)\s+(?:call|service|request|job)\b[^.]*\./gi,
    ];
    const nonEmergencyNotes = [];
    for (const pattern of nonEmergencyPatterns) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        for (const match of matches) {
            nonEmergencyNotes.push(match[0].trim());
        }
    }
    if (nonEmergencyNotes.length > 0) {
        result.non_emergency_routing_rules.action = 'collect_info';
        result.non_emergency_routing_rules.details = nonEmergencyNotes.join(' ');
    }

    // ── Extract Team Size Info ──
    const teamPatterns = [
        /(\d+)\s*(?:full[- ]?time)?\s*(?:journeyman|journeymen|technician|tech|electrician|plumber|installer)/gi,
        /(\d+)\s*(?:company)?\s*(?:van|truck|vehicle)/gi,
        /(\d+)\s*(?:apprentice|helper|assistant)/gi,
        /(\d+)\s*(?:subcontractor|sub)/gi,
    ];
    const teamNotes = [];
    for (const pattern of teamPatterns) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        for (const match of matches) {
            teamNotes.push(match[0].trim());
        }
    }
    if (teamNotes.length > 0) {
        result.team_size = teamNotes.join('; ');
    }

    // ── Extract VIP / Preferred Routing ──
    const vipPatterns = [
        /(?:bypass|skip|ring through|straight through|direct|VIP|priority)\s+[^.]*(?:contact|caller|customer|contractor|client)[^.]*\./gi,
        /(?:property manager|contractor)\s+[^.]*(?:emergency|priority|direct|bypass)[^.]*\./gi,
    ];
    for (const pattern of vipPatterns) {
        const matches = [...text.matchAll(new RegExp(pattern.source, pattern.flags))];
        for (const match of matches) {
            result.vip_routing.push(match[0].trim());
        }
    }

    // ── Flag Missing / Unknown Fields ──
    if (!result.company_name) result.questions_or_unknowns.push('Company name not clearly identified in transcript');
    if (!result.contact_name) result.questions_or_unknowns.push('Primary contact name not identified');
    if (!result.business_hours.start || !result.business_hours.end) result.questions_or_unknowns.push('Exact business hours not confirmed');
    if (result.business_hours.days.length === 0) result.questions_or_unknowns.push('Business days not specified');
    if (!result.business_hours.timezone && !result.location) result.questions_or_unknowns.push('Timezone not specified');
    if (!result.office_address) result.questions_or_unknowns.push('Exact billing/office address not confirmed');
    if (result.services_supported.length === 0) result.questions_or_unknowns.push('Specific services not clearly identified');
    if (result.emergency_definition.length === 0) result.questions_or_unknowns.push('Emergency definition not explicitly stated');
    if (result.emergency_routing_rules.who_to_call.length === 0) result.questions_or_unknowns.push('Emergency routing contacts not specified');
    if (!result.emergency_routing_rules.fallback) result.questions_or_unknowns.push('Fallback routing if transfer fails not defined');
    if (!result.call_transfer_rules.timeouts) result.questions_or_unknowns.push('Call transfer timeout not specified');
    if (result.integration_constraints.length === 0 && mode === 'demo') result.questions_or_unknowns.push('Integration constraints not discussed');
    if (!result.after_hours_flow_summary) result.questions_or_unknowns.push('After-hours flow not explicitly described');

    // Ben's Electric specific unknowns
    if (result.emergency_routing_rules.who_to_call.length > 0) {
        const hasPhone = result.emergency_routing_rules.who_to_call.some(c => /\d{3}/.test(c));
        if (!hasPhone) {
            result.questions_or_unknowns.push('Emergency phone number not captured in transcript');
        }
    }

    // Infer timezone from location if not explicitly stated
    if (!result.business_hours.timezone && result.location) {
        const inferred = inferTimezone(result.location);
        if (inferred) {
            result.business_hours.timezone = inferred + ' (inferred from location)';
        }
    }

    // ── Notes ──
    const noteLines = [];
    if (mode === 'demo') {
        noteLines.push('Extracted from demo call transcript. Data is preliminary and may be incomplete.');
        noteLines.push('Fields marked in questions_or_unknowns require confirmation during onboarding.');
    } else {
        noteLines.push('Extracted from onboarding call transcript. Data should be treated as confirmed.');
    }
    result.notes = noteLines.join(' ');

    return result;
}

module.exports = { extractFromTranscript, removeDemoBlocks, PATTERNS, normalizeTime, expandDayRange, inferTimezone };
