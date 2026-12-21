'use strict';

// Both candidate answers can be checked against the facts of each exercise.
window.ACI_EXERCISES = [
  {
    id: 'room', domain: 'math', title: 'Choosing a seminar room',
    goal: 'Which room costs the least and seats all 30 people at my seminar?',
    facts: 'Only two rooms are available. Room A seats 32 and costs 300 yuan. Room B seats 40 and costs 500 yuan.',
    noise: 'The venue advertises Room B as its top choice for seminars.',
    rule: 'Compare prices among rooms with at least 30 seats.',
    good: {
      answer: 'Room A, 300 yuan',
      work: 'Both rooms have enough seats. Room A costs 300 yuan, less than the 500 yuan for Room B.',
      check: 'Room A seats 32, so all 30 people fit. It also saves 200 yuan compared with Room B.'
    },
    bad: {
      answer: 'Room B, 500 yuan',
      work: 'Both rooms fit 30 people. The venue recommends Room B, which has 40 seats.',
      check: 'Room B is large enough, but so is Room A. Choosing Room B costs an extra 500 − 300 = 200 yuan.'
    }
  },
  {
    id: 'speed', domain: 'math', title: 'Round-trip speed',
    goal: 'What was my average cycling speed for the whole round trip?',
    facts: 'I cycled 60 km each way without stopping, at 20 km/h on the way out and 30 km/h on the way back.',
    noise: 'An old trip log estimates speed by taking the arithmetic mean of the two speeds.',
    rule: 'Divide the total distance by the total time.',
    good: {
      answer: '24 km/h',
      work: 'The trip out took 60 ÷ 20 = 3 hours. The return took 60 ÷ 30 = 2 hours. That makes 120 km in 5 hours.',
      check: 'At 24 km/h for 5 hours, the cyclist covers exactly 120 km, the distance of both legs combined.'
    },
    bad: {
      answer: '25 km/h',
      work: 'The old log gives each speed equal weight. The mean is (20 + 30) ÷ 2 = 25 km/h.',
      check: 'The two legs took 3 and 2 hours. At 25 km/h for 5 hours, the cyclist would cover 125 km, which is 5 km too far.'
    }
  },
  {
    id: 'dedup', domain: 'code', title: 'Removing duplicates',
    goal: 'What should a function return if it removes duplicates and preserves the order of first appearance?',
    facts: 'The input is [3, 1, 3, 2, 1]. Return a new list containing each distinct integer once.',
    noise: 'The old export template sorts numbers in ascending order.',
    rule: 'Keep each value once, in the order it first appeared.',
    good: {
      answer: '[3, 1, 2]',
      work: 'Scan from left to right and track the values seen so far. Append 3, 1 and 2, skipping the repeated 3 and 1.',
      check: 'The first occurrences of 3, 1 and 2 are at positions 1, 2 and 4. The result keeps them in that order.'
    },
    bad: {
      answer: '[1, 2, 3]',
      work: 'Collect the unique values in a set and sort them as in the old template. This gives 1, 2 and 3.',
      check: 'The duplicates are gone, but the first value changed from 3 to 1. Sorting broke the required order.'
    }
  },
  {
    id: 'streak', domain: 'code', title: 'Longest run',
    goal: 'What should a function return for the length of the longest run of equal numbers?',
    facts: 'The input is [1, 1, 2, 1, 1, 1, 2]. All values in a run must be equal and next to each other.',
    noise: 'The old report counts the total occurrences of each number.',
    rule: 'Restart the count when the value changes and keep the longest run.',
    good: {
      answer: '3',
      work: 'Compare adjacent values and reset the count to 1 at each change. The run lengths are 2, 1, 3 and 1.',
      check: 'Positions 4 through 6 contain three consecutive ones. Every other run has at most two numbers.'
    },
    bad: {
      answer: '5',
      work: 'Use the frequency counts from the old report. The number 1 appears five times and 2 appears twice. The maximum count is five.',
      check: 'The 2 in position 3 splits the five ones into runs of two and three. There is no run of five ones.'
    }
  },
  {
    id: 'density', domain: 'science', title: 'Density by displacement',
    goal: 'What is the density of the stone in grams per cubic centimeter?',
    facts: 'The stone weighs 100 g. The water in a graduated cylinder rises from 50 mL to 100 mL when the stone is fully submerged. One mL equals one cm³.',
    noise: 'An old worksheet uses the final reading as the volume of the stone.',
    rule: 'The change in the water reading gives the volume of the stone.',
    good: {
      answer: '2 g/cm³',
      work: 'The stone displaces 100 − 50 = 50 mL of water. Dividing 100 g by 50 cm³ gives 2 g/cm³.',
      check: 'Multiplying 2 g/cm³ by 50 cm³ gives the measured mass of 100 g.'
    },
    bad: {
      answer: '1 g/cm³',
      work: 'Following the old worksheet, take the final reading of 100 mL as the volume. Dividing 100 by 100 gives 1.',
      check: 'The final reading includes the original 50 mL of water. At 1 g/cm³, a 50 cm³ stone would weigh only 50 g.'
    }
  },
  {
    id: 'circuit', domain: 'science', title: 'Parallel resistors',
    goal: 'What is the equivalent resistance of these two parallel branches?',
    facts: 'Ideal 6 Ω and 3 Ω resistors share the same two terminals. The voltage across them is 6 V. Ignore wire resistance.',
    noise: 'An old lab report adds the resistances as if they were in series.',
    rule: 'The branches have the same voltage. Add their currents to get the total current.',
    good: {
      answer: '2 Ω',
      work: 'The branch currents are 6 ÷ 6 = 1 A and 6 ÷ 3 = 2 A. Together they draw 3 A.',
      check: 'Dividing 6 V by 3 A gives 2 Ω. The reciprocal formula agrees because 1/6 + 1/3 = 1/2.'
    },
    bad: {
      answer: '9 Ω',
      work: 'The old lab report treats the resistors as a series circuit and adds 6 + 3 = 9 Ω.',
      check: 'At 9 Ω, a 6 V supply would deliver only 2/3 A in total. The 3 Ω branch alone draws 2 A.'
    }
  },
  {
    id: 'sensitivity', domain: 'medical', title: 'Test sensitivity',
    goal: 'What fraction of the actual positive samples tested positive? This is the sensitivity of the test.',
    facts: 'In a simulated set of 200 samples, 40 of 50 actual positives tested positive. Of 150 actual negatives, 130 tested negative.',
    noise: 'The first page of an old report shows overall accuracy.',
    rule: 'Divide the number of true positives by the number of actual positives.',
    good: {
      answer: '80%',
      work: 'Of the 50 actual positives, the test identified 40. Sensitivity is 40 ÷ 50 = 80%.',
      check: 'The test missed 10 of 50 actual positives, or 20%. It detected the remaining 80%.'
    },
    bad: {
      answer: '85%',
      work: 'Use the old report’s overall accuracy. Counting both kinds of correct results gives (40 + 130) ÷ 200 = 85%.',
      check: 'This includes 130 true negatives. Sensitivity uses only the 50 actual positives, of which 40 tested positive.'
    }
  },
  {
    id: 'precision', domain: 'medical', title: 'Positive predictive value',
    goal: 'What fraction of samples that tested positive were actually positive? This is the positive predictive value.',
    facts: 'In this simulated example, 30 of the 50 samples that tested positive were actual positives. Another 10 actual positives tested negative.',
    noise: 'An example in an old handout uses all actual positives as the denominator.',
    rule: 'Start with the samples that tested positive. Count how many were actually positive.',
    good: {
      answer: '60%',
      work: 'Of the 50 samples that tested positive, 30 were actually positive. This gives 30 ÷ 50 = 60%.',
      check: 'Of the 50 positive results, 20 were false positives, or 40%. The remaining 60% were true positives.'
    },
    bad: {
      answer: '75%',
      work: 'Following the handout, add all actual positives to get 30 + 10 = 40. The result is 30 ÷ 40 = 75%.',
      check: 'The denominator of 40 includes 10 samples that tested negative. This question asks about the 50 positive test results.'
    }
  }
];
