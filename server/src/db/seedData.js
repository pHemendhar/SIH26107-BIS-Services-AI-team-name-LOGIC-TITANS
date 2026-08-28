/**
 * BIS Sahayak Seed Data
 * Authentic Indian Standards (IS Codes), Mock ISI/CRS Certifications, and Initial Users
 */

export const standardsSeed = [
  // 1. Electrical Safety & Appliances
  {
    is_number: 'IS 1293:2019',
    title: 'Plugs and Socket-Outlets of Rated Voltage up to and including 250 Volts and Rated Current up to and including 16 Amperes',
    category: 'Electrical Safety',
    description: 'Specifies requirements and safety criteria for domestic and commercial plugs and fixed or portable socket-outlets for AC systems with rated voltage up to 250V and current up to 16A.',
    scope: 'Covers construction, dimensions, pin configurations, insulation resistance, high voltage breakdown, temperature rise limits, mechanical endurance, and compulsory ISI marking under the Electrical Wires, Cables, Appliances and Accessories (Quality Control) Order.',
    year_of_issue: 2019
  },
  {
    is_number: 'IS 302 (Part 1):2008',
    title: 'Safety of Household and Similar Electrical Appliances - General Requirements',
    category: 'Electrical Safety',
    description: 'Deals with the general safety requirements of electrical appliances for household and similar purposes, their rated voltage being not more than 250 V for single-phase and 480 V for other appliances.',
    scope: 'Details testing for electrical shock hazards, thermal safety, moisture resistance, abnormal operation conditions, mechanical strength, and creepage distances.',
    year_of_issue: 2008
  },
  {
    is_number: 'IS 302 (Part 2/Sec 3):2007',
    title: 'Safety of Household and Similar Electrical Appliances: Electric Irons',
    category: 'Electrical Safety',
    description: 'Covers specific safety requirements for dry electric irons and steam electric irons intended for household and laundry use.',
    scope: 'Prescribes temperature limits on soleplates, thermostat cycles, water leakage prevention in steam chambers, drop testing, and earthing continuity requirements.',
    year_of_issue: 2007
  },
  {
    is_number: 'IS 694:2010',
    title: 'Polyvinyl Chloride (PVC) Insulated Cables for Working Voltages up to and including 1100 V',
    category: 'Electrical Safety',
    description: 'Standard for single-core and multi-core PVC insulated and sheathed cables used for electric power, lighting, and internal wiring in buildings.',
    scope: 'Defines copper/aluminum conductor purity, insulation thickness, spark test voltage, tensile strength of insulation before/after aging, and flame retardancy standards.',
    year_of_issue: 2010
  },
  {
    is_number: 'IS 16102 (Part 1):2012',
    title: 'Self-Ballasted LED Lamps for General Lighting Services - Safety Requirements',
    category: 'Electrical Safety',
    description: 'Specifies the safety and interchangeability requirements, together with the test methods and conditions, for self-ballasted LED-lamps for domestic and similar general lighting.',
    scope: 'Covers cap temperature rise, insulation resistance, fault condition durability, resistance to heat and fire, and protection against accidental electric shock.',
    year_of_issue: 2012
  },

  // 2. Food Safety & Drinking Water
  {
    is_number: 'IS 10500:2012',
    title: 'Drinking Water - Specification (Second Revision)',
    category: 'Food Safety',
    description: 'Prescribes the essential quality parameters and maximum permissible limits for drinking water supplied to citizens across municipal, packaged, and rural distribution systems.',
    scope: 'Specifies acceptable and permissible limits for organoleptic traits (pH, turbidity, TDS), chemical contaminants (nitrates, lead, arsenic, fluoride), microbiological pathogens (E. coli, coliform), and radiological characteristics.',
    year_of_issue: 2012
  },
  {
    is_number: 'IS 14543:2004',
    title: 'Packaged Drinking Water (Other than Packaged Natural Mineral Water) - Specification',
    category: 'Food Safety',
    description: 'Mandatory standard governing water derived from any source of potable water subjected to treatment like decantation, filtration, demineralization, and disinfection before packaging.',
    scope: 'Mandates strict microbiological testing, total dissolved solids limits (below 500 mg/L), freedom from pathogenic bacteria, shelf-life integrity, and compulsory ISI certification mark under Food Safety regulations.',
    year_of_issue: 2004
  },
  {
    is_number: 'IS 13428:2005',
    title: 'Packaged Natural Mineral Water - Specification',
    category: 'Food Safety',
    description: 'Sets quality requirements for water obtained directly from natural subterranean sources such as natural springs or artesian wells without modifying its basic mineral composition.',
    scope: 'Covers source hygiene verification, natural mineral constituent thresholds, microbiological sterility, packaging in food-grade PET/glass containers, and tamper-proof labeling.',
    year_of_issue: 2005
  },
  {
    is_number: 'IS 1165:2002',
    title: 'Milk-Powder - Specification (Fifth Revision)',
    category: 'Food Safety',
    description: 'Applies to whole milk powder and skimmed milk powder obtained by dehydration of standardized milk.',
    scope: 'Prescribes limits for moisture content (max 4.0%), milk fat percentage, titratable acidity, scorched particles, total bacterial count, and absence of coliforms/salmonella.',
    year_of_issue: 2002
  },
  {
    is_number: 'IS 15757:2007',
    title: 'Follow-Up Formula - Complementary Foods - Specification',
    category: 'Food Safety',
    description: 'Standard for nutrition formula designed for infants from the sixth month on and for young children to supplement breastfeeding.',
    scope: 'Defines protein content, linoleic acid, vitamin and mineral fortifiers, microbiological safety, absence of harmful heavy metals, and restrictions on artificial sweetening agents.',
    year_of_issue: 2007
  },

  // 3. Construction Materials & Civil Engineering
  {
    is_number: 'IS 456:2000',
    title: 'Plain and Reinforced Concrete - Code of Practice (Fourth Revision)',
    category: 'Construction Materials',
    description: 'The foundational Indian structural engineering code for design and construction of plain and reinforced cement concrete structures.',
    scope: 'Covers concrete mix design principles (M20 to M80), water-cement ratio, durability requirements in aggressive environments, shear reinforcement, deflection control, and limit state design methodology.',
    year_of_issue: 2000
  },
  {
    is_number: 'IS 1786:2008',
    title: 'High Strength Deformed Steel Bars and Wires for Concrete Reinforcement',
    category: 'Construction Materials',
    description: 'Specifies chemical and mechanical requirements for thermo-mechanically treated (TMT) and cold-twisted deformed steel bars (Fe 415, Fe 500, Fe 550, Fe 600) for structural reinforcement.',
    scope: 'Prescribes carbon equivalent limits, minimum 0.2% proof stress, ultimate tensile strength, bend and rebend tests, elongation percentage, and mandatory heat numbering/ISI roll embossing.',
    year_of_issue: 2008
  },
  {
    is_number: 'IS 269:2015',
    title: 'Ordinary Portland Cement - Specification (Sixth Revision)',
    category: 'Construction Materials',
    description: 'Comprehensive standard covering 33 grade, 43 grade, and 53 grade Ordinary Portland Cement manufactured by pulverizing clinker.',
    scope: 'Sets chemical limits (loss on ignition, insoluble residue, lime saturation factor) and physical parameters (fineness, initial and final setting times, soundness via Le-Chatelier, compressive strengths at 3, 7, and 28 days).',
    year_of_issue: 2015
  },
  {
    is_number: 'IS 1893 (Part 1):2016',
    title: 'Criteria for Earthquake Resistant Design of Structures - General Provisions and Buildings',
    category: 'Construction Materials',
    description: 'Indian seismic code defining seismic zones (Zone II to Zone V), response spectra, and seismic force calculation criteria for building structures.',
    scope: 'Details dynamic analysis procedures, base shear formula, importance factors, response reduction factors (R), ductility requirements, and soft-storey mitigation.',
    year_of_issue: 2016
  },
  {
    is_number: 'IS 383:2016',
    title: 'Coarse and Fine Aggregate for Concrete - Specification (Third Revision)',
    category: 'Construction Materials',
    description: 'Covers natural, manufactured, and recycled coarse and fine aggregates utilized in concrete production across India.',
    scope: 'Prescribes grading zones, crushing value, impact value, abrasion resistance (Los Angeles test), flakiness and elongation indices, and alkali-aggregate reactivity tests.',
    year_of_issue: 2016
  },

  // 4. Toy Safety (Compulsory Certification)
  {
    is_number: 'IS 9873 (Part 1):2019',
    title: 'Safety of Toys - Part 1: Safety Aspects Related to Mechanical and Physical Properties',
    category: 'Toys',
    description: 'Applies to all toys intended for use by children under 14 years of age, setting mechanical integrity criteria to prevent choking, sharp edge cuts, and pinching.',
    scope: 'Details small parts drop cylinder test for under 3 years, sharp edges/points testing, expanding materials, projectile kinetic energy caps, tension/torque test for attached parts, and mandatory ISI mark under Toys (Quality Control) Order.',
    year_of_issue: 2019
  },
  {
    is_number: 'IS 9873 (Part 2):2017',
    title: 'Safety of Toys - Part 2: Flammability',
    category: 'Toys',
    description: 'Specifies the categories of flammable materials that are prohibited in all toys, and requirements concerning flammability of certain toys when exposed to minor sources of ignition.',
    scope: 'Tests toys worn on head (beards, wigs, masks), toy disguise costumes, toys intended to be entered by a child (play tents), and soft-filled toys.',
    year_of_issue: 2017
  },
  {
    is_number: 'IS 9873 (Part 3):2020',
    title: 'Safety of Toys - Part 3: Migration of Certain Elements',
    category: 'Toys',
    description: 'Specifies maximum permissible limits for the bioavailability and migration of toxic elements from toy materials.',
    scope: 'Sets mg/kg limits for Antimony (60 mg/kg), Arsenic (25 mg/kg), Barium (1000 mg/kg), Cadmium (75 mg/kg), Chromium (60 mg/kg), Lead (90 mg/kg), Mercury (60 mg/kg), and Selenium (500 mg/kg).',
    year_of_issue: 2020
  },
  {
    is_number: 'IS 15644:2006',
    title: 'Safety of Electric Toys',
    category: 'Toys',
    description: 'Specifies safety requirements for toys having at least one function dependent on electricity (battery operated or transformer powered).',
    scope: 'Covers maximum supply voltage (24V), heating and abnormal operation limits, electric strength, moisture resistance, radiation/lasers in toys, and battery compartment screw-locking requirements.',
    year_of_issue: 2006
  },

  // 5. Textiles & Protective Equipment
  {
    is_number: 'IS 2925:1984',
    title: 'Specification for Industrial Safety Helmets',
    category: 'Textiles',
    description: 'Covers physical and performance requirements for helmets worn by industrial workers, construction workers, and mining personnel for head protection against impact and falling objects.',
    scope: 'Specifies shock absorption test (force transmission < 5.0 kN), penetration resistance against a 3kg steel drop conical striker, flammability, electrical insulation (up to 2000V), and chin strap retention.',
    year_of_issue: 1984
  },
  {
    is_number: 'IS 9473:2002',
    title: 'Respiratory Protective Devices - Filtering Half Masks to Protect Against Particles',
    category: 'Textiles',
    description: 'Specifies minimum requirements for filtering half masks (FFP1, FFP2, FFP3 particulate respirators) used as respiratory protective devices.',
    scope: 'Prescribes total inward leakage criteria, breathing resistance limits during inhalation and exhalation, penetration of filter material using sodium chloride and paraffin oil aerosols, and practical performance tests.',
    year_of_issue: 2002
  },
  {
    is_number: 'IS 15298 (Part 2):2016',
    title: 'Personal Protective Equipment - Part 2: Safety Footwear',
    category: 'Textiles',
    description: 'Specifies basic and additional (optional) requirements for safety footwear used for commercial and industrial trades.',
    scope: 'Mandates 200 Joules impact resistance for toe caps, 15 kN compression resistance, slip resistance on ceramic tile/steel floors, upper leather tear strength, and sole abrasion resistance.',
    year_of_issue: 2016
  },
  {
    is_number: 'IS 17266:2019',
    title: 'Textiles - Polyester Spun Yarn for Technical Textiles - Specification',
    category: 'Textiles',
    description: 'Sets requirements for 100% polyester spun yarn utilized in geotextiles, industrial conveyor fabrics, and agricultural mesh.',
    scope: 'Defines single yarn strength, elongation at break, coefficient of variation in mass, unevenness (U%), imperfections per 1000m, and color fastness standards.',
    year_of_issue: 2019
  },

  // 6. Electronics & IT Equipment (CRS Scheme)
  {
    is_number: 'IS 13252 (Part 1):2010',
    title: 'Information Technology Equipment - Safety - Part 1: General Requirements',
    category: 'Electronics',
    description: 'Mandatory standard under the Compulsory Registration Scheme (CRS) for computers, laptops, power adapters, POS terminals, and servers.',
    scope: 'Specifies electrical insulation, creepage distances, touch current limits, thermal classification, mechanical stability, resistance to fire (V-0, V-1 plastic housings), and acoustic noise protection.',
    year_of_issue: 2010
  },
  {
    is_number: 'IS 16046 (Part 1):2018',
    title: 'Secondary Cells and Batteries Containing Alkaline or Other Non-Acid Electrolytes (Nickel Systems)',
    category: 'Electronics',
    description: 'Safety requirements for portable sealed secondary nickel cells and for batteries made from them, for use in portable electronic applications.',
    scope: 'Covers continuous charging, external short circuit testing, free fall impact, thermal abuse (130°C oven test), crushing resistance, and overcharge safety mechanisms.',
    year_of_issue: 2018
  },
  {
    is_number: 'IS 16046 (Part 2):2018',
    title: 'Secondary Cells and Batteries Containing Alkaline or Other Non-Acid Electrolytes: Lithium Systems',
    category: 'Electronics',
    description: 'Crucial standard for Lithium-ion and Lithium-polymer rechargeable cells and battery packs used in smartphones, power banks, tablets, and laptops.',
    scope: 'Mandates rigorous testing for altitude simulation, thermal cycling (-40°C to +75°C), vibration, external short circuit at 55°C, heavy mechanical shock, forced internal short-circuit, and overvoltage charging control.',
    year_of_issue: 2018
  },
  {
    is_number: 'IS 616:2017',
    title: 'Audio, Video and Similar Electronic Apparatus - Safety Requirements',
    category: 'Electronics',
    description: 'Applies to electronic apparatus designed to be fed from mains or batteries, including Smart TVs, sound bars, amplifiers, and monitors.',
    scope: 'Prescribes laser safety limits, radiation emissions, temperature limits during normal and fault conditions, shock protection against live terminals, and high voltage surge withstand.',
    year_of_issue: 2017
  },

  // 7. Automotive & Energy Systems
  {
    is_number: 'IS 4151:2020',
    title: 'Protective Helmets for Two-Wheeler Riders - Specification (Fourth Revision)',
    category: 'Automobile',
    description: 'Standard for motorcycle and scooter helmets protecting riders from head trauma during vehicular crashes.',
    scope: 'Prescribes maximum helmet weight (1.2 kg limit), impact absorption testing under high temperature, low temperature, and water immersion conditions, retention system dynamic elongation, and peripheral vision angle (>105°).',
    year_of_issue: 2020
  },
  {
    is_number: 'IS 15638:2006',
    title: 'Cylinder Valves for Compressed Natural Gas (CNG) Fuel Cylinders for Automotive Applications',
    category: 'Automobile',
    description: 'Specifies requirements for high pressure manual and automatic shut-off cylinder valves used in onboard CNG vehicle cylinders.',
    scope: 'Covers hydraulic proof pressure test (30 MPa), burst test (>60 MPa), sulfur dioxide corrosion exposure, thermal pressure relief device (PRD) activation at 110°C, and 20,000 cycle endurance testing.',
    year_of_issue: 2006
  },
  {
    is_number: 'IS 14286:2010',
    title: 'Crystalline Silicon Terrestrial Photovoltaic (PV) Modules - Design Qualification and Type Approval',
    category: 'Renewable Energy',
    description: 'Specifies requirements for the design qualification and type approval of terrestrial solar PV modules suitable for long-term operation in open-air climates.',
    scope: 'Includes outdoor exposure testing, hot-spot endurance, UV preconditioning, damp-heat testing (85°C at 85% RH for 1000 hours), hail impact test with 25mm ice balls, and mechanical load test up to 2400 Pa.',
    year_of_issue: 2010
  }
];

