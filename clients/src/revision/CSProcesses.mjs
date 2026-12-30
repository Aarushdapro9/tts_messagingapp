// User-supplied process notes and flashcards; answers are not official mark schemes.
export const PROCESS_NOTES = [
  {
    "id": 1,
    "title": "How is a webpage retrieved using DNS?",
    "meta": "Internet · High priority",
    "steps": [
      "Enter a URL in the browser; the browser requests the domain's IP address from a DNS resolver.",
      "The resolver looks for the corresponding IP address; if unavailable, it queries other DNS servers.",
      "The IP address is returned to the browser.",
      "The browser connects to the web server at that IP address and sends an HTTP(S) request for the resource.",
      "The server responds with webpage data (e.g. HTML).",
      "The browser interprets/renders the HTML and displays the page."
    ],
    "avoid": "DNS resolves names; the web server supplies the page. DNS does not download HTML."
  },
  {
    "id": 2,
    "title": "How does the fetch–decode–execute cycle work?",
    "meta": "Architecture · High priority",
    "steps": [
      "PC holds the address of the next instruction; copy it into MAR.",
      "MAR sends the address on the address bus; CU sends a memory-read signal on the control bus.",
      "RAM returns the instruction via the data bus into MDR.",
      "Copy MDR into CIR; increment PC to point to the next instruction (can occur during fetch).",
      "CU decodes the instruction in CIR using the instruction set.",
      "CU issues control signals to execute it; ALU performs arithmetic/logic if needed, with results stored in ACC or another appropriate destination.",
      "Repeat the cycle; a branch may change PC."
    ],
    "avoid": "MAR stores an address, MDR stores data/instructions; CIR stores current instruction. Do not say every instruction uses ALU."
  },
  {
    "id": 3,
    "title": "How does supervised machine learning train a model?",
    "meta": "AI · High priority",
    "steps": [
      "Collect relevant training examples and their correct labels/targets.",
      "Feed examples into the model to generate predictions.",
      "Compare predictions with expected outputs to calculate errors.",
      "Adjust model parameters to reduce error; repeat across examples.",
      "Evaluate with separate, unseen data.",
      "Use the trained model to predict or classify new input; it may be updated with further training."
    ],
    "avoid": "Labelled examples apply to supervised learning, not all AI. A deployed model does not necessarily learn from every interaction."
  },
  {
    "id": 4,
    "title": "How does machine learning improve a robot or game opponent?",
    "meta": "AI · High priority",
    "steps": [
      "Collect data from prior actions and outcomes.",
      "Analyse the data to find useful patterns and relationships.",
      "Use these patterns to predict outcomes or choose actions.",
      "Adapt the model or decision process based on experience/training.",
      "Apply improved decisions to future situations, reducing errors or improving efficiency."
    ],
    "avoid": "Relate each step to the scenario: e.g. learn obstacles and choose a safer route."
  },
  {
    "id": 5,
    "title": "How does an expert system produce a diagnosis or recommendation?",
    "meta": "AI · High priority",
    "steps": [
      "A user enters symptoms/facts through the user interface.",
      "The inference engine examines the responses and may request additional information.",
      "It uses rules from the rule base with facts in the knowledge base.",
      "It derives a conclusion or recommended action.",
      "The user interface presents the result; an explanation facility may show how it was obtained."
    ],
    "avoid": "Rule base = decision rules; knowledge base = facts; inference engine applies rules."
  },
  {
    "id": 6,
    "title": "How does a sensor-controlled system operate?",
    "meta": "Automated systems · High priority",
    "steps": [
      "A sensor measures a physical quantity (e.g. temperature).",
      "If analogue, an ADC converts the reading to digital form.",
      "A microprocessor receives the reading and compares it with a stored threshold/range.",
      "If the condition is met, the processor sends a signal to an actuator (e.g. switch on fan).",
      "Otherwise, it sends the alternative signal or takes no action as appropriate.",
      "Sensors continue taking measurements; the feedback cycle repeats."
    ],
    "avoid": "Name the specific sensor, threshold, actuator and action in the question."
  },
  {
    "id": 7,
    "title": "How does packet switching transmit a file?",
    "meta": "Transmission · High priority",
    "steps": [
      "Split the data into packets.",
      "Attach a header containing source and destination addresses and a sequence number; include payload and trailer/error-checking information as applicable.",
      "Routers inspect destination addresses and forward packets, potentially via different paths.",
      "Packets may arrive out of order.",
      "The receiving device checks and reorders them using sequence numbers; missing/corrupt packets can be retransmitted by a reliable protocol.",
      "Reassemble the original data."
    ],
    "avoid": "Not every packet takes the same path; retransmission is not guaranteed by IP alone."
  },
  {
    "id": 8,
    "title": "How does a parity check detect errors?",
    "meta": "Transmission · High priority",
    "steps": [
      "Agree on odd or even parity.",
      "Count the 1 bits in the data unit.",
      "Set the parity bit to make the total number of 1s match the agreed parity.",
      "Transmit the data with parity bit.",
      "Receiver recounts the 1s; wrong parity indicates an error."
    ],
    "avoid": "An even number of flipped bits may go undetected; correct parity is not proof of accuracy."
  },
  {
    "id": 9,
    "title": "How does a checksum work?",
    "meta": "Transmission · High priority",
    "steps": [
      "Sender uses an agreed algorithm to calculate a checksum from the original data.",
      "Send data and checksum together.",
      "Receiver calculates a new checksum using the same algorithm on received data.",
      "Compare the two values.",
      "If they differ, an error is detected and retransmission can be requested."
    ],
    "avoid": "Do not confuse a checksum (block of data) with a check digit (data entry identifier)."
  },
  {
    "id": 10,
    "title": "How does an echo check work?",
    "meta": "Transmission · High priority",
    "steps": [
      "Sender transmits data.",
      "Receiver sends a copy of the received data back.",
      "Sender compares the echoed copy to the original.",
      "A mismatch indicates an error; resend if required."
    ],
    "avoid": "An echo check may miss errors that cancel out during the outward and return journeys."
  },
  {
    "id": 11,
    "title": "How does automatic repeat request (ARQ) work?",
    "meta": "Transmission · High priority",
    "steps": [
      "Sender transmits data and starts a timer.",
      "Receiver checks for transmission errors.",
      "If no error is detected, return a positive acknowledgement (ACK).",
      "If an error is detected, a negative acknowledgement (NAK) may be sent.",
      "If NAK arrives or no ACK arrives before timeout, sender retransmits.",
      "Repeat until successfully acknowledged or retry limit is reached."
    ],
    "avoid": "ARQ is the retransmission mechanism; it relies on an error-detection method."
  },
  {
    "id": 12,
    "title": "How is a check digit used to validate data entry?",
    "meta": "Transmission · High priority",
    "steps": [
      "Apply a predefined calculation to the identifier's original digits.",
      "Append the resulting check digit.",
      "When the identifier is entered, recalculate the expected check digit from its other digits.",
      "Compare with the entered check digit.",
      "Reject or flag a mismatch."
    ],
    "avoid": "A valid check digit does not guarantee the identifier exists."
  },
  {
    "id": 13,
    "title": "How does USB transmit data?",
    "meta": "Transmission · Medium priority",
    "steps": [
      "Connect a device to the USB port.",
      "The host detects and identifies the device and configures it using a suitable driver.",
      "Digital data is transferred serially via the USB interface using its protocol.",
      "The interface may provide power to the device as well as data."
    ],
    "avoid": "USB is serial; plug-and-play may still need a driver."
  },
  {
    "id": 14,
    "title": "How does symmetric encryption work?",
    "meta": "Security · High priority",
    "steps": [
      "Sender starts with plaintext.",
      "An encryption algorithm uses a shared secret key to transform it into ciphertext.",
      "Ciphertext is transmitted or stored.",
      "The authorised recipient uses the same secret key with the decryption algorithm to recover plaintext."
    ],
    "avoid": "Both parties must securely obtain the shared key."
  },
  {
    "id": 15,
    "title": "How does asymmetric encryption provide confidentiality?",
    "meta": "Security · High priority",
    "steps": [
      "Recipient generates a public/private key pair.",
      "Recipient makes the public key available and keeps the private key secret.",
      "Sender encrypts the message using recipient's public key.",
      "Recipient receives ciphertext and decrypts it using their private key."
    ],
    "avoid": "For confidentiality use recipient's public key; not sender's private key."
  },
  {
    "id": 16,
    "title": "How does HTTPS/SSL/TLS protect data between browser and server?",
    "meta": "Security · High priority",
    "steps": [
      "Browser requests a secure connection.",
      "Server supplies its digital certificate containing public-key information.",
      "Browser checks certificate validity and server identity.",
      "The TLS handshake establishes shared session keys securely.",
      "Data exchanged over the connection is encrypted and integrity-protected."
    ],
    "avoid": "Modern HTTPS uses TLS; SSL is older syllabus terminology. A padlock does not guarantee a trustworthy website."
  },
  {
    "id": 17,
    "title": "How are cookies used to recognise a user?",
    "meta": "Internet · Medium priority",
    "steps": [
      "A website sends a small piece of data to the browser.",
      "Browser stores the cookie (session or persistent).",
      "On later matching requests, browser sends the cookie back.",
      "Server uses its value, such as a session ID, to recognise the session or retrieve preferences."
    ],
    "avoid": "Cookies are not programs; session cookies generally expire at session end."
  },
  {
    "id": 18,
    "title": "How does a firewall control network traffic?",
    "meta": "Security · Medium priority",
    "steps": [
      "Inspect incoming/outgoing network traffic.",
      "Compare traffic against configured rules, e.g. addresses or ports.",
      "Allow traffic that meets the rules and block disallowed traffic.",
      "Optionally log events for review."
    ],
    "avoid": "A firewall is not a guarantee against malware or phishing."
  },
  {
    "id": 19,
    "title": "How does a proxy server handle a web request?",
    "meta": "Security · Medium priority",
    "steps": [
      "Client sends a request to the proxy.",
      "Proxy checks access rules and may serve a cached response.",
      "If permitted and not cached, proxy forwards the request to the destination.",
      "Destination returns the response to proxy.",
      "Proxy returns it to client, optionally caching content."
    ],
    "avoid": "A proxy acts as an intermediary; it can filter but is not the same as DNS."
  },
  {
    "id": 20,
    "title": "How does two-step verification work?",
    "meta": "Security · Medium priority",
    "steps": [
      "User provides initial login credentials.",
      "System verifies them.",
      "System requests another verification step, e.g. a time-limited code.",
      "It checks the second response.",
      "Access is granted only when required checks succeed."
    ],
    "avoid": "Two-factor specifically uses two different factor types; two passwords are not two factors."
  },
  {
    "id": 21,
    "title": "How does anti-malware software identify and deal with malware?",
    "meta": "Security · Medium priority",
    "steps": [
      "Scan files and processes.",
      "Compare against known signatures and/or analyse suspicious behaviour.",
      "Flag detected threats.",
      "Quarantine or remove the affected files according to settings.",
      "Update detection information regularly."
    ],
    "avoid": "Not every threat is detected; updates improve coverage."
  },
  {
    "id": 22,
    "title": "How does the CPU handle an interrupt?",
    "meta": "Software · High priority",
    "steps": [
      "A hardware or software event generates an interrupt signal.",
      "CPU checks for pending interrupts and their priority, normally after finishing the current instruction.",
      "Save the current execution state, e.g. PC and registers.",
      "Run the appropriate interrupt service routine (ISR).",
      "Restore the saved state after servicing.",
      "Resume the interrupted program if appropriate."
    ],
    "avoid": "Interrupt is not a permanent termination of the program; ISR handles the event."
  },
  {
    "id": 23,
    "title": "How does virtual memory work?",
    "meta": "Software · High priority",
    "steps": [
      "When RAM capacity is insufficient, the OS uses reserved secondary storage as virtual memory.",
      "Less-needed memory pages can be moved from RAM to secondary storage.",
      "If a required page is absent from RAM, the OS retrieves it.",
      "Other pages may be moved out to make space.",
      "The CPU can then access the page in RAM; frequent page transfers slow performance."
    ],
    "avoid": "CPU does not execute directly from the virtual-memory area on disk."
  },
  {
    "id": 24,
    "title": "How does a computer boot?",
    "meta": "Software · Medium priority",
    "steps": [
      "Power on; CPU begins executing firmware instructions.",
      "Firmware initialises/checks hardware and locates a bootable device.",
      "Bootloader loads the operating system into RAM.",
      "Operating system takes control, loads drivers and provides services for applications."
    ],
    "avoid": "Firmware is non-volatile; OS is loaded into RAM, not ROM."
  },
  {
    "id": 25,
    "title": "How does a compiler translate a program?",
    "meta": "Software · Medium priority",
    "steps": [
      "Read the complete high-level source code.",
      "Analyse it and detect compilation errors.",
      "Report errors for correction; if successful, produce translated machine/object code or an executable.",
      "Run the compiled program without translating the same source each time."
    ],
    "avoid": "Executing successfully compiled code does not prove the logic is correct."
  },
  {
    "id": 26,
    "title": "How does an interpreter execute a program?",
    "meta": "Software · Medium priority",
    "steps": [
      "Read a statement from the source program.",
      "Translate and execute it.",
      "Proceed to the next statement.",
      "If an error occurs during interpretation, stop/report it as appropriate.",
      "Repeat until the program ends."
    ],
    "avoid": "Exam model: line by line; no separate standalone executable is required."
  },
  {
    "id": 27,
    "title": "How does a hard disk drive read/write data?",
    "meta": "Storage · Medium priority",
    "steps": [
      "Platters rotate on a spindle; tracks are divided into sectors.",
      "A moving read/write head positions above the required area.",
      "Writing changes magnetic orientation using an electromagnetic head.",
      "Reading detects magnetic states and converts them to binary data."
    ],
    "avoid": "The head does not normally touch the platter."
  },
  {
    "id": 28,
    "title": "How does optical storage read/write data?",
    "meta": "Storage · Medium priority",
    "steps": [
      "Optical disc rotates.",
      "A laser tracks the recorded spiral.",
      "Differences in reflection at pits/lands or recorded marks are detected by a sensor and interpreted as data.",
      "On writable media, a laser changes the recording layer to create marks."
    ],
    "avoid": "Do not claim every pit is a 0 and every land a 1; transitions encode data."
  },
  {
    "id": 29,
    "title": "How does solid-state flash storage work?",
    "meta": "Storage · Medium priority",
    "steps": [
      "Data is stored in cells made from transistors, often floating-gate or charge-trap NAND flash.",
      "Electrical signals trap or remove charge when writing/erasing.",
      "Reading detects the cell's charge-dependent electrical behaviour.",
      "Controller interprets the cell states as binary data; charge persists without power."
    ],
    "avoid": "No moving parts; erasing usually happens in blocks."
  },
  {
    "id": 30,
    "title": "How is an analogue sound digitised?",
    "meta": "Data representation · High priority",
    "steps": [
      "Microphone converts sound waves to an analogue electrical signal.",
      "Sample the amplitude at regular time intervals (sampling rate).",
      "Quantise each amplitude to an available discrete value (bit depth).",
      "Encode each quantised sample in binary.",
      "Store the sequence of binary samples; higher rate/depth usually improves fidelity but increases file size."
    ],
    "avoid": "Sampling rate measures samples per second; bit depth determines available amplitude levels."
  },
  {
    "id": 31,
    "title": "How is a bitmap image represented in binary?",
    "meta": "Data representation · Medium priority",
    "steps": [
      "Divide the image into a grid of pixels.",
      "Assign each pixel a binary code representing its colour.",
      "Store pixel values in a defined order with necessary metadata.",
      "Resolution determines pixel count; colour depth determines bits per pixel."
    ],
    "avoid": "Image data size = width × height × bits per pixel (exclude metadata unless specified)."
  },
  {
    "id": 32,
    "title": "How does run-length encoding (RLE) compress data?",
    "meta": "Data representation · Medium priority",
    "steps": [
      "Scan data in order to identify consecutive identical values.",
      "Count how many times each value repeats.",
      "Store each run as value and count using an agreed format.",
      "To decompress, reproduce each value the recorded number of times."
    ],
    "avoid": "Lossless; may increase size where there are few repeats."
  },
  {
    "id": 33,
    "title": "How does lossy compression reduce file size?",
    "meta": "Data representation · Medium priority",
    "steps": [
      "Analyse the image/audio/video data.",
      "Remove or approximate less important information (e.g. colour detail or audio frequencies).",
      "Encode the remaining information more compactly.",
      "Decompress to an approximation of the original."
    ],
    "avoid": "Lost information cannot be exactly recovered."
  },
  {
    "id": 34,
    "title": "How does a barcode or QR code reader work?",
    "meta": "Input/output · Medium priority",
    "steps": [
      "An optical reader illuminates or images the code.",
      "Sensor detects contrasting dark and light areas.",
      "Software converts the pattern into encoded digital information.",
      "The decoded identifier is used to look up a record or process the data."
    ],
    "avoid": "A barcode usually contains an identifier, not necessarily the item's price."
  },
  {
    "id": 35,
    "title": "How does a capacitive touchscreen detect a touch?",
    "meta": "Input/output · Medium priority",
    "steps": [
      "Screen has a transparent conductive sensor grid.",
      "A conductive finger changes the local capacitance.",
      "Controller detects which region changed.",
      "Coordinates are passed to the operating system/app."
    ],
    "avoid": "A resistive touchscreen instead detects pressure bringing conductive layers together."
  },
  {
    "id": 36,
    "title": "How does a 3D printer produce an object?",
    "meta": "Input/output · Medium priority",
    "steps": [
      "Create/import a digital 3D model.",
      "Slicing software divides it into layers and generates printer instructions.",
      "Printer builds or cures material one layer at a time.",
      "Layers combine to form the physical object."
    ],
    "avoid": "Process varies by printer technology; not all use molten plastic."
  },
  {
    "id": 37,
    "title": "How does a blockchain record transactions?",
    "meta": "Internet · Medium priority",
    "steps": [
      "A new transaction is proposed and validated according to network rules.",
      "Validated transactions are grouped into a block.",
      "The block includes a cryptographic link to the previous block and typically a timestamp.",
      "The network updates copies of the ledger according to its consensus mechanism.",
      "Changing past data changes hashes and conflicts with the subsequent chain/other copies."
    ],
    "avoid": "Tamper-resistant rather than magically impossible to alter; no investment knowledge needed."
  },
  {
    "id": 38,
    "title": "How does a linear search find an item?",
    "meta": "Algorithms · High priority",
    "steps": [
      "Start at the first element.",
      "Compare current element with the target.",
      "If equal, return its position/found result.",
      "Otherwise move to next element and repeat.",
      "If all elements have been checked, report not found."
    ],
    "avoid": "Does not require sorted data."
  },
  {
    "id": 39,
    "title": "How does bubble sort put an array in ascending order?",
    "meta": "Algorithms · High priority",
    "steps": [
      "Compare adjacent elements from the start.",
      "Swap if the left value is greater than the right.",
      "Continue to the end of the unsorted section; largest remaining value moves to its end.",
      "Repeat passes, shortening the unsorted section as appropriate.",
      "Stop after a pass with no swaps or after sufficient passes."
    ],
    "avoid": "Compare neighbours; do not swap values already in correct order."
  },
  {
    "id": 40,
    "title": "How is test data selected and used?",
    "meta": "Algorithms · Medium priority",
    "steps": [
      "Identify valid range and expected behaviour.",
      "Choose normal data, boundary/extreme valid values, abnormal invalid values and out-of-range boundary neighbours as relevant.",
      "Determine expected outputs before running tests.",
      "Run algorithm with each test input and compare actual with expected outputs.",
      "Investigate discrepancies, correct faults and retest."
    ],
    "avoid": "Boundary terminology varies; state exact values and whether accepted."
  },
  {
    "id": 41,
    "title": "How does a trace table test an algorithm?",
    "meta": "Algorithms · Medium priority",
    "steps": [
      "Record initial variable values.",
      "Follow each instruction in execution order.",
      "Update recorded variables whenever they change.",
      "Record condition results/output as requested.",
      "Continue until the algorithm terminates; compare with intended behaviour."
    ],
    "avoid": "Don't update variables before the relevant statement executes."
  },
  {
    "id": 42,
    "title": "How does double-entry verification work?",
    "meta": "Algorithms · Medium priority",
    "steps": [
      "Enter the same data twice independently.",
      "The system compares both entries.",
      "If they match, accept them as matching entries.",
      "If not, prompt for correction/re-entry."
    ],
    "avoid": "Verification checks copying accuracy, not whether the original value is valid."
  },
  {
    "id": 43,
    "title": "How does validation with a range check work?",
    "meta": "Algorithms · Medium priority",
    "steps": [
      "Define lower and upper permitted values.",
      "Read input and check its type if necessary.",
      "Compare with both range limits.",
      "Accept only if the input satisfies the condition; otherwise reject and request a new input."
    ],
    "avoid": "Validation does not establish factual correctness."
  },
  {
    "id": 44,
    "title": "How is a problem solved using the program development life cycle?",
    "meta": "Algorithms · Medium priority",
    "steps": [
      "Analyse the problem and requirements.",
      "Design an algorithm using decomposition, pseudocode or flowcharts.",
      "Implement the solution in code.",
      "Test with expected results and improve errors.",
      "Repeat stages as necessary until requirements are satisfied."
    ],
    "avoid": "Cambridge course names analysis, design, coding and testing; do not confuse with FDE."
  },
  {
    "id": 45,
    "title": "How does a check for existence using a flag work?",
    "meta": "Algorithms · Medium priority",
    "steps": [
      "Initialise a Boolean flag to FALSE.",
      "Loop through values and evaluate the search condition.",
      "Set flag TRUE when a match is found; exit early if appropriate.",
      "After the loop, use the flag to report presence or absence."
    ],
    "avoid": "Initialise the flag before the loop; do not reset it after a match."
  },
  {
    "id": 46,
    "title": "How does an SQL SELECT query retrieve matching records?",
    "meta": "Databases · Medium priority",
    "steps": [
      "Identify the table using FROM.",
      "Filter records satisfying WHERE (if present).",
      "Select the required field(s) using SELECT.",
      "Sort returned records with ORDER BY when requested.",
      "Display the resulting rows."
    ],
    "avoid": "SELECT does not modify records; use AND/OR correctly and quotes for text."
  },
  {
    "id": 47,
    "title": "How is a truth table constructed for a logic circuit?",
    "meta": "Boolean logic · Medium priority",
    "steps": [
      "List every combination of input values (2 to the power of number of inputs).",
      "Evaluate each gate from inputs toward the output.",
      "Record intermediate outputs in columns.",
      "Calculate final output for each input combination."
    ],
    "avoid": "NOT has one input; use brackets/order of gate operations."
  }
];

