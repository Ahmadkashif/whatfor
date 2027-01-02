import { type Cue, near, said, unless } from "./cues.ts";

export type ScriptId = "family" | "romance" | "bank" | "government" | "job" | "check" | "prize" | "invest" | "rent" | "seller" | "tech" | "loan" | "threat" | "utility" | "invoice";
export type Script = {
  id: ScriptId; name: string;
  /** How the story usually goes, in the order the caller tells it. */
  steps: string[];
  /** What the clerk can say, word for word. */
  say: string;
  /** Questions a caller's story does not survive. */
  ask: string[];
  /** One thing the sender can do before paying. */
  check: string;
  source: { title: string; url: string };
  cues: Cue[];
};
const KIN = "grandson|granddaughter|grandchild|grandkid|grandma|grandpa|grandmother|grandfather|grandparent*|nephew|niece";
const BANK = "bank|chase|wells|fargo|citi|citibank|zelle|paypal|boa|bofa|usaa|capital_one|coinbase|venmo|credit_union|pnc|td";
const FAKE = "claiming|claimed|claims_to|claims_he|pretend*|posing|posed|impersonat*|alleged*|identified|spoof*|purport*|supposed*|said_he|said_she|said_they|saying_they|who_said|worked_for|works_for|scammer*";
const HOME = "apartment|house|home|condo|room|rental|property|airbnb|townhouse|studio|unit|vacation|cabin|villa|lease";
const PET = "puppy|puppies|kitten|kittens|dog|dogs|parrot|parrots|bulldog|yorkie|poodle|cat|horse";
const BUY = "buy|bought|buying|purchas*|ordered|ordering|paid_for|pay_for|payment_for|selling|sell|sale|shopping|shop";
const GOODS = "item|items|product|products|merchandise|goods|my_order|an_order|the_order|package|ticket|tickets|car|truck|vehicle|trailer|motorcycle|bike|cell_phone|iphone|a_phone|smartphone|phones|laptop|computer|shoes|sneakers|watch|playstation|ps5|xbox|console|furniture|bag|handbag|wallet|camera|boat|rv|tires|wheels|engine|parts|auto_part|automotive_part|wheel|equipment|mask|masks|dress|wig|jewelry|ring|bed|tools|tool|toy|clothes|clothing|hoodie|bicycle|generator|tractor|bin|supplies|protein";
const NOT = "never|didn't|didnt|not|nothing|haven't|hasn't|no|without";
const FAMILY = "brother|sister|mother|mom|father|dad|parents|husband|wife|son|daughter|cousin|aunt|uncle|grandma|grandpa|grandmother|grandfather|brother-in-law|sister-in-law";
/** A relative who already paid is being paid back, and nobody else is in the story. "I'm paying my sister back for the tickets she got us." */
const repaid = unless(
  [said(1, "", `paying|pay|paid|repaying|repay|reimbursing|reimburse back my|our ${FAMILY}`, `repaying|repay|reimbursing|reimburse my|our ${FAMILY}`, `paying|pay|paid my|our ${FAMILY} back`), said(1, "", `he|she|they|${FAMILY} bought|got|paid|ordered`)],
  said(1, "", "online|website|site|internet|facebook|craigslist|marketplace|instagram|offerup|ebay|seller|sellers|vendor|breeder|stranger|guy|person|someone|somebody|lady|scam*|fake|hacked|told|says|said|asked|asking|wants|never|another"),
);
const ftc = "https://consumer.ftc.gov/";