export const certificationsSeed = [
  {
    license_number: 'CM/L-8400123456',
    company_name: 'Havells India Limited',
    product: 'Plugs and Socket Outlets (16A, 250V)',
    standard_is_number: 'IS 1293:2019',
    status: 'Active',
    valid_from: '2023-01-15',
    valid_until: '2027-01-14'
  },
  {
    license_number: 'CM/L-7200984512',
    company_name: 'Tata Steel BSL Limited',
    product: 'High Strength Deformed TMT Steel Bars (Fe 500D)',
    standard_is_number: 'IS 1786:2008',
    status: 'Active',
    valid_from: '2021-06-01',
    valid_until: '2026-05-31'
  },
  {
    license_number: 'CM/L-6300451289',
    company_name: 'Bisleri International Pvt. Ltd.',
    product: 'Packaged Drinking Water (20L Jar & 1L Bottles)',
    standard_is_number: 'IS 14543:2004',
    status: 'Active',
    valid_from: '2022-03-10',
    valid_until: '2026-03-09'
  },
  {
    license_number: 'CM/L-5100789012',
    company_name: 'UltraTech Cement Limited',
    product: 'Ordinary Portland Cement (53 Grade)',
    standard_is_number: 'IS 269:2015',
    status: 'Active',
    valid_from: '2020-11-20',
    valid_until: '2025-11-19'
  },
  {
    license_number: 'CM/L-4400128974',
    company_name: 'Funskool India Limited',
    product: 'Non-Electric Educational Plastic Toys',
    standard_is_number: 'IS 9873 (Part 1):2019',
    status: 'Active',
    valid_from: '2023-08-01',
    valid_until: '2027-07-31'
  },
  {
    license_number: 'CM/L-3900654321',
    company_name: 'Steelbird Hi-Tech India Pvt. Ltd.',
    product: 'Two-Wheeler Full Face Protective Helmets',
    standard_is_number: 'IS 4151:2020',
    status: 'Active',
    valid_from: '2022-09-15',
    valid_until: '2026-09-14'
  },
  {
    license_number: 'CM/L-2800456123',
    company_name: 'Polycab India Limited',
    product: 'PVC Insulated Copper Industrial Flexible Cables',
    standard_is_number: 'IS 694:2010',
    status: 'Active',
    valid_from: '2021-04-12',
    valid_until: '2025-04-11'
  },
  {
    license_number: 'CM/L-1900347890',
    company_name: 'Philips Lighting India (Signify)',
    product: 'Self-Ballasted LED Bulbs (9W, 12W, B22)',
    standard_is_number: 'IS 16102 (Part 1):2012',
    status: 'Active',
    valid_from: '2023-05-01',
    valid_until: '2027-04-30'
  },
  {
    license_number: 'CM/L-9100223344',
    company_name: 'Karam Safety Pvt. Ltd.',
    product: 'Industrial Safety Helmets & Harnesses',
    standard_is_number: 'IS 2925:1984',
    status: 'Active',
    valid_from: '2022-02-18',
    valid_until: '2026-02-17'
  },
  {
    license_number: 'CM/L-8100556677',
    company_name: 'Venus Safety & Health Pvt. Ltd.',
    product: 'Particulate Filtering FFP2 Respirator Masks',
    standard_is_number: 'IS 9473:2002',
    status: 'Active',
    valid_from: '2021-08-10',
    valid_until: '2025-08-09'
  },
  {
    license_number: 'CM/L-1100998877',
    company_name: 'Apex Polymer Components Ltd.',
    product: 'Plugs and Socket Outlets (Standard Molded)',
    standard_is_number: 'IS 1293:2019',
    status: 'Expired',
    valid_from: '2019-01-01',
    valid_until: '2023-01-01'
  },
  {
    license_number: 'CM/L-9900887766',
    company_name: 'Shree Balaji Beverages Ltd.',
    product: 'Packaged Drinking Water (200ml Pouches)',
    standard_is_number: 'IS 14543:2004',
    status: 'Suspended',
    valid_from: '2020-04-01',
    valid_until: '2024-04-01'
  },
  {
    license_number: 'CRS-2023-004581',
    company_name: 'Samsung India Electronics Pvt. Ltd.',
    product: 'Rechargeable Li-Ion Polymer Battery Packs',
    standard_is_number: 'IS 16046 (Part 2):2018',
    status: 'Active',
    valid_from: '2023-10-01',
    valid_until: '2027-09-30'
  },
  {
    license_number: 'CRS-2022-008912',
    company_name: 'Dell International Services India',
    product: 'Enterprise Server & Notebook Computers',
    standard_is_number: 'IS 13252 (Part 1):2010',
    status: 'Active',
    valid_from: '2022-11-15',
    valid_until: '2026-11-14'
  }
];

export const usersSeed = [
  {
    name: 'BIS Administrator',
    email: 'admin@bis.gov.in',
    password: 'AdminPassword@123',
    role: 'admin'
  },
  {
    name: 'Tata Steel Manufacturing Ltd.',
    email: 'manufacturer@tata.com',
    password: 'Manufacturer@123',
    role: 'manufacturer'
  },
  {
    name: 'Priya Sharma (Citizen)',
    email: 'citizen@example.com',
    password: 'Citizen@123',
    role: 'public'
  }
];
