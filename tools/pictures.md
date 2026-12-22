# Swipe2News picture menu (field "pic")

**Follow EDITORIAL_IMAGE_POLICY.md (repo root).** Retired: `e/bus-accident` (real TGSRTC livery on an AI crash) – use `e/bus-accident-2`. Same-day repeats are rotated automatically (`tools/rotate_pics.py`, field `artv`); still pick the exact `pic` for the story.

Every NEW story must carry `"pic"` – the picture that matches its MAIN EVENT (headline + picture line). Read the story, then pick ONE key below.
Ask: "Would a reader seeing only this picture guess the right topic?" If two fit, take the more specific one (n/, i/, s/, cv/ before c/).
Never pick by one word in the summary (FSSAI ≠ AI, "restore power" in a hostel protest ≠ electricity). Deaths/killings → n/condolence (never a happy picture).
District pictures (d/…) are landmarks: use them only for general local news, temples, travel or culture of that district – not for crime, health, accidents.
Sports (owner 2 Dec 2026): never a place landmark because a player is from that city (golf in Chandigarh ≠ Hyderabad Tank Bund). Use the picture of that sport (e/cricket-match, e/kabaddi-match, e/volleyball-match, e/field-hockey, e/football-practice, e/badminton-tournament, e/wrestling-training, e/athletics-race, e/chess-tournament, e/archery) or `"pic":"logo"`. scenes.js enforces this.
Raids, seizures and licence cases on medical shops, clinics or labs (owner 2 Dec 2026): never a hospital ward, patient or pharmacy-counter picture → `"pic":"logo"`. scenes.js enforces this.

## c/ – topic photos (safe default)
- c/agriculture – wheat, leaves – farming, crops
- c/andhra – Prakasam barrage + AP map – general AP state news
- c/auto – car + EV charger – vehicles, auto industry
- c/bus – orange bus – RTC, bus services
- c/business – bar chart + papers – economy, companies, investment
- c/community – houses + hearts – society, welfare, NGOs, community events
- c/courts – law books + scales – courts, judgments, cases, ACB/ED cases
- c/crime – magnifier + shield file – police, arrests, investigation
- c/culture – marigolds + anklets – festivals, art, heritage, dance
- c/cyber – laptop + lock – cyber fraud, online scams, data security
- c/devotional – lamp + temple – temples, pilgrimage, religion
- c/education – exam sheet + books + calendar – schools, colleges, exams, results, teachers
- c/entertainment – clapboard + film reel – cinema, TV, OTT, music
- c/environment – globe + plant + solar – environment, lakes, pollution, climate
- c/explainers – open book + question mark – explainers, how-tos
- c/factcheck – magnifier + tick – fact checks
- c/finance – calculator + coins – personal finance, prices, taxes, banks
- c/food – idli plate – food, restaurants, hotels food safety, nutrition
- c/health – stethoscope + heart – hospitals, doctors, disease, health schemes
- c/india – India Gate + Parliament – national news, central government
- c/infrastructure – bridge + hard hat – roads, flyovers, bridges, construction works
- c/jobs – resume + briefcase – jobs, recruitment, job fairs, employment
- c/lifestyle – coffee + sneakers – lifestyle, wellness
- c/local – map pin + houses – general local/town news
- c/politics – ballot box – politics, parties, elections, leaders’ statements
- c/realestate – house + key + plan – land, real estate, housing projects, land auctions
- c/schemes – hands + checklist – government schemes, applications, benefits
- c/science – rocket + telescope – science, space, ISRO
- c/sports – cricket ball + football – sports
- c/startups – bulb + chart – startups, innovation
- c/technology – chip + phone – technology, IT, AI, gadgets
- c/telangana – Charminar + newspapers – general Telangana state news
- c/transport – train + bus – railways, metro, transport
- c/travel – plane + suitcase – travel, airports, flights, tourism
- c/weather – rain cloud – weather, rain
- c/women – family house + hands – women, children, family welfare
- c/world – globe + letters – world news, foreign affairs

## o/ – same topics as c/ as cut-out objects (use c/ unless asked)

## e/ – NEW illustrated library (owner, 21 Nov 2026) – use these first
240 illustrated scenes (art/e/). Pick the most exact one. The old c/, n/, cv/, s/ and i/ keys above still work: most of them now show one of these new pictures automatically, and the rest keep their old picture.
Temples, district landmarks (d/), c/devotional, world cities (w/) and gold/silver (m/) are unchanged: keep using them for temple, travel, culture and city news.
Deaths/killings → e/remembrance-and-condolence (same as n/condolence). Do NOT use an e/ picture that shows an Indian landmark on a Nigerian/foreign story.

