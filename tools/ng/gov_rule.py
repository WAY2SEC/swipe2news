import re
# Government = the EMPLOYER is a public body (owner 17 Dec 2026: "GOVT" tags were wrong, e.g. "NYSC in a Real Estate Company").
# NYSC, "shortlist" and "recruitment portal" alone are NOT enough: private firms hire NYSC corps members, and scam posts use "portal".
GOV_ORG = re.compile(r"\b(nigerian army|nigerian navy|nigerian air force|army|navy|air force|police service commission|nigeria police|police force|"
    r"nscdc|civil defence|immigration service|customs service|federal fire service|correctional service|cdcfib|inec|"
    r"central bank of nigeria|cbn|nnpc|firs|federal inland revenue|nimc|ndlea|frsc|road safety corps|naqs|agricultural quarantine|"
    r"n-power|npower|federal government|fg\b|state government|local government|lga\b|ministry of|federal ministry|"
    r"\w*subeb|police recruitment|civil service commission|fcsc|federal character commission|teaching service commission|subeb|universal basic education|"
    r"federal university|state university|federal polytechnic|college of education|federal medical centre|teaching hospital|nafdac|son\b|ncc\b|nca\b|nitda|nysc directorate)\b", re.I)
PRIVATE = re.compile(r"\b(ltd|limited|plc|company|enterprises?|ventures|consulting|consult|group|bank plc|real estate|hotel|school\b(?! of)|academy|foundation|ngo)\b", re.I)
SCAM = re.compile(r"\b(pay(ment)? (for|to) (form|apply)|buy (the )?form|recruitment (form|fee))\b", re.I)
STATES = r"(abia|adamawa|akwa ibom|anambra|bauchi|bayelsa|benue|borno|cross river|delta|ebonyi|edo|ekiti|enugu|gombe|imo|jigawa|kaduna|kano|katsina|kebbi|kogi|kwara|lagos|nasarawa|niger|ogun|ondo|osun|oyo|plateau|rivers|sokoto|taraba|yobe|zamfara|fct)"
STATE_RECRUIT = re.compile(r"\b" + STATES + r"\b(\s+state)?(\s+government)?\s+(opens|announces|begins|starts|commences)\b.*\brecruitment\b|\b\d[\d,]*\s+teaching jobs\b.*\b" + STATES + r"\b", re.I)
def is_gov(title, co=''):
    t = f"{title} {co}"
    if STATE_RECRUIT.search(title) and not SCAM.search(title): return True
    if not GOV_ORG.search(t) or SCAM.search(t): return False
    m = re.search(r"\b(?:at|in)\s+(?:a|an|the)?\s*(.+)$", title, re.I)   # "... at <employer>"
    emp = m.group(1) if m else ''
    if emp and PRIVATE.search(emp) and not GOV_ORG.search(emp): return False
    return True