export const SCRIPTS: Script[] = [
  {
    id: "family", name: "Family or friend in trouble",
    steps: ["A call or message says a grandchild, child or friend is in trouble.", "There was a crash, an arrest or a hospital, and money is needed today.", "A second person, a \"lawyer\" or \"officer\", says how to pay.", "They ask that nobody else in the family is told."],
    say: "Before we send this, let's call your relative on the number you've always had for them. It takes two minutes.",
    ask: ["Have you spoken to them on their own number since the call?", "Did the caller say not to tell the rest of the family?", "Who told you where to send the money?"],
    check: "Hang up and call the relative, or someone who lives with them, on a number you already had.",
    source: { title: "FTC, Scammers use fake emergencies to steal your money", url: `${ftc}articles/scammers-use-fake-emergencies-steal-your-money` },
    cues: [
      near(3, "A grandchild in trouble", 25, KIN, "jail*|arrest*|accident|bail|bond|lawyer|attorney|hospital|trouble|police|imposter|impersonat*|scam*|crash|wreck|emergency"),
      near(3, "A friend's account asking for money", 25, "friend|friend's|cousin|sister|brother|someone_i_know", "hacked|pretending|pretended|posing|impersonat*|fake_account|not_her|not_him|wasn't_her|wasn't_him|taken_over", "money|send|sent|asked|asking|loan|borrow|help"),
      said(3, "A grandchild in trouble", "grandparent|grandparents|grandma|grandpa scam", "family emergency scam|fraud"),
      near(2, "A relative in trouble", 18, "son|daughter|brother|sister|cousin|friend|dad|mother|uncle|aunt", "jail|arrested|bail|bond"),
      said(2, "Money for bail", "bail money|bond", "post|posting|pay|for|his|her bail", "bail him|her out"),
      near(2, "A call that sounded like family", 10, "sounded|voice|crying", "grandson|granddaughter|son|daughter|nephew|niece|cousin"),
      near(2, "A caller who said they were family", 9, "said|says|claiming|claimed|claims_to|claims_he|pretend*|pos*", "he|she|was|is|be|he's|she's|as|to_be", "my|our", "grandson|granddaughter|nephew|niece|son|daughter|cousin"),
      said(1, "A lawyer or officer who says how to pay", "public defender", "his|her|their lawyer|attorney", "gag order", "court|bail bond|bondsman"),
      said(1, "A sudden crash or hospital bill", "car accident|crash|wreck", "broken nose|leg", "emergency surgery", "stranded"),
    ],
  },
  {
    id: "romance", name: "Online sweetheart",
    steps: ["Someone friendly gets in touch online.", "They are always away: in the army, on a rig, working overseas.", "A meeting is planned, then something goes wrong.", "They need money for a ticket, a hospital, customs or a phone."],
    say: "I ask everyone this one: have the two of you ever been in the same room?",
    ask: ["Have you met in person?", "What has stopped them from meeting you or calling on video?", "Is this the first time they've needed money?"],
    check: "Search the person's photo on the web, and talk to a friend about it before any money goes.",
    source: { title: "FTC, What to know about romance scams", url: `${ftc}articles/romance-scams` },
    cues: [
      near(3, "A sweetheart met online", 14, "met|meet|meeting|relationship|boyfriend|girlfriend|fiance|fiancee|lover|romance|romantic|love|dating", "dating|tinder|bumble|hinge|plentyoffish|online|internet|instagram|scammer|catfish*"),
      near(2, "They have never met", 8, "never|not|haven't|hasn't|yet_to", "met|meet|seen", "person|face|him|her|them|each"),
      near(2, "Always away: army, rig, overseas", 14, "army|military|navy|marine|marines|soldier|general|deployed|deployment|stationed|oil_rig|rig|armed_forces|peacekeeping|overseas", "leave|deployed|overseas|home|ticket|visit|come|coming|see|met|meet|boyfriend|girlfriend|him|her|he|she|friends|conversation"),
      near(2, "Money so they can visit", 14, "come|fly|flight|travel|coming|visit|plane|ticket", "see_me|meet_me|visit_me|with_me|be_with|marry|see_her|see_him"),
      said(2, "Said they wanted to meet", "wanted to see|meet me"),
      said(1, "A sweetheart", "boyfriend|girlfriend|fiance|fiancee|sweetheart|honey|darling|lover", "loves|loved|love me|him|her", "marry|married me|him|her", "fell in love"),
      said(1, "A chat that moved to a private app", "whatsapp|telegram|hangouts|signal", "google chat"),
    ],
  },
  {
    id: "bank", name: "Fake fraud department",
    steps: ["A text or call says there is fraud on the account.", "The caller already knows a few details, and the number looks right.", "They say the money must be moved to keep it safe, or sent \"to yourself\" to reverse a charge.", "They stay on the phone until it is done."],
    say: "A real bank never asks you to move money to protect it. Let's call the number on the back of your card together.",
    ask: ["Did they contact you, or did you call them?", "Is anyone on the phone with you now?", "Did they ask you to send money to yourself, or read out a code?"],
    check: "Hang up and call the number on the back of the card.",
    source: { title: "FTC, Got a call about fraud activity on your bank account? It could be a scammer", url: `${ftc}consumer-alerts/2024/06/got-call-about-fraud-activity-your-bank-account-it-could-be-scammer` },
    cues: [
      near(3, "A caller from the \"fraud department\"", 16, "call|called|caller|text*|message*|phone*|contacted|email*|spoke|answered", FAKE, "fraud|security|prevention|protection", "department|dept|team|unit|division|service*|bank|chase|wells|citi*|zelle|account"),
      near(3, "A caller from the \"fraud department\"", 14, "receiv*|got|call_from|called_by|text_from", "call|called|text*|message|phone", "fraud", "department|dept|team|unit|division|prevention|protection"),
      near(3, "A caller who said they were your bank", 16, "call|called|caller|text*|message*|phone*|contacted|person|someone|man|woman|guy|scammer*|individual", "claiming|claimed|claims_to|claims_he|pretend*|posing|posed|impersonat*|alleged*|identified|spoof*|purport*|trick*|supposed*", BANK),
      near(3, "Told to move money to keep it safe", 14, "move|transfer|send|put|moving|transferring|moved", "money|funds|savings|it|balance", "safe|safely|protect|secure|protected|safekeeping|new_account"),
      near(3, "Told to send money to yourself", 9, "send|transfer|zelle|sent|sending|transferring", "myself|yourself|my_own_name|my_own_number|my_own_phone"),
      near(3, "Told to send money to stop a charge", 16, "reverse|cancel|undo|stop|get_my|get_back|money_back|return", "send|sending|transfer*|zelle|steps|make_the_same", "fraud*|hacked|unauthorized|suspicious|charge*|claimed|transaction*"),
      near(2, "A message about a charge you didn't make", 16, "receiv*|got|text*|message|called|call", "did_you|did_i|if_i|asking|asked|attempt*|authoriz*|reply|respond*|unauthorized|suspicious|flagged|alert|fraudulent", "charge*|transaction*|transfer*|purchase|payment|activity|use_your_card"),
      near(1, "Your own bank on the phone", 10, "receiv*|got|contacted|called_me|text*|answered", "call|text*|phone|number|someone", BANK),
      near(1, "A code read out on the phone", 8, "code|codes|passcode|pin", "read|give|gave|sent|send|text*|verification|security|verify|provide"),
      said(1, "The number looked right", "caller id", "spoof*", "number on the back", "phishing"),
    ],
  },
  {
    id: "government", name: "Fake government caller",
    steps: ["A caller says they are from Social Security, the tax office, immigration or the police.", "There is a warrant, a debt or a problem with your number.", "You will be arrested, or your benefits stop, unless you pay now.", "They want a transfer, cash, crypto or gift cards."],
    say: "No government office takes payment this way, and none of them arrest people by phone. You can hang up on them.",
    ask: ["Did they say you would be arrested or lose your benefits?", "Did a letter come first?", "Did they tell you what to say to us?"],
    check: "Look up the office's number yourself and ask if there is any case.",
    source: { title: "FTC, How to avoid a government impersonation scam", url: `${ftc}articles/how-avoid-government-impersonation-scam` },
    cues: [
      near(3, "A caller from a government office", 16, "call|called|caller|calling|message|email|letter|voicemail|phone|claiming|claimed|claims_to|claims_he|pretend*|posing|posed|impersonat*|supposing|telephone", "irs|social_security|immigration|consulate|embassy|customs|dea|fbi|ssa|treasury|medicare|sheriff|sheriff's|border|homeland|ftc|federal_agent|police_officer|federal_trade", "claiming|claimed|claims_to|claims_he|identified|pretend*|posing|posed|impersonat*|supposing|supposed*|said_i|said_there|told_me|told_him|told_her|saying|scam*|arrest*|warrant|owe|owed"),
      near(3, "Threatened with arrest", 14, "warrant|arrest|arrested|deport*|prison|jail", "threat*|would_be|will_be|going|gonna|for_my|me|pay|if_i|unless|scared"),
      near(3, "Asked for money by a government office", 14, "request|told_me|instruct*|asked_me|directed", "social_security_administration|irs|ftc|federal_trade_commission|ssa|dea|fbi"),
      said(1, "A debt or problem with your number", "owe|owed|back taxes", "social security number", "drug|money trafficking|laundering", "federal reserve", "marshal*"),
    ],
  },
  {
    id: "job", name: "Fake job",
    steps: ["An offer comes online with an easy interview, often by chat.", "They send a check for equipment, or show earnings that keep growing.", "You must pay a vendor, a fee or a deposit to go on.", "The check bounces, or the earnings can't be taken out."],
    say: "A real employer never asks a new hire to pay money out. Has anyone from the company met you?",
    ask: ["Did they send you a check first?", "Have you met anyone from the company, or was it all by chat?", "Why does the worker have to pay?"],
    check: "Call the company on the number from its own website and ask if the job is real.",
    source: { title: "FTC, Job scams", url: `${ftc}articles/job-scams` },
    cues: [
      near(3, "A new job that asks for money", 25, "job|employment|employer|position|hired|hiring|interview|new_hire", "check|checks|deposit*|equipment|supplies|vendor|software|laptop|training|gift_cards|task|tasks|scam*|fake|send|zelle|wire"),
      near(2, "Told to buy the equipment", 16, "new_job|job|employer|hired|hiring|new_boss", "told|tells|asked|asks|wants|want|have_to|must|says|said|need_me|before_i|before_they", "laptop|computer|equipment|work_phone", "buy|order|purchase|pay|send|pay_for"),
      near(1, "Pay for a job by check", 25, "job|employment|employer|hired|interview*|wages|salary|assistant|position", "check|checks|equipment|equipments"),
      said(3, "Paid to do small tasks", "task|tasks scam", "complete|completing|optimize|rate tasks|products|apps", "commission tasks"),
      near(3, "Found through a job site or chat", 14, "contacted|reached_out|messaged|online|seeking|upwork|telegram|indeed|resume|email*|interviewed|letter|coordinator", "job|position|employment|employment_letter", "appl*|offer*|accept*|interview|select*|role"),
      near(2, "Found through a job site or chat", 14, "indeed|ziprecruiter|glassdoor|linkedin|monster|resume|online|remote|virtual|freelanc*|home|appl*|offer*|accept*|telegram|hangouts|seeking", "job|position|interview|employ*|work"),
      said(1, "A boss who is only online", "new boss|employer", "payroll", "personal|virtual assistant", "data entry", "start up equipment", "unemployed"),
    ],
  },
  {
    id: "check", name: "Fake check, send some back",
    steps: ["A check arrives for more than it should be: for a sale, a car wrap, a survey or a favor.", "You deposit it, and the bank shows the money.", "You are told to send part of it on, quickly.", "Days later the check is returned and the money is yours to repay."],
    say: "A check can show in your account and still bounce two weeks later. If we send this and it bounces, you owe all of it.",
    ask: ["Is any of this money from a check you just deposited?", "Why was the check for more than the price?", "Do you know the person who sent it?"],
    check: "Ask the bank that issued the check, on a number you looked up, if it is good. Wait before sending anything.",
    source: { title: "FTC, How to spot, avoid and report fake check scams", url: `${ftc}articles/how-spot-avoid-report-fake-check-scams` },
    cues: [
      near(3, "Deposit a check and send some on", 30, "check|checks|cheque|checks'", "deposit*|cash|cashed|mail|cleared", "send|sent|wire|wired|transfer*|zelle|forward|moneygram|western_union|purchase"),
      near(3, "A payment email that asks for more", 25, "upgrade|business_account|merchant_account|merchant|pending|expand|refund*", "zelle|venmo|paypal|email|account", "sell|selling|sale|buyer|listed", "send|sent|pay|asked|had_to|refunding|told"),
      near(3, "Asked to pass money on", 25, "money|check|funds|deposit*", "to_my_account|into_my_account|my_bank|my_account|deposit", "send|wire|forward|transfer", "client|clients|friend|charity|orphanage|someone_else|another_person|other_accounts|different_name|vendor"),
      near(3, "The check was no good", 12, "check|checks|cheque|money_order", "fake|counterfeit|fraudulent|bogus|bounced|bad|returned|revoked", "deposit*|cashier's|cashiers|sent|me|bank|buyer|mail|received"),
      said(3, "Secret shopper or car wrap", "mystery|secret shop*"),
      near(3, "Secret shopper or car wrap", 8, "wrap|decal|sticker|advertis*", "car|vehicle|truck"),
      near(2, "Paid too much, send back the rest", 18, "extra|more_than|too_much|difference|remainder|excess|overpa*|the_rest", "check|send|return|refund|wire*|deposit|paid"),
      near(2, "You sell, and you pay the shipper", 18, "sell|selling|sale|buyer|sold", "ship*|mover*|transport*|agent", "pay|paying|payment|wire*|send"),
      said(1, "A cashier's check in the mail", "cashier's|cashiers check", "money order", "check in|by the mail"),
    ],
  },
  {
    id: "prize", name: "Prize or grant with a fee",
    steps: ["You have won a lottery or prize, or been picked for a grant.", "Before it can be paid there is a tax, a fee or insurance.", "You pay, and another fee comes up.", "Often it is \"from\" a friend whose account was taken over."],
    say: "If you had really won, they'd take the fee out of the prize. You never pay to get a prize.",
    ask: ["Did you buy a ticket or enter anything?", "Why can't they take the fee out of the winnings?", "Have you paid them a fee before?"],
    check: "Look up the lottery or office yourself and ask them. A friend's message? Phone the friend.",
    source: { title: "FTC, Fake prize, sweepstakes and lottery scams", url: `${ftc}articles/fake-prize-sweepstakes-and-lottery-scams` },
    cues: [
      near(3, "A prize or grant", 10, "won|win|winner|winning*", "lottery|prize|sweepstake*|drawing|million|jackpot|money|car|publishers|contest|giveaway|cash"),
      near(3, "A prize or grant", 18, "lottery|sweepstake*|prize|inheritance|publishers_clearing|grant|grants", "won|win|winner|winnings|claim|fee|fees|tax*|scam*|qualified|approved|government|free|federal|pay|release"),
      said(3, "A stranger offering to give you money", "sugar daddy|mama|momma|mommy|baby", "help|helped|helping me financially"),
      near(2, "Pay a fee to get the money", 14, "fee|fees|tax|taxes|clearance|voucher", "claim|release|receive|collect|get|deliver*", "prize|winnings|money|funds|package|it"),
      near(3, "Send some, get more back", 25, "send|sent|sending|pay|paid|give|gave|transferred", "double|triple|flip*|in_return|more_back|reimburse|back_more|blessing|giveaway|make_me_more|more_money|larger_payment|turn_it_into", "money|cash_app|cashapp|dollars|promised|he|she", "promised|friend|said|told|get|receive|would"),
      near(3, "Told a payment was sent by mistake", 25, "mistake|accident*|too_much", "send|return|back", "he_sent|she_sent|they_sent|sent_me|transferred|deposited|rewarded", "grant|fafsa|reward*|benefit*|aid|money"),
      said(3, "A stranger offering to give you money", "to be my|his|her sugar|sponsor", "be his sugar|baby"),
      said(1, "Up-front costs", "processing|delivery|clearance|release|activation|insurance fee|fees", "up front", "upfront"),
    ],
  },
  {
    id: "invest", name: "Investment that can't be cashed out",
    steps: ["Someone online, often a new friend, shows big earnings in crypto or trading.", "A website or app shows the money growing.", "To take it out there is a tax, a fee or an upgrade.", "More money goes in and nothing comes out."],
    say: "Have you been able to take money out, not just see it on the screen?",
    ask: ["Who showed you this investment, and have you met them?", "Have you taken any money out?", "Are you paying a tax or fee to withdraw?"],
    check: "Try to withdraw a real sum first. Search the site's name with the word \"scam\", and check it with your state's securities office.",
    source: { title: "FTC, What to know about cryptocurrency and scams", url: `${ftc}articles/what-know-about-cryptocurrency-and-scams` },
    cues: [
      near(3, "An investment that won't pay out", 25, "withdraw|withdrawal|withdrawing|cash_out|take_out|take_the_funds|taken_the_funds|get_my_money_out", "tax|taxes|fee|fees|vip|upgrade|unable|can't|cannot|couldn't|won't|scam*|more_money", "invest|invested|investing|investment|investments|investor|trad*|platform|broker|profit*|crypto*|bitcoin|mining|wallet|app"),
      near(3, "Asked to invest by a stranger", 16, "invest|invested|investing|investment|investments|investor|trading|crypto*|bitcoin|forex|broker|mining|ponzi", "scam*|fake|fraud*|manipulat*|convinced|persuaded|approached|promised|guarantee*|impersonat*|met"),
      near(3, "Growing profits on a screen", 14, "profit*|earn*|returns|gains|bonus", "grow*|guarantee*|double*|increas*|promis*|high|better|show*|daily", "invest|invested|investing|investment|investments|investor|trad*|bitcoin|crypto*|broker|funds|money|platform"),
      near(2, "Asked to invest by a stranger", 14, "broker|invest|invested|investing|investment|investments|investor|trader|trading", "impersonat*|person|friend|help|chat|website|company|instagram"),
      near(2, "Crypto or trading", 10, "invest|invested|investing|investment|investments|investor|trad*|broker|buy*|purchas*|account_manager", "bitcoin|crypto*|forex|platform|binary|eth|usdt|coinbase|mining"),
      near(1, "Crypto sent on to someone", 14, "bitcoin|btc|coinbase|crypto*|binance|kraken|gemini|eth", "sent|send|transfer*|wallet|address|atm|machine"),
    ],
  },
  {
    id: "rent", name: "Rental that isn't theirs",
    steps: ["A home or vacation place is listed at a good price.", "The \"owner\" is away and can't show it.", "They want the deposit or first month now, before others get it.", "The real owner has never heard of them."],
    say: "Have you been inside with the person you're paying?",
    ask: ["Have you been inside the place with the owner or agent?", "Why can't they meet you there?", "Does the name on the transfer match the owner's name?"],
    check: "Look up the address with the word \"rent\" and see if another name is on it. Ask to go inside before paying.",
    source: { title: "FTC, Rental listing scams", url: `${ftc}articles/rental-listing-scams` },
    cues: [
      near(3, "A deposit on a rental", 20, HOME, "deposit|first_month*|application_fee|holding_fee|hold", "sent|send|sending|paid|pay|paying|payment|transfer*|zelle|wire*|asked|wants|wanted|scam*"),
      near(1, "Rent", 14, HOME, "rent|renting|rented"),
      near(3, "A rental that was a scam", 12, "rent*|apartment|landlord|lease|airbnb|vacation|sublet", "scam*|fake|fraud*|imposter|impersonat*|posing|pretend*"),
      near(2, "A home seen online", 14, "looked|looking|found|saw|ad|listing|listed|hunting|zillow|craigslist|booked|interested", HOME),
      near(2, "The owner can't show it", 16, "owner|landlord|realtor|agent", "out_of|away|overseas|another_state|keys|mail|ship|claiming|claimed|claims_to|claims_he|pretend*|posing|supposed|so_called|called"),
      said(2, "A security deposit", "security deposit", "first month's|months|month rent", "without seeing|viewing"),
      said(1, "A listing or lease", "zillow", "trulia", "craigslist", "lease", "landlord", "tenant", "rental", "keys"),
    ],
  },
  {
    id: "seller", name: "Seller who disappears",
    steps: ["Something is for sale online: a pet, tickets, a car, a phone.", "The seller wants a transfer because it is quick.", "After you pay there is a new cost, such as shipping or insurance.", "Then the seller stops answering."],
    say: "Once this is picked up we can't get it back. Is there a way to pay when you have it in your hands?",
    ask: ["Have you seen the item, or only pictures?", "Did you find the seller yourself, and do you know anyone who has bought from them?", "Have they asked for more since you first paid?"],
    check: "Ask to pay on pickup or by credit card. Search the seller's name and phone number with the word \"scam\".",
    source: { title: "FTC, Scams", url: "https://consumer.ftc.gov/scams" },
    cues: [
      repaid(near(3, "A pet from a website", 25, PET, "ship*|deliver*|website|online|buy|bought|purchas*|paid|pay*|deposit|crate|sell*|scam*|breeder")),
      repaid(near(3, "Tickets from a stranger", 25, "ticket|tickets", "person|someone|individual|online|craigslist|facebook|instagram|seller|girl|guy|ad|advertisement|scam*|sell|selling|concert|game|festival")),
      near(3, "Paid and nothing came", 16, NOT, "receive|received|recieve*|receiving|send|sent|ship*|deliver*|came|arriv*|got|get|provide*|show*", GOODS),
      near(3, "Buying from a stranger online", 25, BUY, GOODS, "person|someone|individual|seller|craigslist|marketplace|offerup|ebay|instagram|facebook|private|scam*|scammer|ad|stranger|lady|guy|girl|account_owner|fake"),
      repaid(near(2, "Buying from a stranger online", 14, BUY, GOODS)),
      near(3, "Paid someone who turned out to be a cheat", 25, "purchase*|bought|buy|buying|deposit|vendor|merchant|seller|item*|product*", "scammed|scammer|fraudster|scam|fraudulent|fake", "sent|send|paid|pay|payment|transferred|trusted|sell|sold|selling"),
      near(3, "A business taken on trust", 14, "service|services|repair|contractor|company|merchant", "paid|deposit|sent|purchased", "never|didn't|scam*|fake|blocked", "provided|show*|came|did|work|answer*|respond*|me"),
      near(2, "The seller went quiet", 14, "seller|vendor|merchant|she|he|person|recipient|individual|guy|they|supplier", "refus*_to_answer|refused_to_send|not_deliver*|never_sent|not_send|stopped_talking|blocked_me|blocked_my|block_me|stopped_respond*|stopped_answer*|stopped_reply*|disappeared|blocked|ghosted|ignored_my", "paid|sent|money|payment|item*|product|service|deposit|purchase|contact*|calls|phone"),
      near(3, "The thing was fake or wrong", 12, GOODS, "counterfeit|knockoff|replica|fake|not_as_described|wrong_item|defective|completely_wrong"),
      near(2, "Paid for a service that wasn't given", 14, "service|services|job", "paid|deposit|hired|asked_me", "scam*|never|blocked|more_money|fraudster|did_not|didn't"),
      said(1, "A seller nobody knows", "seller", "merchant", "vendor", "third party", "instagram", "craigslist", "marketplace", "offerup"),
      near(1, "One more charge for shipping", 10, "shipping|delivery|insurance|crate", "fee|cost|money|more|pay|refundable|extra"),
    ],
  },
  {
    id: "tech", name: "Fake support or refund",
    steps: ["A pop-up, email or search result gives a help number.", "The \"agent\" gets into your computer or phone.", "They say you were refunded too much, or your account must be fixed.", "You are told to send the difference or a test payment."],
    say: "Did you look that number up, or did it come to you? Real support never needs a money transfer.",
    ask: ["How did you get the support number?", "Did they ask you to install something or share your screen?", "Did they say they refunded you too much?"],
    check: "Turn the device off, and call the company on the number from its own app or bill.",
    source: { title: "FTC, How to spot, avoid and report tech support scams", url: `${ftc}articles/how-spot-avoid-and-report-tech-support-scams` },
    cues: [
      near(3, "Someone got into the computer", 12, "remote*|anydesk|teamviewer|any_desk|team_viewer|ultraviewer|logmein|took_control|share_my_screen|screen_share|gave_access", "access|control|computer|desktop|laptop|phone|app|download*|install*|screen"),
      said(3, "Someone got into the computer", "anydesk", "teamviewer", "team viewer", "any desk"),
      near(3, "A false help number", 22, "googled|google|searched_for|looked_up|lookup|look_up|found_online|thinking_it_was|thought_it_was|who_i_thought|representative_from|fraud_site|fake_site", "customer|support|service|help|number|phone", "scam*|fake|fraud*|cash_app|cashapp|paypal|venmo|coinbase|manager|transfer*"),
      near(3, "A false tech company", 14, "microsoft|apple|amazon|norton|mcafee|geek_squad|computer|tech|technical", "support|refund*|technician|pop_up|popup|virus|renew*|subscription|hacked", "call*|scam*|said|told|claiming|claimed|claims_to|claims_he|pretend*|pay|refund*"),
      near(3, "A bill for something you never ordered", 25, "renew*|subscription|invoice|antivirus", "refund*|cancel", "call|called|number|phone"),
      near(3, "Refunded too much, send it back", 25, "refund*|credited|returned", "too_much|wrong_amount|excess|extra|difference|accidentally", "send|sent|back|return"),
      near(3, "Told to transfer to check the account", 16, "transfer*|send|sending", "verify|unlock|restore|fix|validate", "account|transaction*|wallet|money", "asked|told|needed|had_to|said|would|instruct*"),
      said(1, "A virus or a refund", "virus", "hacker|hackers", "customer support|service number", "authorize|authorized representative"),
    ],
  },
  {
    id: "loan", name: "Loan with a fee first",
    steps: ["A lender approves you quickly, whatever your credit.", "First you must pay a fee, insurance or a first payment.", "Or they put money in your account and ask for it back.", "The loan never comes."],
    say: "It's against the law for a lender on the phone to ask for a fee before giving you the loan.",
    ask: ["Have you received any of the loan yet?", "What is the payment for?", "Did you find them, or did they call you?"],
    check: "Look the lender up with your state's banking office before paying anything.",
    source: { title: "FTC, Scams", url: "https://consumer.ftc.gov/scams" },
    cues: [
      near(3, "A loan that needs money first", 30, "loan|loans|lender", "fee|fees|insurance|up_front|upfront|first_payment|collateral|verify*|send|sent|pay|paid|scam*", "approved|scam*|before|receive|get|needed|had_to|told|asked|erase|erasing|forgive*|stated"),
      near(2, "Looking for a loan", 10, "applied|apply|applying|looking|approved|offered", "loan|loans"),
      said(1, "Bad credit, quick money", "payday|personal|online loan|loans", "credit score|repair", "debt relief|consolidation"),
    ],
  },
  {
    id: "threat", name: "Threat or blackmail",
    steps: ["A caller says a relative is being held, or that they have private pictures.", "You must stay on the line and pay at once.", "They tell you not to call the police.", "It is almost always done from far away, with nothing behind it."],
    say: "You're safe here. Let me get my manager, and we'll call your relative or the police with you.",
    ask: ["Is someone telling you to stay on the phone right now?", "Has anyone spoken to the person they say they're holding?", "May we call the police with you?"],
    check: "If anyone may be in danger, call 911. Paying usually brings another demand.",
    source: { title: "FBI, Common frauds and scams", url: "https://www.fbi.gov/how-we-can-help-you/scams-and-safety/common-frauds-and-scams" },
    cues: [
      near(3, "Threatened with harm or exposure", 16, "threat*|would_kill|will_kill|going_to_kill|harm*|hurt*|shoot|he_would|if_i_did_not|expose*|leak*|release|post", "kill*|harm|hurt|family|life|pictures|photos|video|videos|nude*|send_money|my_mother|my_son|my_daughter|my_mothers|my_mother's", "money|send|sent|pay|paid|me|police"),
      said(3, "Threatened with harm or exposure", "kidnap*", "blackmail*", "extort*", "sextortion", "ransom", "held hostage", "cartel"),
      near(3, "Private pictures", 10, "nude|nudes|naked|explicit|intimate", "pictures|photos|photo|video|videos|images|send|sent|money"),
      near(1, "Told not to call the police", 8, "not|don't|never", "call|tell|contact", "police|cops|911"),
    ],
  },
  {
    id: "utility", name: "Power shut-off call",
    steps: ["A caller says the power, gas or water will be cut off within the hour.", "They sound like the company and may know the address.", "Only a transfer or gift card is quick enough.", "The real account is paid up, or the company would wait."],
    say: "Let's look at your last bill and call that number. They won't cut you off while you're on the phone with them.",
    ask: ["Did they call you, or did you call the number on the bill?", "How long did they give you?", "Is the payment going to a person's name?"],
    check: "Call the number printed on the bill.",
    source: { title: "FTC, Scams", url: "https://consumer.ftc.gov/scams" },
    cues: [
      near(3, "Power off unless you pay", 14, "electric*|power|gas|water|utility|utilities|energy|lights", "shut|cut|turned_off|turn_off|disconnect*|shutoff|cut_off"),
      near(3, "A caller from the power company", 14, "electric|power|utility|utilities|gas|energy", "company|service*", "scam*|impersonat*|claiming|claimed|claims_to|claims_he|pretend*|posing"),
      said(1, "A late bill", "past due", "overdue", "utility|electric|light bill"),
    ],
  },
  {
    id: "invoice", name: "Changed bank details",
    steps: ["A supplier, lawyer or title company you know sends an email.", "The bank details have changed, or a new invoice is attached.", "The email looks right because someone has been reading the real ones.", "The real supplier is never paid."],
    say: "New bank details are the one thing always worth a phone call. Do you have their number from before?",
    ask: ["Did the account details change by email?", "Have you spoken to them on a number you had before the email?", "Does the name on the account match the company?"],
    check: "Phone the supplier or title company on a number from an old bill or contract.",
    source: { title: "FBI, Common frauds and scams", url: "https://www.fbi.gov/how-we-can-help-you/scams-and-safety/common-frauds-and-scams" },
    cues: [
      near(3, "New bank details by email", 20, "email*|e-mail|mail", "wire|wiring|payment|bank_details|closing|banking", "instructions|instruction|changed|change|different|altered|modified"),
      near(3, "Someone wrote as a person you deal with", 22, "email*|mail", "boss|ceo|attorney|lawyer|contractor|title|escrow|closing|coordinator|supplier|vendor", "hacked|spoof*|compromised|intercepted|appeared|allegedly|scam*|never_sent|fraud*|fake"),
      near(3, "The wire instructions were false", 14, "wire|wiring|payment|bank", "instructions|instruction|details", "fraud*|false|fake|altered|changed|hacked|modified"),
      near(2, "A closing or an invoice", 14, "closing|escrow|title_company|invoice|invoices|down_payment|attorney's|supplier|contractor", "wire*|house|home|property|payment|paid|pay|funds"),
    ],
  },
];
export const script = (id: ScriptId) => SCRIPTS.find((s) => s.id === id)!;