### Everyday-life pictures (owner, 25 Nov 2026) – use these for daily people/work stories
- e/auto-rickshaw-driver – auto drivers, fares, auto unions, permits, gig/transport workers
- e/cement-work – masons, cement/sand prices, building workers, Indiramma/housing construction work
- e/civil-construction – construction projects, engineers, contractors, site inspections, real estate, building approvals
- e/college-lecturer – degree/university colleges, lecturers, admissions, fee reimbursement, college exams
- e/food-manufacturing – food processing units, packaged food, FSSAI/food safety in factories, MSME food industry
- e/govt-school-teacher – government schools, teachers' postings/transfers, DSC/TET, mid-day meal, school infrastructure
- e/private-school-teacher – private schools, science/labs, school fees, school events, students' achievements
- e/rice-farmers – paddy farmers, transplanting, kharif/rabi paddy, crop loans, Rythu Bharosa
- e/rice-mill – rice mills, paddy procurement, millers, CMR, FCI rice delivery
- e/sanitation-workers – sanitation/municipal workers, garbage collection, Swachh, waste segregation
- e/software-work – IT jobs, Hyderabad IT companies, startups, layoffs/hiring, tech skills
- e/street-vendor – street vendors, rythu bazaar, vegetable prices, PM SVANidhi, market encroachment
- e/tailor – tailors, women self-help groups, skill training, handloom/garment work, saree/blouse business

### Cycle and bike riders (owner, 25 Nov 2026)
- e/cycling-city – cyclists in Hyderabad (Charminar): cycling day, cycle commuting, cycle tracks, cyclists' safety
- e/cycling-group – a group ride: cyclothons, cycle rallies, cycling clubs, "ride for …" events
- e/bike-riders-city – motorcycle riders in Hyderabad: two-wheeler commuters, bike numbers, helmets, bikers' clubs
- e/bike-tour – couple on a long bike tour across India: bike expeditions, road trips, all-India rides
(the app also uses these automatically for cycle / bike stories marked "logo")

### People photos (owner, 26 Nov 2026)
- e/photo-revanth-reddy – CM Revanth Reddy, stories that name him as speaker/actor (official logos like Khelo India stay first)
- e/photo-kcr, e/photo-kishan-reddy, e/photo-bandi-sanjay, e/photo-dharmapuri-arvind – same rules (speaker only, not the target; Arvind Kejriwal excluded)
- e/photo-chandrababu-naidu – AP CM Chandrababu Naidu, same rules
- e/photo-ktr – KTR, same rules as Jagan
- e/photo-ys-jagan – YS Jagan, only when he is the speaker/actor (picked automatically; not when others attack him, never on crime/death)

### Dams (owner, 26 Nov 2026) – picked automatically when the story names the dam AND is about water/gates/inflow/project
- e/dam-nagarjuna-sagar · e/dam-srisailam · e/dam-sriram-sagar (SRSP, Pochampad) · e/dam-nizam-sagar · e/dam-jurala
- Srisailam temple / Nagarjuna Sagar town or MLA stories are NOT dam stories (no water word → no dam picture).

- **Winter / cold / fog (owner 26 Nov 2026):** Telangana or Hyderabad → e/winter-hyderabad · Delhi / north India → e/winter-delhi-hyderabad · Chennai / Tamil Nadu → e/winter-chennai-coast · all-India → e/winter-india or e/winter-india-cities · Andhra Pradesh: district picture (no AP winter picture yet). The app also picks these by itself for cold-weather stories.

- **Harish Rao (owner 26 Nov 2026):** stories naming him get his real photo e/photo-harish-rao automatically (not deaths/crime/accidents).
- **Srisailam temple (owner 26 Nov 2026):** e/photo-srisailam-temple (real photo, no AI label). Water/dam stories keep e/dam-srisailam. The app picks it by itself.

