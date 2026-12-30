// Original practice questions; these are not Cambridge examination questions.
export const CS_ADDITIONAL = {
  'number-systems': [
    ['What is hexadecimal 2A in denary?', ['32', '42', '48', '52'], 1, '2 × 16 + 10 = 42.'],
    ['What is 00110100 shifted logically two places to the left in eight bits?', ['00001101', '01101000', '11010000', '1101000000'], 2, 'Shift left twice, discard bits beyond eight places and fill the right with zeros.'],
  ],
  representation: [
    ['A 200 × 100 image uses 4 bits per pixel. Ignoring metadata, how many bytes are needed?', ['2,500', '10,000', '20,000', '80,000'], 1, '200 × 100 × 4 = 80,000 bits = 10,000 bytes.'],
    ['Which compression method allows the original data to be reconstructed exactly?', ['Lossless', 'Lossy', 'Analogue', 'Sampling'], 0, 'Lossless compression preserves enough information to reconstruct the original data.'],
  ],
  transmission: [
    ['Which transmission direction allows data to flow both ways, but only one way at a time?', ['Simplex', 'Half-duplex', 'Full-duplex', 'Parallel'], 1, 'Half-duplex supports both directions, but not simultaneously.'],
    ['A receiver detects an error using a checksum. What can an automatic repeat request do?', ['Request retransmission', 'Recover the original without further data', 'Guarantee no future error', 'Increase the monitor resolution'], 0, 'The receiver can ask the sender to retransmit the data.'],
  ],
  internet: [
    ['What is the purpose of a router?', ['Forward data packets between networks', 'Store all web pages permanently', 'Convert images into audio', 'Execute every instruction in a program'], 0, 'A router forwards packets between networks using routing information.'],
    ['What is a MAC address normally associated with?', ['A network interface', 'A website paragraph', 'The volume of a speaker', 'A file extension'], 0, 'A MAC address identifies a network interface on a local network.'],
  ],
  architecture: [
    ['Which register holds the address of the next instruction?', ['Program counter', 'Accumulator', 'Memory data register', 'Current instruction register'], 0, 'The program counter stores the address of the next instruction to fetch.'],
    ['What does cache memory typically hold?', ['Frequently used instructions and data', 'Only deleted files', 'Printed output', 'The entire internet'], 0, 'Cache holds frequently used data and instructions close to the CPU for faster access.'],
  ],
  storage: [
    ['Which storage technology has no moving mechanical parts?', ['Solid-state storage', 'Magnetic hard disk drive', 'Optical disc drive', 'Magnetic tape drive'], 0, 'Solid-state storage uses electronic memory rather than moving mechanical parts.'],
    ['Which medium is commonly read using a laser?', ['Optical disc', 'Magnetic tape', 'RAM', 'Processor register'], 0, 'An optical disc drive uses a laser to read data.'],
  ],
  security: [
    ['What is phishing?', ['A deceptive attempt to obtain sensitive information', 'A method of physically cooling a CPU', 'A type of image compression', 'A way to increase screen resolution'], 0, 'Phishing uses deceptive messages or sites to persuade people to reveal information or take an unsafe action.'],
    ['What is the main purpose of a firewall?', ['Filter network traffic according to rules', 'Replace all user authentication', 'Repair physically damaged disks', 'Guarantee that no malware exists'], 0, 'Firewalls allow or block traffic according to configured rules.'],
  ],
  devices: [
    ['Which device is used to read characters printed in magnetic ink?', ['MICR reader', 'Loudspeaker', 'Projector', 'Actuator'], 0, 'Magnetic ink character recognition reads specially printed characters, such as those on cheques.'],
    ['What does an actuator do in a control system?', ['Produces a physical action', 'Stores a program permanently', 'Displays only text', 'Converts all data to binary without a sensor'], 0, 'An actuator changes the physical environment, for example by opening a valve.'],
  ],
  automation: [
    ['In a heating control system, what does a temperature sensor provide?', ['A measurement of the environment', 'A physical movement of the valve', 'A permanent copy of the algorithm', 'An internet domain name'], 0, 'The sensor provides temperature readings for the controller to compare with its target.'],
    ['What happens in a feedback control system?', ['Measured output informs further control decisions', 'The sensor is permanently ignored', 'Every output must be a printed report', 'The system always operates without an input'], 0, 'The system uses measurements of the result to decide whether further action is needed.'],
  ],
  software: [
    ['What is the function of an operating system?', ['Manage hardware and provide services for applications', 'Only translate every program to Java', 'Physically replace the CPU', 'Guarantee every file is backed up'], 0, 'An operating system manages resources and provides an interface and services for software.'],
    ['What does a compiler do?', ['Translates a program into machine code', 'Controls the speed of a fan only', 'Detects all logic errors with certainty', 'Creates physical network cables'], 0, 'A compiler translates source code into machine code or another target form.'],
  ],
  algorithms: [
    ['A variable starts at 2. The instruction total ← total + 3 runs twice. What is its final value?', ['5', '6', '8', '10'], 2, 'The total changes from 2 to 5 and then to 8.'],
    ['Which test value is a boundary value for an accepted integer range of 1 to 100 inclusive?', ['1', '50', '101 only', 'A letter'], 0, '1 is at the lower boundary of the accepted range.'],
  ],
  databases: [
    ['What is a primary key used for?', ['Uniquely identifying each record', 'Storing a duplicate of every record', 'Changing the monitor resolution', 'Restricting all fields to numbers'], 0, 'A primary key uniquely identifies each record in a table.'],
    ['Which SQL clause filters rows according to a condition?', ['WHERE', 'ORDER BY', 'FROM', 'SELECT'], 0, 'WHERE applies a condition to select rows.'],
  ],
  boolean: [
    ['What is the output of an XOR gate when both inputs are 1?', ['0', '1', '2', 'Undefined'], 0, 'XOR outputs 1 only when the two inputs are different.'],
    ['What is the output of NOT (A AND B) when A = 1 and B = 1?', ['0', '1', '2', 'Undefined'], 0, 'A AND B is 1; NOT reverses it to 0.'],
  ],
};

export const withAdditionalCSQuestions = (topics) => topics.map((topic) => ({
  ...topic,
  questions: [...topic.questions, ...(CS_ADDITIONAL[topic.id] || []).map(([prompt, options, answer, explanation], index) => ({ id: `cs-extra-${topic.id}-${index + 1}`, prompt, options, answer, explanation }))],
}));
