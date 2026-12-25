---
title: About
description: Licensed Professional Engineer with 7+ years in power systems, covering EMT simulations, protection, transmission and distribution planning, and software tools.
photo: ../assets/profile/linkedin.jpeg
photoAlt: Portrait of Abinash Chaudhary
---

I am a licensed Professional Engineer (PE) with over seven years of experience in power systems engineering, passionate about electromagnetic phenomena, power system dynamics, and grid analysis. My experience spans electromagnetic transient (EMT) simulations, protection and control, and transmission and distribution planning. I am experienced in working with NERC standards and the requirements and practices of Independent System Operators (ISOs) and Regional Transmission Organizations (RTOs) across North America.

In the age of AI, I'm trying to create a space where humans can learn and grow in knowledge. Feel free to reach out if you feel like collaborating!

I also keep a small collection of [Sanskrit verses and temples](/sanskrit/).

<details>
<summary><h2>Highlights</h2></summary>

- 7+ years of experience.
- Licensed Professional Engineer (PE) in Illinois.
- Skilled in PSCAD, PSS®E, Aspen OneLiner, PowerGEM TARA, CYME, Synergi, Milsoft WindMil, SKM, EasyPower, ETAP, and PSS®CAPE.
- Skilled in developing tools with Rust, Python, and VBA; good knowledge of C, C++, JavaScript, HTML, CSS, and Tailwind CSS.
- Completed 500+ studies, including DER interconnections, reliability, non-wires alternatives, electrification impact, protection and coordination, black start, transient, stability, voltage optimization, distribution automation, FLISR, enhanced lateral protection, grounding, long- and short-term planning, estimation, and scoping studies at both transmission and distribution levels.
- Served utilities including Central Maine Power, Versant Power, NYSEG, United Illuminating, National Grid New York, National Grid Massachusetts, Orange and Rockland, Consolidated Edison, Commonwealth Edison, Ameren Illinois, Ameren Missouri, Georgia Power, Arizona Public Service, and Northern California Power Agency.
- Served renewable energy developers including AES Clean Energy, BrightNight Power, and Geronimo Solar.
- Performed transmission planning studies for clients under NYISO, ISO-NE, MISO, PJM, CAISO, and SPP.

</details>

<details>
<summary><h2>Studies and software</h2></summary>

I have conducted power system studies using industry-standard tools, including PSCAD, PSS®E, PowerWorld, PowerGem TARA, ASPEN OneLiner, CYME, Synergi, and Milsoft WindMil, and have experience developing power system models in RSCAD.

Beyond power systems studies, I combine engineering expertise with software development to build custom tools, automate analyses, and streamline engineering workflows. I am proficient in Rust, C, C++, Python, and JavaScript, and enjoy applying computational methods and software solutions to complex engineering challenges.

</details>

<details>
<summary><h2>Tools I built</h2></summary>

### Data Maintenance Tool

Developed a tool to read AMI data and compare it with the CYME model. When data does not match, the tool corrects load capacity and customer counts in the model. It saves about eight hours of manually reviewing AMI tools and spot loads and is currently used for *confidential utility* studies.

### EOL Tool

Developed a tool that analyzes feeders and identifies end-of-line (EOL) meters used in voltage optimization studies to find electrically distant points across laterals. Work that previously took at least four hours now takes a few minutes. The tool identifies EOL meters using electrical distance and overall feeder impedance, evaluating short-circuit levels and low-voltage points. It is used for *confidential utility's* voltage optimization studies.

### DER Analysis Tools

Developed a DER analysis tool to perform load-flow analysis of voltage, thermal, and voltage-change impacts across possible on/off scenarios for DERs on provided feeders. It processes multiple feeders, automating initial analysis and reporting across cases, DERs, and load interconnection points. The tool reduced 16–24 hours of analysis and reporting to minutes. Developed for *confidential utility's* DER studies, it is now used by utilities whose primary analysis tool is CYME.

### Contingency Translator and Analyzer

Developed a tool to convert contingency files to PTI contingency format and PSS®E-supported Python commands. It performs load flow and detects abnormalities during contingency scenarios, including load or generation islanding, under- and overvoltage, and thermal overloads. This removes the need to apply contingencies manually and helps convert custom contingency databases to a more standard format. Developed for *confidential utility* DER interconnection studies, it is applicable to many types of contingency analysis and reduces hours of analysis and reporting to minutes.

### Contingency Analyzer

Developed a VBA-based tool to simplify reporting and filtering of results from contingency analysis using PSS®E and TARA. It processes N-1 and N-1-1 results, highlights violations against *confidential utility* planning criteria, retrieves previously applied mitigations from the master database, and produces sections of a Word report. It reduced at least 8–16 hours of analysis and reporting to minutes.

### Unified Distribution Planning Tool

Developed a tool to unify distribution planning workflows. Users define a sequence of commands and custom reports to run after each event. It combines Rust for iterative, computation-intensive tasks with Python and CymPy, and can run distribution planning studies, test and optimize mitigations and corrective actions, and produce custom reports after each event.

### Model Scrubber

Developed for *confidential utility*, this tool retrieves data from sources including GIS, AMI, area planning sheets, relay databases, and other equipment databases. It validates data across sources and determines ratings, settings, and locations by applying source priorities and *confidential utility* planning criteria. The results are stored in a single database and used to update CYME models so they consistently represent field information. I led the effort in collaboration with _confidential utility_’s Integrated Planning and Automation team. *The utility* runs the tool monthly to maintain model health.

### GIS Mapper

Integration of planning models with GIS data supports collaboration and information exchange between planning, design, and field teams. Developed by the K&A team, the GIS Mapper converts planning models into GIS-compatible formats such as KML and KMZ.

The tool consolidates the planning model and proposed changes into an intermediate file, then exports a KML or KMZ containing relevant updates, details, and comments. This helps downstream engineering teams work independently and reduces reliance on the planning team.

The intermediate file can also be modified directly to incorporate updates, minimizing back-and-forth between planning and design teams and improving workflow efficiency.

</details>

<details>
<summary><h2>Leadership</h2></summary>

- Led and mentored supervisors overseeing interconnection, reliability, protection, and planning studies.
- Oversee a group of 50 engineers working across multiple clients in a highly dynamic environment.
- Participate in and provide subject matter expertise on critical aspects of the planning and studies department.

</details>

<details>
<summary><h2>Business development</h2></summary>

- Successfully led proposal and bid efforts to secure large- and small-scale projects for the team. Contributed to technical and commercial sections, participated in bid calls, and coordinated go/no-go decisions with the team.
- Presented capabilities and answered questions for prospective utility and developer clients.
- Established relationships with utilities and expanded into new workstreams by demonstrating technical capabilities and successful delivery, earning client trust.

</details>

<details>
<summary><h2>Education</h2></summary>

I hold a Master of Science in Electrical Engineering (MSEE), specializing in power systems, from the University of Houston, and a bachelor’s degree in Electrical Engineering from Pulchowk Campus, Institute of Engineering, Tribhuvan University, Nepal.

</details>