export const PROCESS_FLASHCARDS = [
  [
    "Internet",
    "How is a webpage retrieved using DNS?",
    "\u2022 Enter a URL in the browser; the browser requests the domain's IP address from a DNS resolver.\n\u2022 The resolver looks for the corresponding IP address; if unavailable, it queries other DNS servers.\n\u2022 The IP address is returned to the browser.\n\u2022 The browser connects to the web server at that IP address and sends an HTTP(S) request for the resource.\n\u2022 The server responds with webpage data (e.g. HTML).\n\u2022 The browser interprets/renders the HTML and displays the page.\nAvoid: DNS resolves names; the web server supplies the page. DNS does not download HTML."
  ],
  [
    "Architecture",
    "How does the fetch–decode–execute cycle work?",
    "\u2022 PC holds the address of the next instruction; copy it into MAR.\n\u2022 MAR sends the address on the address bus; CU sends a memory-read signal on the control bus.\n\u2022 RAM returns the instruction via the data bus into MDR.\n\u2022 Copy MDR into CIR; increment PC to point to the next instruction (can occur during fetch).\n\u2022 CU decodes the instruction in CIR using the instruction set.\n\u2022 CU issues control signals to execute it; ALU performs arithmetic/logic if needed, with results stored in ACC or another appropriate destination.\n\u2022 Repeat the cycle; a branch may change PC.\nAvoid: MAR stores an address, MDR stores data/instructions; CIR stores current instruction. Do not say every instruction uses ALU."
  ],
  [
    "AI",
    "How does supervised machine learning train a model?",
    "\u2022 Collect relevant training examples and their correct labels/targets.\n\u2022 Feed examples into the model to generate predictions.\n\u2022 Compare predictions with expected outputs to calculate errors.\n\u2022 Adjust model parameters to reduce error; repeat across examples.\n\u2022 Evaluate with separate, unseen data.\n\u2022 Use the trained model to predict or classify new input; it may be updated with further training.\nAvoid: Labelled examples apply to supervised learning, not all AI. A deployed model does not necessarily learn from every interaction."
  ],
  [
    "AI",
    "How does machine learning improve a robot or game opponent?",
    "\u2022 Collect data from prior actions and outcomes.\n\u2022 Analyse the data to find useful patterns and relationships.\n\u2022 Use these patterns to predict outcomes or choose actions.\n\u2022 Adapt the model or decision process based on experience/training.\n\u2022 Apply improved decisions to future situations, reducing errors or improving efficiency.\nAvoid: Relate each step to the scenario: e.g. learn obstacles and choose a safer route."
  ],
  [
    "AI",
    "How does an expert system produce a diagnosis or recommendation?",
    "\u2022 A user enters symptoms/facts through the user interface.\n\u2022 The inference engine examines the responses and may request additional information.\n\u2022 It uses rules from the rule base with facts in the knowledge base.\n\u2022 It derives a conclusion or recommended action.\n\u2022 The user interface presents the result; an explanation facility may show how it was obtained.\nAvoid: Rule base = decision rules; knowledge base = facts; inference engine applies rules."
  ],
  [
    "Automated systems",
    "How does a sensor-controlled system operate?",
    "\u2022 A sensor measures a physical quantity (e.g. temperature).\n\u2022 If analogue, an ADC converts the reading to digital form.\n\u2022 A microprocessor receives the reading and compares it with a stored threshold/range.\n\u2022 If the condition is met, the processor sends a signal to an actuator (e.g. switch on fan).\n\u2022 Otherwise, it sends the alternative signal or takes no action as appropriate.\n\u2022 Sensors continue taking measurements; the feedback cycle repeats.\nAvoid: Name the specific sensor, threshold, actuator and action in the question."
  ],
  [
    "Transmission",
    "How does packet switching transmit a file?",
    "\u2022 Split the data into packets.\n\u2022 Attach a header containing source and destination addresses and a sequence number; include payload and trailer/error-checking information as applicable.\n\u2022 Routers inspect destination addresses and forward packets, potentially via different paths.\n\u2022 Packets may arrive out of order.\n\u2022 The receiving device checks and reorders them using sequence numbers; missing/corrupt packets can be retransmitted by a reliable protocol.\n\u2022 Reassemble the original data.\nAvoid: Not every packet takes the same path; retransmission is not guaranteed by IP alone."
  ],
  [
    "Transmission",
    "How does a parity check detect errors?",
    "\u2022 Agree on odd or even parity.\n\u2022 Count the 1 bits in the data unit.\n\u2022 Set the parity bit to make the total number of 1s match the agreed parity.\n\u2022 Transmit the data with parity bit.\n\u2022 Receiver recounts the 1s; wrong parity indicates an error.\nAvoid: An even number of flipped bits may go undetected; correct parity is not proof of accuracy."
  ],
  [
    "Transmission",
    "How does a checksum work?",
    "\u2022 Sender uses an agreed algorithm to calculate a checksum from the original data.\n\u2022 Send data and checksum together.\n\u2022 Receiver calculates a new checksum using the same algorithm on received data.\n\u2022 Compare the two values.\n\u2022 If they differ, an error is detected and retransmission can be requested.\nAvoid: Do not confuse a checksum (block of data) with a check digit (data entry identifier)."
  ],
  [
    "Transmission",
    "How does an echo check work?",
    "\u2022 Sender transmits data.\n\u2022 Receiver sends a copy of the received data back.\n\u2022 Sender compares the echoed copy to the original.\n\u2022 A mismatch indicates an error; resend if required.\nAvoid: An echo check may miss errors that cancel out during the outward and return journeys."
  ],
  [
    "Transmission",
    "How does automatic repeat request (ARQ) work?",
    "\u2022 Sender transmits data and starts a timer.\n\u2022 Receiver checks for transmission errors.\n\u2022 If no error is detected, return a positive acknowledgement (ACK).\n\u2022 If an error is detected, a negative acknowledgement (NAK) may be sent.\n\u2022 If NAK arrives or no ACK arrives before timeout, sender retransmits.\n\u2022 Repeat until successfully acknowledged or retry limit is reached.\nAvoid: ARQ is the retransmission mechanism; it relies on an error-detection method."
  ],
  [
    "Transmission",
    "How is a check digit used to validate data entry?",
    "\u2022 Apply a predefined calculation to the identifier's original digits.\n\u2022 Append the resulting check digit.\n\u2022 When the identifier is entered, recalculate the expected check digit from its other digits.\n\u2022 Compare with the entered check digit.\n\u2022 Reject or flag a mismatch.\nAvoid: A valid check digit does not guarantee the identifier exists."
  ],
  [
    "Transmission",
    "How does USB transmit data?",
    "\u2022 Connect a device to the USB port.\n\u2022 The host detects and identifies the device and configures it using a suitable driver.\n\u2022 Digital data is transferred serially via the USB interface using its protocol.\n\u2022 The interface may provide power to the device as well as data.\nAvoid: USB is serial; plug-and-play may still need a driver."
  ],
  [
    "Security",
    "How does symmetric encryption work?",
    "\u2022 Sender starts with plaintext.\n\u2022 An encryption algorithm uses a shared secret key to transform it into ciphertext.\n\u2022 Ciphertext is transmitted or stored.\n\u2022 The authorised recipient uses the same secret key with the decryption algorithm to recover plaintext.\nAvoid: Both parties must securely obtain the shared key."
  ],
  [
    "Security",
    "How does asymmetric encryption provide confidentiality?",
    "\u2022 Recipient generates a public/private key pair.\n\u2022 Recipient makes the public key available and keeps the private key secret.\n\u2022 Sender encrypts the message using recipient's public key.\n\u2022 Recipient receives ciphertext and decrypts it using their private key.\nAvoid: For confidentiality use recipient's public key; not sender's private key."
  ],
  [
    "Security",
    "How does HTTPS/SSL/TLS protect data between browser and server?",
    "\u2022 Browser requests a secure connection.\n\u2022 Server supplies its digital certificate containing public-key information.\n\u2022 Browser checks certificate validity and server identity.\n\u2022 The TLS handshake establishes shared session keys securely.\n\u2022 Data exchanged over the connection is encrypted and integrity-protected.\nAvoid: Modern HTTPS uses TLS; SSL is older syllabus terminology. A padlock does not guarantee a trustworthy website."
  ],
  [
    "Internet",
    "How are cookies used to recognise a user?",
    "\u2022 A website sends a small piece of data to the browser.\n\u2022 Browser stores the cookie (session or persistent).\n\u2022 On later matching requests, browser sends the cookie back.\n\u2022 Server uses its value, such as a session ID, to recognise the session or retrieve preferences.\nAvoid: Cookies are not programs; session cookies generally expire at session end."
  ],
  [
    "Security",
    "How does a firewall control network traffic?",
    "\u2022 Inspect incoming/outgoing network traffic.\n\u2022 Compare traffic against configured rules, e.g. addresses or ports.\n\u2022 Allow traffic that meets the rules and block disallowed traffic.\n\u2022 Optionally log events for review.\nAvoid: A firewall is not a guarantee against malware or phishing."
  ],
  [
    "Security",
    "How does a proxy server handle a web request?",
    "\u2022 Client sends a request to the proxy.\n\u2022 Proxy checks access rules and may serve a cached response.\n\u2022 If permitted and not cached, proxy forwards the request to the destination.\n\u2022 Destination returns the response to proxy.\n\u2022 Proxy returns it to client, optionally caching content.\nAvoid: A proxy acts as an intermediary; it can filter but is not the same as DNS."
  ],
  [
    "Security",
    "How does two-step verification work?",
    "\u2022 User provides initial login credentials.\n\u2022 System verifies them.\n\u2022 System requests another verification step, e.g. a time-limited code.\n\u2022 It checks the second response.\n\u2022 Access is granted only when required checks succeed.\nAvoid: Two-factor specifically uses two different factor types; two passwords are not two factors."
  ],
  [
    "Security",
    "How does anti-malware software identify and deal with malware?",
    "\u2022 Scan files and processes.\n\u2022 Compare against known signatures and/or analyse suspicious behaviour.\n\u2022 Flag detected threats.\n\u2022 Quarantine or remove the affected files according to settings.\n\u2022 Update detection information regularly.\nAvoid: Not every threat is detected; updates improve coverage."
  ],
  [
    "Software",
    "How does the CPU handle an interrupt?",
    "\u2022 A hardware or software event generates an interrupt signal.\n\u2022 CPU checks for pending interrupts and their priority, normally after finishing the current instruction.\n\u2022 Save the current execution state, e.g. PC and registers.\n\u2022 Run the appropriate interrupt service routine (ISR).\n\u2022 Restore the saved state after servicing.\n\u2022 Resume the interrupted program if appropriate.\nAvoid: Interrupt is not a permanent termination of the program; ISR handles the event."
  ],
  [
    "Software",
    "How does virtual memory work?",
    "\u2022 When RAM capacity is insufficient, the OS uses reserved secondary storage as virtual memory.\n\u2022 Less-needed memory pages can be moved from RAM to secondary storage.\n\u2022 If a required page is absent from RAM, the OS retrieves it.\n\u2022 Other pages may be moved out to make space.\n\u2022 The CPU can then access the page in RAM; frequent page transfers slow performance.\nAvoid: CPU does not execute directly from the virtual-memory area on disk."
  ],
  [
    "Software",
    "How does a computer boot?",
    "\u2022 Power on; CPU begins executing firmware instructions.\n\u2022 Firmware initialises/checks hardware and locates a bootable device.\n\u2022 Bootloader loads the operating system into RAM.\n\u2022 Operating system takes control, loads drivers and provides services for applications.\nAvoid: Firmware is non-volatile; OS is loaded into RAM, not ROM."
  ],
  [
    "Software",
    "How does a compiler translate a program?",
    "\u2022 Read the complete high-level source code.\n\u2022 Analyse it and detect compilation errors.\n\u2022 Report errors for correction; if successful, produce translated machine/object code or an executable.\n\u2022 Run the compiled program without translating the same source each time.\nAvoid: Executing successfully compiled code does not prove the logic is correct."
  ],
  [
    "Software",
    "How does an interpreter execute a program?",
    "\u2022 Read a statement from the source program.\n\u2022 Translate and execute it.\n\u2022 Proceed to the next statement.\n\u2022 If an error occurs during interpretation, stop/report it as appropriate.\n\u2022 Repeat until the program ends.\nAvoid: Exam model: line by line; no separate standalone executable is required."
  ],
  [
    "Storage",
    "How does a hard disk drive read/write data?",
    "\u2022 Platters rotate on a spindle; tracks are divided into sectors.\n\u2022 A moving read/write head positions above the required area.\n\u2022 Writing changes magnetic orientation using an electromagnetic head.\n\u2022 Reading detects magnetic states and converts them to binary data.\nAvoid: The head does not normally touch the platter."
  ],
  [
    "Storage",
    "How does optical storage read/write data?",
    "\u2022 Optical disc rotates.\n\u2022 A laser tracks the recorded spiral.\n\u2022 Differences in reflection at pits/lands or recorded marks are detected by a sensor and interpreted as data.\n\u2022 On writable media, a laser changes the recording layer to create marks.\nAvoid: Do not claim every pit is a 0 and every land a 1; transitions encode data."
  ],
  [
    "Storage",
    "How does solid-state flash storage work?",
    "\u2022 Data is stored in cells made from transistors, often floating-gate or charge-trap NAND flash.\n\u2022 Electrical signals trap or remove charge when writing/erasing.\n\u2022 Reading detects the cell's charge-dependent electrical behaviour.\n\u2022 Controller interprets the cell states as binary data; charge persists without power.\nAvoid: No moving parts; erasing usually happens in blocks."
  ],
  [
    "Data representation",
    "How is an analogue sound digitised?",
    "\u2022 Microphone converts sound waves to an analogue electrical signal.\n\u2022 Sample the amplitude at regular time intervals (sampling rate).\n\u2022 Quantise each amplitude to an available discrete value (bit depth).\n\u2022 Encode each quantised sample in binary.\n\u2022 Store the sequence of binary samples; higher rate/depth usually improves fidelity but increases file size.\nAvoid: Sampling rate measures samples per second; bit depth determines available amplitude levels."
  ],
  [
    "Data representation",
    "How is a bitmap image represented in binary?",
    "\u2022 Divide the image into a grid of pixels.\n\u2022 Assign each pixel a binary code representing its colour.\n\u2022 Store pixel values in a defined order with necessary metadata.\n\u2022 Resolution determines pixel count; colour depth determines bits per pixel.\nAvoid: Image data size = width × height × bits per pixel (exclude metadata unless specified)."
  ],
  [
    "Data representation",
    "How does run-length encoding (RLE) compress data?",
    "\u2022 Scan data in order to identify consecutive identical values.\n\u2022 Count how many times each value repeats.\n\u2022 Store each run as value and count using an agreed format.\n\u2022 To decompress, reproduce each value the recorded number of times.\nAvoid: Lossless; may increase size where there are few repeats."
  ],
  [
    "Data representation",
    "How does lossy compression reduce file size?",
    "\u2022 Analyse the image/audio/video data.\n\u2022 Remove or approximate less important information (e.g. colour detail or audio frequencies).\n\u2022 Encode the remaining information more compactly.\n\u2022 Decompress to an approximation of the original.\nAvoid: Lost information cannot be exactly recovered."
  ],
  [
    "Input output",
    "How does a barcode or QR code reader work?",
    "\u2022 An optical reader illuminates or images the code.\n\u2022 Sensor detects contrasting dark and light areas.\n\u2022 Software converts the pattern into encoded digital information.\n\u2022 The decoded identifier is used to look up a record or process the data.\nAvoid: A barcode usually contains an identifier, not necessarily the item's price."
  ],
  [
    "Input output",
    "How does a capacitive touchscreen detect a touch?",
    "\u2022 Screen has a transparent conductive sensor grid.\n\u2022 A conductive finger changes the local capacitance.\n\u2022 Controller detects which region changed.\n\u2022 Coordinates are passed to the operating system/app.\nAvoid: A resistive touchscreen instead detects pressure bringing conductive layers together."
  ],
  [
    "Input output",
    "How does a 3D printer produce an object?",
    "\u2022 Create/import a digital 3D model.\n\u2022 Slicing software divides it into layers and generates printer instructions.\n\u2022 Printer builds or cures material one layer at a time.\n\u2022 Layers combine to form the physical object.\nAvoid: Process varies by printer technology; not all use molten plastic."
  ],
  [
    "Internet",
    "How does a blockchain record transactions?",
    "\u2022 A new transaction is proposed and validated according to network rules.\n\u2022 Validated transactions are grouped into a block.\n\u2022 The block includes a cryptographic link to the previous block and typically a timestamp.\n\u2022 The network updates copies of the ledger according to its consensus mechanism.\n\u2022 Changing past data changes hashes and conflicts with the subsequent chain/other copies.\nAvoid: Tamper-resistant rather than magically impossible to alter; no investment knowledge needed."
  ],
  [
    "Algorithms",
    "How does a linear search find an item?",
    "\u2022 Start at the first element.\n\u2022 Compare current element with the target.\n\u2022 If equal, return its position/found result.\n\u2022 Otherwise move to next element and repeat.\n\u2022 If all elements have been checked, report not found.\nAvoid: Does not require sorted data."
  ],
  [
    "Algorithms",
    "How does bubble sort put an array in ascending order?",
    "\u2022 Compare adjacent elements from the start.\n\u2022 Swap if the left value is greater than the right.\n\u2022 Continue to the end of the unsorted section; largest remaining value moves to its end.\n\u2022 Repeat passes, shortening the unsorted section as appropriate.\n\u2022 Stop after a pass with no swaps or after sufficient passes.\nAvoid: Compare neighbours; do not swap values already in correct order."
  ],
  [
    "Algorithms",
    "How is test data selected and used?",
    "\u2022 Identify valid range and expected behaviour.\n\u2022 Choose normal data, boundary/extreme valid values, abnormal invalid values and out-of-range boundary neighbours as relevant.\n\u2022 Determine expected outputs before running tests.\n\u2022 Run algorithm with each test input and compare actual with expected outputs.\n\u2022 Investigate discrepancies, correct faults and retest.\nAvoid: Boundary terminology varies; state exact values and whether accepted."
  ],
  [
    "Algorithms",
    "How does a trace table test an algorithm?",
    "\u2022 Record initial variable values.\n\u2022 Follow each instruction in execution order.\n\u2022 Update recorded variables whenever they change.\n\u2022 Record condition results/output as requested.\n\u2022 Continue until the algorithm terminates; compare with intended behaviour.\nAvoid: Don't update variables before the relevant statement executes."
  ],
  [
    "Algorithms",
    "How does double-entry verification work?",
    "\u2022 Enter the same data twice independently.\n\u2022 The system compares both entries.\n\u2022 If they match, accept them as matching entries.\n\u2022 If not, prompt for correction/re-entry.\nAvoid: Verification checks copying accuracy, not whether the original value is valid."
  ],
  [
    "Algorithms",
    "How does validation with a range check work?",
    "\u2022 Define lower and upper permitted values.\n\u2022 Read input and check its type if necessary.\n\u2022 Compare with both range limits.\n\u2022 Accept only if the input satisfies the condition; otherwise reject and request a new input.\nAvoid: Validation does not establish factual correctness."
  ],
  [
    "Algorithms",
    "How is a problem solved using the program development life cycle?",
    "\u2022 Analyse the problem and requirements.\n\u2022 Design an algorithm using decomposition, pseudocode or flowcharts.\n\u2022 Implement the solution in code.\n\u2022 Test with expected results and improve errors.\n\u2022 Repeat stages as necessary until requirements are satisfied.\nAvoid: Cambridge course names analysis, design, coding and testing; do not confuse with FDE."
  ],
  [
    "Algorithms",
    "How does a check for existence using a flag work?",
    "\u2022 Initialise a Boolean flag to FALSE.\n\u2022 Loop through values and evaluate the search condition.\n\u2022 Set flag TRUE when a match is found; exit early if appropriate.\n\u2022 After the loop, use the flag to report presence or absence.\nAvoid: Initialise the flag before the loop; do not reset it after a match."
  ],
  [
    "Databases",
    "How does an SQL SELECT query retrieve matching records?",
    "\u2022 Identify the table using FROM.\n\u2022 Filter records satisfying WHERE (if present).\n\u2022 Select the required field(s) using SELECT.\n\u2022 Sort returned records with ORDER BY when requested.\n\u2022 Display the resulting rows.\nAvoid: SELECT does not modify records; use AND/OR correctly and quotes for text."
  ],
  [
    "Boolean logic",
    "How is a truth table constructed for a logic circuit?",
    "\u2022 List every combination of input values (2 to the power of number of inputs).\n\u2022 Evaluate each gate from inputs toward the output.\n\u2022 Record intermediate outputs in columns.\n\u2022 Calculate final output for each input combination.\nAvoid: NOT has one input; use brackets/order of gate operations."
  ],
  [
    "Internet",
    "In DNS retrieval, what does the DNS resolver return and who supplies HTML?",
    "The matching IP address; the web server supplies HTML."
  ],
  [
    "Internet",
    "Draw the DNS sequence using browser, DNS and web server.",
    "Browser → DNS: domain query; DNS → browser: IP address; browser → web server: HTTP(S) request; server → browser: webpage data. If no match, resolver queries other DNS servers."
  ],
  [
    "Architecture",
    "FDE: which registers carry the address and the fetched instruction?",
    "PC stores next instruction address; MAR holds address being accessed; MDR holds fetched instruction; CIR holds current instruction."
  ],
  [
    "Architecture",
    "FDE: which bus carries addresses, data and read/write signals?",
    "Address bus: addresses. Data bus: instructions/data. Control bus: read/write and other control signals."
  ],
  [
    "Architecture",
    "What happens to PC during fetch?",
    "It is advanced to the next instruction; a branch can later change it."
  ],
  [
    "Architecture",
    "What does the CU do during decode?",
    "Uses the instruction set to interpret the instruction in CIR and determines required operations/control signals."
  ],
  [
    "AI",
    "Machine learning: why use unseen test data?",
    "To evaluate how well a model generalises rather than simply memorising training examples."
  ],
  [
    "AI",
    "Expert system: distinguish knowledge base, rule base and inference engine.",
    "Facts/domain knowledge; IF–THEN rules; component that applies rules to facts and draws conclusions."
  ],
  [
    "Automated systems",
    "Automated greenhouse: temperature is above the set maximum. Describe the next actions.",
    "Microprocessor compares digital sensor reading with threshold; sends signal to actuator to switch on fan; rechecks readings continuously; switches fan off as required."
  ],
  [
    "Transmission",
    "ARQ: no acknowledgement before timeout. What happens?",
    "Sender retransmits the data."
  ],
  [
    "Transmission",
    "Why can a parity check miss errors?",
    "An even number of bit flips preserves parity."
  ],
  [
    "Transmission",
    "How does a receiver restore packet order?",
    "Uses packet sequence numbers, checks for missing/corrupt data and reassembles the original payload."
  ],
  [
    "Security",
    "Asymmetric confidentiality: whose key encrypts and decrypts?",
    "Recipient's public key encrypts; recipient's private key decrypts."
  ],
  [
    "Software",
    "Interrupt: why save registers and PC?",
    "To restore the previous execution state and continue the interrupted program correctly."
  ],
  [
    "Software",
    "Why does heavy virtual-memory usage slow a computer?",
    "Secondary storage is slower than RAM; frequent page transfers add delay."
  ],
  [
    "Data representation",
    "How does a higher sample rate differ from higher bit depth?",
    "More samples per second vs more possible amplitude levels per sample; both generally increase file size."
  ],
  [
    "Algorithms",
    "What order does bubble sort compare values in?",
    "Adjacent pairs; after an ascending pass the largest remaining item reaches the end of the unsorted section."
  ],
  [
    "Algorithms",
    "Validation vs verification: what does each check?",
    "Validation checks whether input meets rules; verification checks whether data was copied/entered accurately."
  ]
];
