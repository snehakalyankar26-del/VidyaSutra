/**
 * VidyaSutra - Localised Curriculum & Bilingual Knowledge Graph
 * Aligns Maharashtra SSC/HSC, CBSE/NCERT, and ICSE concepts with
 * Pune & India real-world contexts and multimodal visual parameters.
 */

export const CURRICULUM_TOPICS = Object.freeze([
  {
    id: 'phy-kinematics-metro',
    subject: 'Physics',
    board: 'Maharashtra SSC',
    grade: 'Class 9-10',
    title: 'Motion, Acceleration & Regenerative Braking',
    bilingual: {
      mr: 'गती आणि प्रवेग (Gati ani Praveg)',
      hi: 'गति और त्वरण (Gati aur Tvaran)'
    },
    formula: 'v = u + at  |  s = ut + 0.5at^2',
    objectives: [
      'Relate velocity-time slope to acceleration.',
      'Calculate stopping distance using uniform deceleration.',
      'Explain kinetic-to-electrical energy recovery in metro trains.'
    ],
    localContext: {
      pune: 'Pune Metro Aqua Line (Vanaz to Ramwadi) accelerates at 1.1 m/s^2 leaving Garware College station and recovers energy through regenerative braking.',
      ncert:
        'A suburban passenger train accelerates uniformly between two stations 1.2 km apart before decelerating smoothly.',
      olympiad:
        'Optimize jerk-limited trapezoidal velocity profiles between closely spaced urban transit stops.'
    },
    visualAid: {
      type: 'motion-graph',
      label: 'Velocity-Time Motion Lab',
      paramLabel: 'Acceleration (m/s^2)',
      min: 0.5,
      max: 3.0,
      step: 0.5,
      defaultVal: 1.5,
      unit: 'm/s^2'
    },
    prerequisites: ['Basic algebra', 'SI units of distance and time'],
    quiz: [
      {
        id: 'q-kin-1',
        difficulty: 'foundation',
        prompt:
          'A Pune Metro train starts from rest (u = 0) and accelerates at 1.5 m/s^2 for 10 s. What is its speed?',
        options: ['10 m/s', '15 m/s', '20 m/s', '7.5 m/s'],
        answerIndex: 1,
        explanation: 'Using v = u + at: v = 0 + (1.5)(10) = 15 m/s (54 km/h).',
        misconception: 'Remember to multiply acceleration by time rather than dividing or adding.'
      },
      {
        id: 'q-kin-2',
        difficulty: 'standard',
        prompt:
          'On a velocity-time graph, what physical quantity does the area under the line represent?',
        options: ['Acceleration', 'Displacement', 'Force', 'Momentum'],
        answerIndex: 1,
        explanation: 'Area = velocity * time, which yields displacement in meters.',
        misconception: 'Slope gives acceleration; area underneath the curve gives displacement.'
      },
      {
        id: 'q-kin-3',
        difficulty: 'challenge',
        prompt:
          'A train travelling at 20 m/s brakes uniformly at -2 m/s^2. How far does it travel before stopping?',
        options: ['50 m', '100 m', '200 m', '40 m'],
        answerIndex: 1,
        explanation: 'Using v^2 = u^2 + 2as: 0 = 400 + 2(-2)s, so 4s = 400 and s = 100 m.',
        misconception:
          'Check the factor of 2 in 2as; dividing 400 by 2 instead of 4 doubles the answer.'
      }
    ]
  },
  {
    id: 'math-trig-sinhagad',
    subject: 'Mathematics',
    board: 'Maharashtra SSC',
    grade: 'Class 10',
    title: 'Trigonometry: Heights & Angles of Elevation',
    bilingual: {
      mr: 'त्रिकोणमिती आणि उंची (Trikonmiti ani Unchi)',
      hi: 'त्रिकोणमिति और ऊँचाई (Trikonmiti aur Unchai)'
    },
    formula: 'tan(theta) = Opposite / Adjacent',
    objectives: [
      'Identify opposite, adjacent, and hypotenuse relative to angle theta.',
      'Apply tan, sin, and cos ratios to terrain elevation problems.',
      'Estimate inaccessible heights using clinometer angles.'
    ],
    localContext: {
      pune: 'Surveyors measuring the cliff height of Sinhagad Fort from the base trail use a 45-degree or 60-degree angle of elevation.',
      ncert: 'An observer 30 m away from a tower measures the angle of elevation to its top.',
      olympiad: 'Two-station parallax height estimation without horizontal baseline measurement.'
    },
    visualAid: {
      type: 'trig-triangle',
      label: 'Elevation Angle Explorer',
      paramLabel: 'Elevation Angle (deg)',
      min: 15,
      max: 75,
      step: 5,
      defaultVal: 45,
      unit: 'deg'
    },
    prerequisites: ['Right-angled triangles', 'Pythagoras theorem'],
    quiz: [
      {
        id: 'q-trig-1',
        difficulty: 'foundation',
        prompt:
          'If you stand 40 m from a fort wall and the angle of elevation is 45 degrees, what is the wall height?',
        options: ['20 m', '40 m', '80 m', '40 * sqrt(3) m'],
        answerIndex: 1,
        explanation: 'Since tan(45 deg) = 1, height = 40 * 1 = 40 m.',
        misconception: 'At 45 degrees, opposite and adjacent sides of a right triangle are equal.'
      },
      {
        id: 'q-trig-2',
        difficulty: 'standard',
        prompt: 'Which trigonometric ratio relates the opposite side to the hypotenuse?',
        options: ['tan(theta)', 'cos(theta)', 'sin(theta)', 'cot(theta)'],
        answerIndex: 2,
        explanation: 'sin(theta) = Opposite / Hypotenuse.',
        misconception: 'cos uses Adjacent / Hypotenuse; sin uses Opposite / Hypotenuse.'
      },
      {
        id: 'q-trig-3',
        difficulty: 'challenge',
        prompt:
          'From a point 30 m away, the top of a hill has elevation 60 deg. Using sqrt(3) = 1.73, what is its height?',
        options: ['17.3 m', '51.9 m', '30.0 m', '60.0 m'],
        answerIndex: 1,
        explanation: 'height = 30 * tan(60 deg) = 30 * 1.73 = 51.9 m.',
        misconception: 'tan(60 deg) is sqrt(3), not 1/sqrt(3) (which is tan 30 deg).'
      }
    ]
  },
  {
    id: 'phy-ohms-law-grid',
    subject: 'Physics',
    board: 'CBSE / NCERT',
    grade: 'Class 10-12',
    title: "Ohm's Law & Rooftop Solar Circuits",
    bilingual: {
      mr: 'ओहमचा नियम आणि विद्युत प्रवाह (Ohmcha Niyam)',
      hi: 'ओम का नियम और विद्युत परिपथ (Ohm ka Niyam)'
    },
    formula: 'V = I * R  |  P = V * I',
    objectives: [
      'Predict current changes when voltage or resistance varies.',
      'Compute electrical power dissipated across a resistor.',
      'Analyze safe load currents in campus solar micro-grids.'
    ],
    localContext: {
      pune: 'A 24 V rooftop solar study lamp bank in a Pune hostel drives current through LED load resistors.',
      ncert: 'A nichrome heating wire connected across a regulated DC power supply obeys V = IR.',
      olympiad:
        'Maximize power transfer when internal source resistance matches external load resistance.'
    },
    visualAid: {
      type: 'ohms-circuit',
      label: 'Interactive Circuit Simulator',
      paramLabel: 'Resistance (Ohms)',
      min: 2,
      max: 24,
      step: 2,
      defaultVal: 6,
      unit: 'Ohm'
    },
    prerequisites: ['Electric charge and potential difference'],
    quiz: [
      {
        id: 'q-ohm-1',
        difficulty: 'foundation',
        prompt: 'A 12 V battery is connected across a 4 Ohm resistor. What current flows?',
        options: ['48 A', '3 A', '0.33 A', '8 A'],
        answerIndex: 1,
        explanation: 'I = V / R = 12 / 4 = 3 A.',
        misconception: 'Divide voltage by resistance (V/R), do not multiply V and R.'
      },
      {
        id: 'q-ohm-2',
        difficulty: 'standard',
        prompt: 'If resistance doubles while voltage stays constant, what happens to the current?',
        options: ['Doubles', 'Halves', 'Quadruples', 'Stays the same'],
        answerIndex: 1,
        explanation: 'Current is inversely proportional to resistance when V is fixed (I = V/R).',
        misconception: 'Higher resistance restricts flow, reducing current.'
      },
      {
        id: 'q-ohm-3',
        difficulty: 'challenge',
        prompt: 'A 24 V solar panel pushes 2 A through a study fan. What power is consumed?',
        options: ['12 W', '48 W', '26 W', '96 W'],
        answerIndex: 1,
        explanation: 'Power P = V * I = 24 * 2 = 48 W.',
        misconception: 'Power is the product of voltage and current, not their quotient.'
      }
    ]
  },
  {
    id: 'bio-photosynthesis-sahyadri',
    subject: 'Biology',
    board: 'Maharashtra SSC',
    grade: 'Class 8-10',
    title: 'Photosynthesis & Sahyadri Forest Carbon Sink',
    bilingual: {
      mr: 'प्रकाशसंश्लेषण (Prakashsanshleshan)',
      hi: 'प्रकाश संश्लेषण (Prakash Sanshleshan)'
    },
    formula: '6CO2 + 6H2O + Light -> C6H12O6 + 6O2',
    objectives: [
      'Trace inputs (CO2, water, photons) and outputs (glucose, O2).',
      'Explain how light intensity and stomatal opening regulate rate.',
      'Connect local Western Ghats biodiversity to carbon capture.'
    ],
    localContext: {
      pune: 'Banyan and teak canopies across Vetal Tekdi and the Sahyadri hills absorb CO2 during monsoon mornings.',
      ncert: 'Chloroplasts inside mesophyll cells convert solar photons into chemical energy.',
      olympiad: 'Compare C3 and C4 carbon fixation efficiency under tropical noon heat.'
    },
    visualAid: {
      type: 'photosynthesis-flow',
      label: 'Chloroplast Energy Lab',
      paramLabel: 'Light Intensity (%)',
      min: 10,
      max: 100,
      step: 10,
      defaultVal: 70,
      unit: '%'
    },
    prerequisites: ['Plant cell structure', 'Stomata and transpiration'],
    quiz: [
      {
        id: 'q-bio-1',
        difficulty: 'foundation',
        prompt: 'Which gas is released as a byproduct during photosynthesis?',
        options: ['Nitrogen', 'Oxygen', 'Carbon monoxide', 'Methane'],
        answerIndex: 1,
        explanation: 'Splitting water molecules releases O2 gas into the atmosphere.',
        misconception: 'CO2 is taken in as a reactant; O2 is released as a product.'
      },
      {
        id: 'q-bio-2',
        difficulty: 'standard',
        prompt: 'Which pigment inside chloroplasts captures light energy?',
        options: ['Hemoglobin', 'Chlorophyll', 'Melanin', 'Keratin'],
        answerIndex: 1,
        explanation: 'Chlorophyll absorbs red and blue wavelengths to power synthesis.',
        misconception: 'Hemoglobin carries oxygen in blood; chlorophyll captures light in plants.'
      },
      {
        id: 'q-bio-3',
        difficulty: 'challenge',
        prompt: 'Why does photosynthesis plateau at very high light intensity if CO2 is scarce?',
        options: [
          'CO2 becomes the limiting factor',
          'Water turns into glucose directly',
          'Roots stop absorbing minerals',
          'Oxygen destroys chlorophyll immediately'
        ],
        answerIndex: 0,
        explanation: 'By Blackman law of limiting factors, scarce CO2 caps the Calvin cycle rate.',
        misconception: 'Adding more light cannot speed up reactions starved of carbon dioxide.'
      }
    ]
  },
  {
    id: 'cs-binary-search-library',
    subject: 'Computer Science',
    board: 'CBSE / ICSE',
    grade: 'Class 11-12',
    title: 'Binary Search & Algorithmic Complexity O(log n)',
    bilingual: {
      mr: 'द्विभाजन शोध (Dvibhajan Shodh)',
      hi: 'बाइनरी खोज (Binary Khoj)'
    },
    formula: 'Steps <= floor(log2(n)) + 1',
    objectives: [
      'Explain why input data must be sorted before binary search.',
      'Compare O(n) linear scan against O(log n) halving.',
      'Trace low, mid, and high pointers without integer overflow.'
    ],
    localContext: {
      pune: 'Searching a sorted 1,000-book catalog at Pune Nagar Wachan Mandir takes at most 10 comparisons instead of 1,000.',
      ncert: 'Locating a roll number in a sorted board exam merit list using divide-and-conquer.',
      olympiad: 'Binary search on the answer space for monotonic optimization problems.'
    },
    visualAid: {
      type: 'binary-search-steps',
      label: 'Halving Complexity Visualizer',
      paramLabel: 'Catalog Size (n)',
      min: 8,
      max: 1024,
      step: 64,
      defaultVal: 256,
      unit: 'items'
    },
    prerequisites: ['Arrays and indexing', 'Logarithms base 2'],
    quiz: [
      {
        id: 'q-cs-1',
        difficulty: 'foundation',
        prompt: 'What prerequisite must an array satisfy before running binary search?',
        options: [
          'All values must be positive',
          'It must be sorted in order',
          'Its length must be even',
          'It must contain no zeros'
        ],
        answerIndex: 1,
        explanation:
          'Binary search discards half the range based on ordering; unsorted data breaks this.',
        misconception: 'Array parity or sign does not matter; sorted order is essential.'
      },
      {
        id: 'q-cs-2',
        difficulty: 'standard',
        prompt: 'At most how many comparisons does binary search need for 1,024 sorted items?',
        options: ['512', '100', '11', '256'],
        answerIndex: 2,
        explanation: 'log2(1024) = 10, so at most 10 + 1 = 11 comparisons.',
        misconception:
          'Each step halves the search space, yielding logarithmic rather than linear cost.'
      },
      {
        id: 'q-cs-3',
        difficulty: 'challenge',
        prompt: 'Why is mid = low + Math.floor((high - low) / 2) preferred over (low + high) / 2?',
        options: [
          'It runs in O(1) instead of O(n)',
          'It avoids integer overflow when low + high is large',
          'It works on unsorted arrays',
          'It skips duplicate elements automatically'
        ],
        answerIndex: 1,
        explanation: 'Subtracting first keeps intermediate values within bounds.',
        misconception:
          'Both compute the same index mathematically, but (low + high) can overflow fixed-width ints.'
      }
    ]
  },
  {
    id: 'evs-water-conservation-indrayani',
    subject: 'Environmental Studies',
    board: 'Maharashtra SSC',
    grade: 'Class 6-10',
    title: 'Watershed Management & Monsoon Rain Harvesting',
    bilingual: {
      mr: 'जलसंधारण आणि पाणलोट क्षेत्र (Jalsandharan)',
      hi: 'जल संरक्षण और वर्षा जल संचयन (Jal Sanrakshan)'
    },
    formula: 'Harvested Liters = Roof Area (m^2) * Rain (mm) * Runoff Coeff',
    objectives: [
      'Compute annual rooftop rainwater harvesting potential.',
      'Differentiate surface runoff from groundwater recharge.',
      'Evaluate urban flood mitigation using permeable recharge pits.'
    ],
    localContext: {
      pune: 'With ~720 mm average monsoon rain in Pune, a 100 m^2 school roof with 0.85 runoff coeff captures 61,200 liters.',
      ncert: 'Contour bunding and check dams restore depleted village aquifers.',
      olympiad: 'Model watershed retention balance under erratic monsoon cloudbursts.'
    },
    visualAid: {
      type: 'watershed-balance',
      label: 'Rainwater Harvest Calculator',
      paramLabel: 'Roof Area (m^2)',
      min: 40,
      max: 240,
      step: 20,
      defaultVal: 100,
      unit: 'm^2'
    },
    prerequisites: ['Area and volume units (1 m^3 = 1000 L)'],
    quiz: [
      {
        id: 'q-evs-1',
        difficulty: 'foundation',
        prompt: '1 millimeter of rain falling on 1 square meter equals how many liters of water?',
        options: ['0.1 liter', '1 liter', '10 liters', '100 liters'],
        answerIndex: 1,
        explanation: '1 m^2 * 0.001 m = 0.001 m^3 = 1 liter.',
        misconception:
          'Millimeter times square meter converts directly to liters without extra powers of 10.'
      },
      {
        id: 'q-evs-2',
        difficulty: 'standard',
        prompt:
          'A 100 m^2 roof receives 500 mm rain with runoff coefficient 0.8. How much is harvested?',
        options: ['40,000 L', '50,000 L', '4,000 L', '80,000 L'],
        answerIndex: 0,
        explanation: '100 * 500 * 0.8 = 40,000 liters.',
        misconception:
          'Remember to multiply by the runoff coefficient (0.8) to account for evaporation/splash.'
      },
      {
        id: 'q-evs-3',
        difficulty: 'challenge',
        prompt: 'Why do recharge pits reduce both summer water scarcity and urban street flooding?',
        options: [
          'They divert excess storm runoff underground into aquifers',
          'They increase concrete paving over soil',
          'They evaporate groundwater faster',
          'They eliminate all monsoon clouds'
        ],
        answerIndex: 0,
        explanation: 'Permeable recharge pits slow peak storm flow and replenish the water table.',
        misconception: 'Concrete increases runoff and flooding; porous recharge pits absorb it.'
      }
    ]
  }
]);