### Exact picture for common stories (owner 21 Nov 2026: "use the exact images") – REQUIRED for new stories
**No exact picture → `"pic":"logo"` (owner 24 Nov 2026: "if you do not have any image, don't use anyone – just use our logo").** Use an e/ scene only when a reader seeing ONLY the picture would guess this event. A near miss is wrong: an anti-drug padayatra is not a counselling clinic, a minister's meeting is not a hospital, a festival is not a protest. When in doubt → "logo" (the app shows the Swipe2News logo card, no "AI picture" label). Party/organisation logo pictures still count as exact when the rules below say so.
Old generic keys (c/…, n/…, cv/…, s/…) are no longer accepted for new stories: pick the e/ scene that shows THIS event.
- arrest, murder, theft, gang, police case → e/police-investigation · burglary → e/house-burglary-investigation · ganja/drugs → e/drug-seizure · missing/kidnapped child → e/missing-person-search
- ANY ATM story (owner 24 Nov 2026: "if any ATM news use this image") – ATM theft/loot attempt, ATM broken, no cash, ATM out of service, ATM card/skimming fraud at an ATM → e/atm-out-of-service
- walking campaigns (owner 24 Nov 2026) – walkathon, awareness walk, health walk, "walk for …", morning-walk drive → e/walking-campaign (street, crowd at sunrise) or e/morning-walk-jog (park path, walkers and joggers) · running campaigns – 2K/5K/10K run, marathon, Run for Unity, fun run, run against drugs → e/running-campaign. A political padayatra or party rally is NOT a fitness walk → party picture / e/political-campaign-rally / "logo"
- ACB/bribe/ED/corruption → e/corruption-investigation · job/investment/OTP fraud → e/financial-scam-awareness · online fraud, piracy, hacking → e/cyber-fraud-complaint
- court verdict, bail, High Court → e/court-hearing · consumer forum → e/consumer-complaint · land dispute → e/land-dispute-mediation
- HMDA logo (automatic) → e/logo-hmda
- Parliament (automatic): Lok Sabha → e/parliament-lok-sabha · Rajya Sabha → e/parliament-rajya-sabha · other → e/parliament-new-building / e/parliament-old-building
- festivals (automatic): Bathukamma → e/bathukamma-festival / e/bathukamma-flowers · Bonalu → e/bonalu-procession / e/bonalu-women / e/bonalu-pothuraju · Medaram → e/medaram-jatara / e/medaram-bangaram
- Agencies (automatic): CBI → e/cbi-investigation · Telangana ACB → e/logo-acb-telangana (official logo, owner's) · bribe without ACB → e/acb-raid · FSSAI → e/fssai-inspection. ALL AI pictures carry “* AI రూపొందించిన చిత్రం”; pictures with government offices/uniforms/emblems (ART_GOV in scenes.js) say “* AI చిత్రం – ప్రతీకాత్మకం, అధికారిక చిహ్నం/ఫోటో కాదు”. Add every new government-themed AI picture to ART_GOV.
- Hyderabad places (automatic): Musi → e/musi-river · HITEC City/Madhapur/Gachibowli → e/hitec-city · Tank Bund/Hussain Sagar → e/tank-bund · Charminar/Old City → e/charminar · TG Secretariat → e/telangana-secretariat · TG Assembly → e/telangana-assembly
- NEVER use pictures with India Gate, Rashtrapati Bhavan or the Indian flag (owner 28 Nov) – blocked list ART_NOFLAG in scenes.js: artificial-intelligence, bank-loan-consultation, banking-services, blood-donation-camp, border-security-patrol, chess-tournament, child-safeguarding, community-yoga, constitution-day, court-hearing, data-privacy, diagnostic-laboratory, digital-classroom, digital-newsroom, digital-payments, disability-access, electric-mobility-technology, electric-vehicle-charging, factory-employment, farmer-assistance-counter, fuel-price-concern, gig-delivery-work, global-climate-summit, global-economic-uncertainty, global-trade-routes, international-diplomacy, government-exam-aspirants, government-press-briefing, public-policy-announcement, hospital-outpatient-queue, industrial-production, job-fair-interviews, labour-rights-hearing, mental-health-counselling, misinformation-verification, parliamentary-debate, pension-distribution, pharmacy-medicine-supply, physiotherapy-session, political-campaign-rally, remembrance-and-condolence, right-to-information-application, road-safety-check, school-building-repairs, school-midday-meal, skill-training-workshop, state-assembly-session, teacher-vacancy-protest, tourism-and-travel, vaccination-clinic, vegetable-market-shopping, peaceful-public-protest, winter-delhi-hyderabad, winter-india-cities, winter-india
- Government matters: NEVER e/public-policy-announcement or e/government-press-briefing (Rashtrapati Bhavan / Parliament with flags – owner 28 Nov). TG government & Indiramma → e/logo-telangana-govt (official emblem); AP → e/municipal-council-meeting; central → e/parliament-new-building
- AI (owner 30 Nov, 4): tirumala-queue, indrakeeladri-durga, hanuman-hill-temple, sabarimala-devotees, rupee-dollar(-2), students-abroad, war-aid
- Realistic (owner 30 Nov, 3): crime-scene-village (murder, suspicious death), electric-shock-field, condolence-tribute (deaths, tributes; not suicide/accident)
- Realistic (owner 30 Nov, 2): cyber-fraud-phone, water-tanker-village, substation-repair, ration-shop-queue, prajavani-grievance
- Official logos (owner 30 Nov, automatic): TGSRTC/APSRTC (by state), TTD, TGPSC/Group exams, Singareni, Telangana Police/DGP · paddy procurement → e/paddy-procurement-te / e/paddy-procurement
- Realistic (owner 30 Nov): hospital-ward, police-station, court-building, school-classroom, bike-accident-village (outside Hyderabad), tractor-accident – rotate with older pictures
- Lambasingi (automatic) → e/lambasingi-mist (owner's photo)
- fish (automatic): market / inspection / seizure → e/fish-market-inspection · boats, fishermen → e/coastal-fishing-harbour
- vehicle fire → e/vehicle-fire-highway · bus accident → e/bus-accident · bike accident → e/bike-accident · Hyderabad city (no other picture) → e/hyderabad-landmarks
- land / plot auction (automatic) → e/land-auction · car crash variant → e/road-accident-response-4
- fire → e/fire-service-response (app also rotates e/fire-building-blaze) · road accident variants rotate automatically (e/road-accident-response, -2, -3) · archery → e/archery · hockey → e/field-hockey
- fire → e/fire-service-response · road accident/collision → e/road-accident-response · train accident → e/railway-accident-response · building collapse → e/building-collapse-rescue
- deaths, condolence → e/remembrance-and-condolence · protest, dharna, strike → e/protest-dharna-chowk (do NOT use e/peaceful-public-protest – Mumbai landmarks)
- ONE party speaks, condemns, protests or criticises (BRS/Congress/BJP/TDP/YSRCP/Janasena/BSP/CPI/CPI(M)/SFI/BJYM/AIMIM named once, as the speaker) → e/party-<name> (owner 22 Nov 2026: "…ఖండించిన బీఆర్‌ఎస్" shows the BRS picture). Party only as the TARGET (బీఆర్‌ఎస్‌పై…), two parties, alliances → e/government-press-briefing · leader's statement/allegation/press meet with no party named → e/government-press-briefing · govt order/policy/target → e/public-policy-announcement · Assembly → e/state-assembly-session · Parliament → e/parliamentary-debate
- elections (owner's election pictures, 22 Nov 2026): results, counting, ZP/MPP wins → e/election-counting · polling day, turnout, queues, voters → e/voting-day · EVM, VVPAT, machine faults → e/electronic-voting · ballot-paper polls (ZPTC, MPTC, sarpanch, ward member, municipal, co-operative) and ballot-paper stories → e/ballot-paper-vote · election schedule, notification, nominations, scrutiny, withdrawals, voter list / SIR, Election Commission or State Election Commission orders → e/election-office · ONE party named, not an attack → e/party-<name>
- saree / Bathukamma / Indiramma saree distribution → e/saree-distribution · pensions → e/pension-distribution · ration → e/ration-shop-distribution · scholarships → e/student-scholarship-desk
- school → e/government-school-classroom · college/university event → e/university-graduation · entrance/board exam → e/entrance-exam-preparation / e/board-examination-hall · study abroad → e/international-student-journey
- hospital births, mothers → e/maternal-health-visit · vaccines → e/vaccination-clinic · polio/child vaccines → e/child-immunization-visit · hospital/OPD → e/hospital-outpatient-queue
- Invest Telangana / Telangana Global Summit → e/logo-invest-telangana ONLY for Telangana. AP investment/summit news → e/amaravati-construction (owner 2 Dec 2026: never the TG logo on AP news)
- job mela → e/job-fair-interviews · recruitment notice → e/recruitment-notification · investment/factory → e/industrial-production · exports → e/imports-and-exports
- traffic jam/diversion → e/traffic-congestion · flyover/RUB → e/flyover-construction · trains → e/railway-station-departures · airport → e/airport-travel · air cargo (cargo terminal, freighters, ULD) → e/air-cargo (the app picks it automatically for any airport + cargo story)
- defence & security forces → the app shows that force's official emblem automatically (e/logo-army, -navy, -iaf, -bsf, -crpf, -cisf, -itbp, -nsg, -spg, -assam-rifles, -ndrf, -ncc, -rpf, -territorial-army, -ssb; Army/Navy/Air Force only for India's own forces) · - any Khelo India (ఖేలో ఇండియా) story → the app shows the official Khelo India Youth Games 2026 logo automatically (e/logo-khelo-india) · - any RSS (ఆర్ఎస్ఎస్ / రాష్ట్రీయ స్వయంసేవక్ సంఘ్) story → the app shows the owner's RSS picture automatically (e/logo-rss; not for attacks, arrests or deaths) · - any HYDRAA story → the app shows HYDRAA's logo automatically (e/logo-hydraa) · lake → e/lake-pollution · tiger/forest → e/forest-conservation · animal rescue → e/wildlife-rescue · heritage/inscriptions → e/warangal-heritage-conservation
- handloom/Pochampally → e/handloom-weaving · small shops/artisans → e/small-business-shop · women safety/harassment → e/women-safety-help-desk
Foreign stories: w/<city> or n/<continent> (never an e/ picture with an Indian landmark). Temples: d/<district> or c/devotional. Gold/silver: e/gold-and-silver-prices (e/gold-price-fall when prices fall – owner picture, 15 Dec 2026).

### Civic Issues
e/potholes-and-broken-roads · e/overflowing-open-drain · e/neighbourhood-garbage-dump · e/waterlogged-street · e/broken-streetlights · e/stray-dog-management · e/footpath-encroachment · e/public-toilet-maintenance · e/neglected-public-park · e/municipal-complaint-visit

### Water and Utilities
e/drinking-water-queue · e/water-tanker-supply · e/burst-water-pipeline · e/sewer-maintenance · e/power-cut-at-home · e/transformer-repair · e/electricity-meter-reading · e/rooftop-solar-installation · e/lpg-cylinder-delivery · e/broadband-cable-repair

### Telangana Local News
e/hyderabad-old-city-market · e/hyderabad-metro-commute · e/musi-river-restoration · e/warangal-heritage-conservation · e/karimnagar-paddy-procurement · e/nizamabad-turmeric-market · e/khammam-chilli-market · e/singareni-coal-workers · e/aler-railway-crossing · e/telangana-village-tank · e/land-encroachment-survey · e/tribal-welfare-access

### Andhra Pradesh Local News
e/amaravati-construction · e/vijayawada-river-barrage · e/visakhapatnam-port-operations · e/tirupati-pilgrim-queue · e/guntur-chilli-trading · e/godavari-delta-paddy · e/rayalaseema-drought · e/coastal-fishing-harbour · e/nellore-aquaculture · e/araku-tribal-market · e/andhra-pradesh-coastal-erosion · e/fisheries-worker-safety

### Agriculture and Livestock
e/paddy-transplanting · e/tractor-ploughing · e/cotton-harvest · e/groundnut-harvest · e/crop-pest-inspection · e/fertilizer-and-seed-supply · e/irrigation-canal-repair · e/dairy-milk-collection · e/poultry-farm-care · e/crop-price-concern · e/tenant-farmer-loan-assistance

### Education
e/government-school-classroom · e/school-midday-meal · e/school-bus-journey · e/board-examination-hall · e/entrance-exam-preparation · e/university-graduation · e/digital-classroom · e/school-building-repairs · e/public-library-reading · e/student-scholarship-desk · e/teacher-vacancy-protest

### Jobs and Employment
e/recruitment-notification · e/job-fair-interviews · e/government-exam-aspirants · e/skill-training-workshop · e/factory-employment · e/construction-workers · e/gig-delivery-work · e/women-entrepreneurs · e/migrant-worker-journey · e/office-hiring-interview · e/industrial-safety-incident

### Health and Medicine
e/primary-health-centre · e/hospital-outpatient-queue · e/ambulance-emergency · e/vaccination-clinic · e/dengue-prevention-drive · e/blood-donation-camp · e/diagnostic-laboratory · e/pharmacy-medicine-supply · e/mental-health-counselling · e/physiotherapy-session · e/food-safety-inspection · e/hospital-bed-shortage · e/alcohol-and-addiction-counselling

### Women Children and Families
e/maternal-health-visit · e/anganwadi-nutrition · e/child-immunization-visit · e/girls-cycling-to-school · e/women-safety-help-desk · e/childcare-and-working-parents · e/senior-citizen-care · e/disability-access · e/self-help-group-meeting · e/family-household-budget · e/domestic-violence-support · e/child-safeguarding

### Government Services and Welfare
e/ration-shop-distribution · e/pension-distribution · e/affordable-housing-support · e/farmer-assistance-counter · e/public-health-coverage-desk · e/employment-guarantee-work · e/women-bus-travel-support · e/drinking-water-scheme · e/digital-citizen-service-centre · e/land-record-verification

### Politics and Governance
e/parliamentary-debate · e/state-assembly-session · e/voting-day · e/electronic-voting · e/ballot-paper-vote · e/election-office · e/election-counting · e/public-policy-announcement · e/village-gram-sabha · e/municipal-council-meeting · e/teacher-vacancy-protest (do NOT use e/peaceful-public-protest – Mumbai landmarks) · e/government-press-briefing · e/corruption-investigation · e/political-campaign-rally

### Courts Rights and Justice
e/court-hearing · e/justice-scales · e/legal-aid-consultation · e/land-dispute-mediation · e/consumer-complaint · e/right-to-information-application · e/labour-rights-hearing · e/environmental-court-case · e/document-registration · e/prison-rehabilitation

### Crime and Public Safety
e/police-investigation · e/cyber-fraud-complaint · e/house-burglary-investigation · e/drug-seizure · e/financial-scam-awareness · e/missing-person-search · e/road-safety-check · e/fire-service-response · e/cctv-monitoring · e/community-police-meeting

### Transport and Infrastructure
e/bus-stand-rush · e/railway-station-departures · e/traffic-congestion · e/road-widening · e/flyover-construction · e/bridge-maintenance · e/airport-travel · e/electric-vehicle-charging · e/auto-rickshaw-commute · e/freight-truck-movement · e/road-accident-response · e/railway-accident-response

### Weather and Disasters
e/cyclone-coastal-warning · e/heavy-monsoon-rain · e/heatwave-afternoon · e/drought-water-scarcity · e/flood-rescue · e/lightning-storm · e/unseasonal-hail-damage · e/disaster-relief-camp · e/fallen-tree-after-storm · e/earthquake-response · e/building-collapse-rescue

### Environment and Animals
e/lake-pollution · e/river-cleanup · e/tree-plantation · e/air-pollution · e/waste-segregation · e/plastic-waste-collection · e/forest-conservation · e/wildlife-rescue · e/stray-cattle-on-roads · e/rainwater-harvesting · e/unauthorized-sand-mining

### Business Economy and Money
e/stock-market-movement · e/gold-and-silver-prices · e/gold-price-fall · e/inflation-and-groceries · e/banking-services · e/digital-payments · e/small-business-shop · e/industrial-production · e/housing-and-real-estate · e/fuel-price-concern · e/imports-and-exports · e/bank-loan-consultation · e/atm-out-of-service

### Technology Science and Media
e/artificial-intelligence · e/mobile-network-coverage · e/data-privacy · e/space-rocket-launch · e/satellite-communication · e/scientific-research · e/electric-mobility-technology · e/digital-newsroom · e/misinformation-verification · e/robotics-training

### Sports and Fitness
e/cricket-match · e/badminton-tournament · e/kabaddi-match · e/football-practice · e/volleyball-match · e/athletics-race · e/archery · e/field-hockey · e/wrestling-training · e/chess-tournament · e/community-yoga · e/rural-sports-ground · e/walking-campaign · e/morning-walk-jog · e/running-campaign

### Culture Entertainment and Heritage
e/bathukamma-celebration · e/bonalu-procession · e/sankranti-village-festival · e/ugadi-family-celebration · e/diwali-lamps · e/eid-community-gathering · e/christmas-community-celebration · e/telugu-cinema-screening · e/classical-dance-performance · e/handloom-weaving

### Everyday Life and Community
e/morning-tea-stall · e/vegetable-market-shopping · e/milk-delivery-at-dawn · e/flower-seller · e/street-food-vendor · e/weekly-village-bazaar · e/household-chores · e/wedding-community-meal · e/neighbourhood-volunteers · e/remembrance-and-condolence · e/community-harmony-gathering

### India and World Affairs
e/international-diplomacy · e/global-trade-routes · e/border-security-patrol · e/armed-forces-relief-work · e/international-student-journey · e/overseas-worker-remittances · e/global-climate-summit · e/humanitarian-aid · e/tourism-and-travel · e/global-economic-uncertainty

### Political parties (owner, 21 Nov 2026)
e/party-bjp · e/party-bjym · e/party-brs · e/party-bsp · e/party-congress · e/party-cpi · e/party-cpim · e/party-aimim · e/party-janasena · e/party-sfi · e/party-tdp · e/party-ysrcp
Use ONLY when the story is about that one party's own action (joins, quits, wins, rally, picks, statement by its leaders). Two or more parties, an alliance, one party attacking another, or violence/crime → keep c/politics (neutral voting picture) or the crime/court/condolence picture. CPI(M) (సీపీఎం) → e/party-cpim (CPI/సీపీఐ is a different party → e/party-cpi). AIMIM (ఎంఐఎం/మజ్లిస్) → e/party-aimim. AAP, ABVP, DYFI and NSUI have no picture yet → c/politics.

## n/ – specific news topics
- n/africa – Africa
- n/ai – glowing AI chip – ONLY artificial intelligence stories
- n/asia – Asia
- n/coal – coal heap – coal, Singareni production
- n/condolence – candle + lilies – deaths, accidents with deaths, tributes (respectful)
- n/europe – Europe
- n/exams – exam hall – exams, results, hall tickets
- n/family – family – family matters
- n/friendship – friends
- n/healthtips – healthy food – health tips
- n/mideast – Middle East
- n/mineworkers – miners
- n/namerica – North America
- n/nri – NRI / abroad – Indians abroad, visas
- n/pod – pod car – pod taxi / PRT only
- n/power – power tower – electricity supply, power demand, discoms, power cuts
- n/prices – price tags – prices, inflation
- n/students – students – student protests, hostels, student welfare
- n/telecom – phone towers – telecom, mobile networks
- n/trading – stock chart – Sensex, Nifty, stock market
- n/traffic – traffic jam – traffic diversions, road closures, congestion
- n/water – water tap/reservoir – drinking water, water supply, reservoirs

## i/ – industries and workers (business, labour news)
- i/agricultural-workers
- i/aluminium
- i/automobiles-and-evs
- i/bakery-and-biscuits
- i/banking-and-insurance
- i/beverages
- i/cement
- i/chemicals
- i/coal
- i/coal-mine-workers
- i/cocoa-and-confectionery
- i/construction-and-real-estate
- i/construction-workers
- i/copper
- i/crude-oil-and-refining
- i/crypto-and-digital-assets
- i/dairy-plant-workers
- i/e-commerce
- i/edible-oils
- i/electric-power
- i/electricity-line-workers
- i/electronics
- i/fertilizers
- i/fintech-and-payments
- i/fisheries-and-aquaculture
- i/food-factory-workers
- i/glass-and-ceramics
- i/grain-and-flour-milling
- i/healthcare-services
- i/healthcare-workers
- i/household-and-personal-care
- i/iron-and-steel
- i/it-and-ai
- i/logistics-and-shipping
- i/logistics-and-warehouse-workers
- i/machinery-and-engineering
- i/meat-and-poultry
- i/milk-and-dairy
- i/natural-gas
- i/oil-and-gas-workers
- i/online-betting
- i/online-gaming
- i/paper-and-packaging
- i/pharmaceuticals
- i/quick-commerce-and-delivery
- i/sanitation-workers
- i/semiconductors
- i/social-media-and-creators
- i/solar-and-wind
- i/steel-plant-workers
- i/stock-trading
- i/sugar
- i/telecommunications
- i/textiles-and-apparel
- i/tourism-and-hospitality
- i/underground-miners

## s/ – Telangana/AP government schemes
- s/aarogya-lakshmi
- s/aarogyasri
- s/atmeeya-bharosa
- s/crop-loan-waiver
- s/fee-reimbursement
- s/fine-rice
- s/gruha-jyothi
- s/indiramma-housing
- s/kalyana-lakshmi
- s/mahalakshmi-bus
- s/mahalakshmi-lpg
- s/overseas-scholarships
- s/pensions
- s/rajiv-yuva-vikasam
- s/rythu-bharosa
- s/rythu-bima
- s/scholarships
- s/shaadi-mubarak

## cv/ – civic problems (complaints, GHMC/municipal issues)
- cv/air-noise-pollution
- cv/blocked-walkways
- cv/bus-stops
- cv/damaged-footpaths
- cv/dumping-yards
- cv/exposed-wires
- cv/fallen-trees
- cv/flooded-streets
- cv/mosquito-breeding
- cv/open-manholes
- cv/overflowing-drains
- cv/park-maintenance
- cv/potholes
- cv/power-cuts
- cv/public-toilets
- cv/rainwater-on-roads
- cv/roadwork-dust
- cv/sewage-on-roads
- cv/stray-animals
- cv/streetlights
- cv/traffic-congestion
- cv/uncollected-garbage
- cv/water-leaks
- cv/water-shortage

## d/ – district landmarks (local general news only)
- d/adilabad · d/ap · d/ap-anakapalli · d/ap-anantapur · d/ap-annamayya · d/ap-asr · d/ap-bapatla · d/ap-chittoor · d/ap-eastgodavari · d/ap-eluru · d/ap-guntur · d/ap-kadapa · d/ap-kakinada · d/ap-konaseema · d/ap-krishna · d/ap-kurnool · d/ap-manyam · d/ap-markapuram · d/ap-nandyal · d/ap-nellore · d/ap-ntr · d/ap-palnadu · d/ap-polavaram · d/ap-prakasam · d/ap-sathyasai · d/ap-srikakulam · d/ap-tirupati · d/ap-visakhapatnam · d/ap-vizianagaram · d/ap-westgodavari · d/asifabad · d/bhadradri · d/bhupalpally · d/gadwal · d/hanumakonda · d/hyderabad · d/hyderabad-wide · d/jagtial · d/jangaon · d/kamareddy · d/karimnagar · d/khammam · d/mahabubabad · d/mahabubnagar · d/mancherial · d/medak · d/medchal · d/mulugu · d/nagarkurnool · d/nalgonda · d/narayanpet · d/nirmal · d/nizamabad · d/peddapalli · d/rangareddy · d/sangareddy · d/siddipet · d/sircilla · d/suryapet · d/tg · d/vikarabad · d/wanaparthy · d/warangal · d/yadadri

## w/ – world cities (world news datelined there)
- w/barcelona · w/beijing · w/cairo · w/cape-town · w/dubai · w/istanbul · w/lagos · w/london · w/moscow · w/new-york · w/paris · w/petra · w/rio-de-janeiro · w/rome · w/singapore · w/sydney · w/tokyo · w/venice
- Export / import (owner 17 Dec 2026, AI, Indian flag cropped out, automatic when the headline says export/import/port/shipment): sugar → e/sugar-port-1 … -6 (rotate) · rice → e/rice-export-port · edible/palm oil → e/edible-oil-port · wheat/grain → e/grain-export-port · bottled water → e/bottled-water-port · other trade → e/trade-port-goods. Never on crime/seizure/smuggling/death stories.
- OWNER RULE 17 Dec 2026 (evening): `pic: "logo"` = our standard banner. The app keeps an automatic picture for a logo story only when it is an exact match (official logos, leaders' licensed photos, party logos, Parliament/Assembly/Secretariat, named festivals and temples, court, named schemes s/, the export/import set, weather). Everything else shows the banner. Nigeria: only leaders' photos and official logos stay automatic.

## Line-art drawings when there is no exact picture (owner, 18 Dec 2026)
- A story with no exact photo/picture (pic "logo") now gets our own line-art drawing for its topic from `art/l/` (court, police, hospital, school, farm, rain, election, govt, money, train, bus, temple, candle, ambulance, fire, cyber, sports …). The topic comes from the headline first, then the section, then the summary (`artLineFor` in scenes.js).
- About 1 in 4 of these cards keeps the swipe2news logo banner, so readers don't see the logo on every card. `noart` stays the banner.
- These are our own vector drawings (not AI, not photos), labelled "చిత్రణ / Illustration / चित्रण". Never use them to suggest a real event photo.

- Nigeria (18 Dec 2026): same rule in ng/index.html (`lineNG`, English topic list incl. oil, naira, football, security shield); label "Illustration"; about 1 in 4 no-photo cards keep the banner.

## Official press photos (owner, 22 Dec 2026)
Policy level 2. Newsrooms add "pressimg"/"pressurl"/"pressby" from an official government press-release page; tools/press_photos.py (workflow "Official press photos") downloads only from the ALLOW list, crops 3:2 and sets the credit "<pressby> (press photo)". News websites and social reposts are never used, credit or no credit.
