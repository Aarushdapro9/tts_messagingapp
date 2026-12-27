// Original revision material aligned to broad AW4 Computer Science headings.
// Questions and indicative points are not official papers or mark schemes.
export const COMPUTER_SCIENCE_TOPICS = [
  {
    id: 'number-systems', paper: 1, name: 'Number systems',
    notes: [
      'Binary uses place values that are powers of two; hexadecimal uses base 16, with A to F representing ten to fifteen.',
      'Each hexadecimal digit corresponds to exactly four binary digits. A fixed-width unsigned representation can overflow when a result exceeds its largest representable value.',
    ],
    questions: [
      { id: 'cs-numbers-01', prompt: 'What is 1010 in binary as a denary number?', options: ['8', '10', '12', '16'], answer: 1, explanation: '1010₂ = 8 + 2 = 10₁₀.' },
      { id: 'cs-numbers-02', prompt: 'Which hexadecimal digit represents binary 1111?', options: ['8', 'A', 'E', 'F'], answer: 3, explanation: '1111₂ is fifteen, represented by F in hexadecimal.' },
      { id: 'cs-numbers-03', prompt: 'What is the largest unsigned value stored in 8 bits?', options: ['127', '128', '255', '256'], answer: 2, explanation: 'Eight unsigned bits represent 0 through 2⁸ − 1, or 255.' },
    ],
    written: { prompt: 'Explain why adding two 8-bit unsigned integers can produce overflow.', points: ['The result may exceed 255.', 'A ninth bit would be needed to represent the full value.', 'An 8-bit result cannot hold that ninth bit.'] },
  },
  {
    id: 'representation', paper: 1, name: 'Data representation',
    notes: [
      'A character set maps characters to numerical codes; an encoding determines how those codes are represented in bytes.',
      'Bitmap image size depends on pixel dimensions and colour depth. Increasing sample rate or bit depth generally increases uncompressed audio data size.',
    ],
    questions: [
      { id: 'cs-rep-01', prompt: 'Ignoring metadata, how many bits are used by a 10 × 10 bitmap with 8 bits per pixel?', options: ['80', '100', '800', '8,000'], answer: 2, explanation: 'There are 100 pixels at 8 bits each, giving 800 bits.' },
      { id: 'cs-rep-02', prompt: 'What does colour depth specify in a bitmap?', options: ['Bits used per pixel', 'Width in pixels', 'File name length', 'Speaker volume'], answer: 0, explanation: 'Colour depth gives the number of bits used to encode each pixel.' },
      { id: 'cs-rep-03', prompt: 'What does an audio sample rate measure?', options: ['Samples captured each second', 'Bits in a keyboard', 'Number of speakers', 'Screen refreshes per minute'], answer: 0, explanation: 'Sample rate is the number of samples recorded per second, commonly measured in hertz.' },
    ],
    written: { prompt: 'Explain one benefit and one drawback of increasing the sample rate of uncompressed audio.', points: ['More frequent samples can represent changes in the signal more accurately.', 'More samples increase the amount of data per second.', 'The resulting file is generally larger when other settings remain unchanged.'] },
  },
  {
    id: 'transmission', paper: 1, name: 'Transmitting data',
    notes: [
      'Serial transmission sends bits sequentially along a channel; parallel transmission uses multiple data lines to send multiple bits simultaneously.',
      'Error-detection methods can indicate that data may have changed in transit, but a detected error does not automatically reveal or repair the original data.',
    ],
    questions: [
      { id: 'cs-transmit-01', prompt: 'What is serial transmission?', options: ['Bits sent sequentially along a channel', 'All data sent by printed letter', 'A hard drive being formatted', 'An image displayed on a monitor'], answer: 0, explanation: 'Serial transmission sends bits one after another along a channel.' },
      { id: 'cs-transmit-02', prompt: 'What is the purpose of a parity check?', options: ['Detect some transmission errors', 'Guarantee every error is corrected', 'Encrypt data', 'Increase display resolution'], answer: 0, explanation: 'A parity check detects some errors, but cannot detect all possible errors or determine the original data.' },
      { id: 'cs-transmit-03', prompt: 'Why are checksums used?', options: ['To detect possible changes to data', 'To replace all backups', 'To cool the processor', 'To prevent any transmission delay'], answer: 0, explanation: 'A checksum provides a value that can be compared to detect possible changes; different data can sometimes have the same checksum.' },
    ],
    written: { prompt: 'Explain why a parity check cannot detect every transmission error.', points: ['Parity checks whether the number of 1 bits has the expected parity.', 'An even number of bit changes may leave the parity unchanged.', 'The receiver can therefore accept corrupted data.'] },
  },
  {
    id: 'internet', paper: 1, name: 'The Internet',
    notes: [
      'The Internet connects networks globally; the World Wide Web is a service that uses the Internet to access linked resources.',
      'DNS translates domain names to IP addresses. HTTPS uses TLS to protect communication between client and server, subject to correct configuration.',
    ],
    questions: [
      { id: 'cs-internet-01', prompt: 'What does DNS commonly provide?', options: ['A mapping from a domain name to an IP address', 'A replacement for all encryption', 'A way to manufacture RAM', 'The contents of every local file'], answer: 0, explanation: 'DNS resolves domain names to IP addresses and can also provide other record types.' },
      { id: 'cs-internet-02', prompt: 'Which statement distinguishes the Web from the Internet?', options: ['The Web is a service accessed over the Internet', 'They are identical hardware devices', 'The Internet is a single website', 'The Web can never use hyperlinks'], answer: 0, explanation: 'The Internet is a network of networks; the Web is one service that uses it.' },
      { id: 'cs-internet-03', prompt: 'What is a browser used for?', options: ['Requesting and displaying web content', 'Permanently storing every website globally', 'Replacing a network router', 'Automatically preventing every scam'], answer: 0, explanation: 'A browser requests and renders web resources; it does not guarantee that every site is trustworthy.' },
    ],
    written: { prompt: 'Describe a simplified sequence when a user visits a website by domain name.', points: ['The domain name is resolved to an IP address, potentially using DNS.', 'The browser establishes a connection to the server and requests a resource.', 'The server sends a response which the browser processes and displays.'] },
  },
  {
    id: 'architecture', paper: 1, name: 'Computer architecture',
    notes: [
      'The CPU uses registers and the arithmetic logic unit as part of processing. The control unit coordinates operations.',
      'The fetch–decode–execute cycle describes how instructions are obtained from memory, interpreted and carried out.',
    ],
    questions: [
      { id: 'cs-arch-01', prompt: 'Which CPU component performs arithmetic and logical operations?', options: ['ALU', 'Keyboard', 'Printer', 'Router antenna'], answer: 0, explanation: 'The arithmetic logic unit performs arithmetic and logical operations.' },
      { id: 'cs-arch-02', prompt: 'What is a register?', options: ['A small, fast storage location in the CPU', 'A permanent paper backup', 'A type of monitor stand', 'A network cable'], answer: 0, explanation: 'Registers are small, fast storage locations within the processor.' },
      { id: 'cs-arch-03', prompt: 'What happens during the decode stage?', options: ['The instruction is interpreted', 'A new monitor is installed', 'All files are deleted', 'The network is disconnected'], answer: 0, explanation: 'The processor interprets the fetched instruction during the decode stage.' },
    ],
    written: { prompt: 'Describe the fetch–decode–execute cycle.', points: ['An instruction is fetched from memory.', 'The instruction is decoded to determine the operation.', 'The operation is executed and the cycle continues with the next instruction.'] },
  },
  {
    id: 'storage', paper: 1, name: 'Data storage',
    notes: [
      'RAM is volatile working memory: its contents are generally lost when power is removed. Secondary storage retains data without power.',
      'Solid-state storage uses non-volatile memory; magnetic hard disks use rotating platters. Capacity, speed, durability and cost are relevant selection factors.',
    ],
    questions: [
      { id: 'cs-storage-01', prompt: 'Which type of memory is normally volatile?', options: ['RAM', 'A solid-state drive', 'A magnetic hard drive', 'Read-only optical disc'], answer: 0, explanation: 'RAM normally loses its contents when power is removed.' },
      { id: 'cs-storage-02', prompt: 'Which device commonly uses magnetic platters?', options: ['Hard disk drive', 'SSD', 'Keyboard', 'LCD monitor'], answer: 0, explanation: 'A hard disk drive stores data magnetically on rotating platters.' },
      { id: 'cs-storage-03', prompt: 'Why is secondary storage useful?', options: ['It can retain files after power is removed', 'It always loses data without power', 'It is the same as a CPU register', 'It eliminates any need for backups'], answer: 0, explanation: 'Secondary storage is non-volatile, although files should still be backed up.' },
    ],
    written: { prompt: 'Compare an SSD and a hard disk for a portable computer.', points: ['An SSD has no moving read/write mechanism and can be more resistant to mechanical shock.', 'Consider relevant trade-offs such as capacity, access speed and cost.', 'Explain how the chosen characteristics affect portability.'] },
  },
  {
    id: 'security', paper: 1, name: 'Security',
    notes: [
      'Authentication checks an identity claim; authorisation determines which actions an authenticated user may perform.',
      'Phishing attempts to deceive people into revealing information or taking harmful actions. Updates, least-privilege access and backups are complementary defences.',
    ],
    questions: [
      { id: 'cs-security-01', prompt: 'What is phishing?', options: ['Deceiving someone into revealing information or taking a harmful action', 'A guaranteed method of fixing data corruption', 'A CPU instruction', 'A display technology'], answer: 0, explanation: 'Phishing uses deceptive messages or websites to manipulate a target.' },
      { id: 'cs-security-02', prompt: 'What does authorisation decide?', options: ['What an authenticated user is permitted to do', 'Whether a monitor is switched on', 'How large an image is', 'The speed of a printer'], answer: 0, explanation: 'Authorisation controls permitted access and actions after identity has been established.' },
      { id: 'cs-security-03', prompt: 'Why maintain a separate backup?', options: ['To recover data if a copy is lost or damaged', 'To guarantee that accounts cannot be compromised', 'To replace all access controls', 'To eliminate software bugs'], answer: 0, explanation: 'A usable separate backup helps recovery, but does not prevent all security incidents.' },
    ],
    written: { prompt: 'Suggest two complementary ways to reduce the impact of a compromised account.', points: ['Use access controls that limit the account’s privileges.', 'Use additional authentication or monitoring to reduce account misuse.', 'Keep recoverable backups to limit data-loss impact and explain the role of each measure.'] },
  },
  {
    id: 'devices', paper: 1, name: 'Input and output devices',
    notes: [
      'Input devices send data into a system; output devices present or communicate processed information.',
      'Choose devices by matching their characteristics to the user and environment, such as precision, accessibility, speed and cost.',
    ],
    questions: [
      { id: 'cs-devices-01', prompt: 'Which is an input device?', options: ['Barcode scanner', 'Loudspeaker', 'Projector', 'Printer'], answer: 0, explanation: 'A barcode scanner reads information into a system.' },
      { id: 'cs-devices-02', prompt: 'Which device commonly produces audio output?', options: ['Loudspeaker', 'Microphone', 'Scanner', 'Mouse'], answer: 0, explanation: 'A loudspeaker outputs sound; a microphone inputs sound.' },
      { id: 'cs-devices-03', prompt: 'What does a temperature sensor provide to an automated system?', options: ['Measurements of its environment', 'Printed paper copies', 'A permanent database backup', 'A replacement CPU'], answer: 0, explanation: 'A sensor provides measurements that can be processed by a control system.' },
    ],
    written: { prompt: 'Explain how a sensor and an actuator have different roles in an automated system.', points: ['A sensor measures a physical condition and supplies input.', 'An actuator changes a physical condition as an output.', 'Use an appropriate example such as a temperature sensor and heater.'] },
  },
  {
    id: 'automation', paper: 1, name: 'Automated systems',
    notes: [
      'Automated control systems use sensors, processing and actuators. A program can compare a reading with a target and select an action.',
      'Measurements can be affected by calibration or sensor faults; systems may need limits, monitoring and human override.',
    ],
    questions: [
      { id: 'cs-auto-01', prompt: 'What is the role of an actuator?', options: ['Carry out a physical action', 'Only measure temperature', 'Only store source code', 'Translate a domain name'], answer: 0, explanation: 'An actuator performs an action, such as opening a valve or switching a motor.' },
      { id: 'cs-auto-02', prompt: 'What might a thermostat compare with a target?', options: ['A temperature sensor reading', 'A user’s surname', 'A printer cartridge colour', 'The size of a keyboard'], answer: 0, explanation: 'A thermostat uses a temperature reading and a target to control heating.' },
      { id: 'cs-auto-03', prompt: 'Why might a control system include a human override?', options: ['To allow intervention when needed', 'To guarantee sensors can never fail', 'To remove all need for testing', 'To make measurements irrelevant'], answer: 0, explanation: 'An override lets a person intervene when automatic operation is inappropriate or faulty.' },
    ],
    written: { prompt: 'Describe a simple automatic greenhouse ventilation system.', points: ['A temperature sensor measures the greenhouse temperature.', 'A controller compares the reading with a chosen threshold.', 'An actuator opens or closes a vent, with suitable limits or monitoring.'] },
  },
  {
    id: 'software', paper: 1, name: 'Systems and software',
    notes: [
      'An operating system manages hardware and software resources and provides services to applications.',
      'A compiler translates a program into another form before execution, while an interpreter executes instructions through a runtime process; implementation details vary.',
    ],
    questions: [
      { id: 'cs-soft-01', prompt: 'Which is a typical operating-system responsibility?', options: ['Managing memory and processes', 'Replacing all application software', 'Manufacturing the monitor', 'Guaranteeing programs are bug-free'], answer: 0, explanation: 'Operating systems manage resources including memory and running processes.' },
      { id: 'cs-soft-02', prompt: 'Which is an example of application software?', options: ['A word processor', 'A CPU register', 'A data cable', 'A printer tray'], answer: 0, explanation: 'A word processor is application software for creating and editing documents.' },
      { id: 'cs-soft-03', prompt: 'What is a utility program intended to do?', options: ['Perform a maintenance or support task', 'Act as a physical input device', 'Replace the electrical supply', 'Store every web page'], answer: 0, explanation: 'Utility software supports or maintains a system, for example through backup or file management.' },
    ],
    written: { prompt: 'Explain the difference between system software and application software.', points: ['System software supports or manages the computer and its resources.', 'Application software helps users perform specific tasks.', 'Give an appropriate example of each.'] },
  },
  {
    id: 'algorithms', paper: 2, name: 'Algorithms and programming',
    notes: [
      'An algorithm is a finite, unambiguous sequence of instructions intended to solve a problem.',
      'Sequence, selection and iteration describe ordering, branching and repetition. A trace table records variable values as an algorithm runs.',
    ],
    questions: [
      { id: 'cs-algo-01', prompt: 'What is selection in an algorithm?', options: ['Choosing a path based on a condition', 'Always repeating forever', 'Storing data on paper', 'Removing every variable'], answer: 0, explanation: 'Selection chooses between paths based on a condition, as in an IF statement.' },
      { id: 'cs-algo-02', prompt: 'A total starts at 0. Add 2 three times. What is the final total?', options: ['2', '3', '6', '8'], answer: 2, explanation: 'The successive totals are 2, 4 and 6.' },
      { id: 'cs-algo-03', prompt: 'What is a trace table used for?', options: ['Recording variable values as an algorithm executes', 'Physically repairing a keyboard', 'Encrypting all network traffic', 'Drawing any photograph'], answer: 0, explanation: 'A trace table tracks values and helps identify the behaviour of an algorithm.' },
    ],
    written: { prompt: 'Describe how you would test an algorithm that accepts whole-number ages from 0 to 120 inclusive.', points: ['Use normal values inside the range.', 'Test boundaries 0 and 120 and values just outside them.', 'Include invalid input, record expected results, and compare actual results.'] },
  },
  {
    id: 'databases', paper: 2, name: 'Databases',
    notes: [
      'A database table stores records as rows and fields as columns. A primary key uniquely identifies each record in a table.',
      'A query retrieves or manipulates selected data. Validation checks whether data conforms to rules; it does not prove the data is true.',
    ],
    questions: [
      { id: 'cs-db-01', prompt: 'What is a primary key used for?', options: ['Uniquely identifying a record', 'Making every field optional', 'Printing a whole table', 'Encrypting the screen'], answer: 0, explanation: 'A primary key uniquely identifies a record and should not be null.' },
      { id: 'cs-db-02', prompt: 'What is a record in a relational database table?', options: ['A row containing related field values', 'A single column heading', 'Only the database file name', 'A computer monitor'], answer: 0, explanation: 'A record is a row of related field values.' },
      { id: 'cs-db-03', prompt: 'What does a range check test?', options: ['Whether a value falls within permitted limits', 'Whether data is necessarily true', 'Whether a printer works', 'Whether every record is identical'], answer: 0, explanation: 'A range check tests whether a value is within specified bounds; it does not establish truth.' },
    ],
    written: { prompt: 'Explain why a validation rule cannot guarantee that a date of birth is accurate.', points: ['A rule can check format or an allowed range.', 'An incorrect date can still satisfy those rules.', 'Verification against a reliable source is a separate process.'] },
  },
  {
    id: 'boolean', paper: 2, name: 'Boolean logic',
    notes: [
      'Boolean values are true or false. AND is true when both inputs are true, while OR is true when at least one is true.',
      'NOT reverses a Boolean value. XOR is true when its two inputs differ.',
    ],
    questions: [
      { id: 'cs-logic-01', prompt: 'What is 1 AND 0?', options: ['0', '1', '2', 'Undefined'], answer: 0, explanation: 'AND outputs 1 only when both inputs are 1.' },
      { id: 'cs-logic-02', prompt: 'What is 1 XOR 1?', options: ['0', '1', '2', 'Undefined'], answer: 0, explanation: 'XOR outputs 1 when the two inputs differ, so equal inputs produce 0.' },
      { id: 'cs-logic-03', prompt: 'What is NOT 0?', options: ['1', '0', '2', 'Undefined'], answer: 0, explanation: 'NOT reverses the input, so NOT 0 is 1.' },
    ],
    written: { prompt: 'Explain the difference between OR and XOR for inputs 1 and 1.', points: ['OR outputs 1 because at least one input is 1.', 'XOR outputs 0 because the inputs do not differ.', 'A truth table can show all possible input combinations.'] },
  },
];