/**
 * Returns all built-in localised curriculum topics.
 * @returns {Array}
 */
export function getCurriculumTopics() {
  return CURRICULUM_TOPICS;
}

/**
 * Looks up a curriculum topic by ID.
 * @param {string} topicId
 * @returns {object|null}
 */
export function getTopicById(topicId) {
  if (typeof topicId !== 'string' || !topicId.trim()) {
    return null;
  }
  return CURRICULUM_TOPICS.find((t) => t.id === topicId.trim()) || null;
}

/**
 * Filters curriculum topics by subject, board, and keyword query in a single pass.
 * @param {{subject?: string, board?: string, query?: string}} criteria
 * @returns {Array}
 */
export function filterCurriculum(criteria = {}) {
  const subject = typeof criteria.subject === 'string' ? criteria.subject.trim().toLowerCase() : '';
  const board = typeof criteria.board === 'string' ? criteria.board.trim().toLowerCase() : '';
  const query = typeof criteria.query === 'string' ? criteria.query.trim().toLowerCase() : '';

  return CURRICULUM_TOPICS.filter((topic) => {
    const matchesSubject = !subject || subject === 'all' || topic.subject.toLowerCase() === subject;
    const matchesBoard = !board || board === 'all' || topic.board.toLowerCase().includes(board);
    if (!matchesSubject || !matchesBoard) {
      return false;
    }
    if (!query) {
      return true;
    }
    const searchable = [
      topic.title,
      topic.subject,
      topic.board,
      topic.bilingual.mr,
      topic.bilingual.hi,
      topic.localContext.pune
    ]
      .join(' ')
      .toLowerCase();
    return searchable.includes(query);
  });
}

/**
 * Returns localised bilingual label for a topic based on selected language aid.
 * @param {object} topic
 * @param {'en'|'mr'|'hi'} languageAid
 * @returns {string}
 */
export function getLocalisedTerm(topic, languageAid = 'mr') {
  if (!topic || !topic.bilingual) {
    return '';
  }
  if (languageAid === 'hi') {
    return topic.bilingual.hi;
  }
  if (languageAid === 'en') {
    return topic.title;
  }
  return topic.bilingual.mr;
}
