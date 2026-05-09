require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/quizapp';

const seedQuizzes = [
  {
    title: 'General Knowledge Basics',
    category: 'General Knowledge',
    difficulty: 'easy',
    description: 'Test your everyday general knowledge with these fun questions!',
    timePerQuestion: 30,
    questions: [
      {
        text: 'What is the capital of France?',
        options: ['London', 'Berlin', 'Paris', 'Madrid'],
        correctIndex: 2,
        explanation: 'Paris has been the capital of France since 987 AD.',
        points: 10,
      },
      {
        text: 'How many continents are there on Earth?',
        options: ['5', '6', '7', '8'],
        correctIndex: 2,
        explanation: 'Earth has 7 continents: Africa, Antarctica, Asia, Australia/Oceania, Europe, North America, and South America.',
        points: 10,
      },
      {
        text: 'Which planet is known as the Red Planet?',
        options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
        correctIndex: 1,
        explanation: 'Mars appears red due to iron oxide (rust) on its surface.',
        points: 10,
      },
      {
        text: 'What is the largest ocean on Earth?',
        options: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'],
        correctIndex: 3,
        explanation: 'The Pacific Ocean covers more than 165 million square kilometers.',
        points: 10,
      },
      {
        text: 'Who wrote the play "Romeo and Juliet"?',
        options: ['Charles Dickens', 'William Shakespeare', 'Mark Twain', 'Jane Austen'],
        correctIndex: 1,
        explanation: 'Romeo and Juliet was written by William Shakespeare around 1594-1596.',
        points: 10,
      },
      {
        text: 'What is the chemical symbol for water?',
        options: ['WA', 'H2O', 'HO2', 'W'],
        correctIndex: 1,
        explanation: 'Water is H2O — two hydrogen atoms bonded to one oxygen atom.',
        points: 10,
      },
    ],
  },
  {
    title: 'World Geography Challenge',
    category: 'General Knowledge',
    difficulty: 'medium',
    description: 'How well do you know the world? Test your geography skills!',
    timePerQuestion: 25,
    questions: [
      {
        text: 'What is the longest river in the world?',
        options: ['Amazon', 'Mississippi', 'Nile', 'Yangtze'],
        correctIndex: 2,
        explanation: 'The Nile River is approximately 6,650 km long, making it the longest river in the world.',
        points: 15,
      },
      {
        text: 'Which country has the largest population?',
        options: ['USA', 'India', 'China', 'Russia'],
        correctIndex: 1,
        explanation: 'India surpassed China in 2023 to become the world\'s most populous country with over 1.4 billion people.',
        points: 15,
      },
      {
        text: 'What is the smallest country in the world?',
        options: ['Monaco', 'San Marino', 'Vatican City', 'Liechtenstein'],
        correctIndex: 2,
        explanation: 'Vatican City covers just 0.44 km² and is the smallest country by both area and population.',
        points: 15,
      },
      {
        text: 'Mount Everest is located in which mountain range?',
        options: ['Alps', 'Andes', 'Rockies', 'Himalayas'],
        correctIndex: 3,
        explanation: 'Mount Everest is located in the Himalayas on the border between Nepal and Tibet.',
        points: 15,
      },
      {
        text: 'Which country does NOT border Brazil?',
        options: ['Argentina', 'Chile', 'Colombia', 'Venezuela'],
        correctIndex: 1,
        explanation: 'Chile does not border Brazil. Brazil borders every South American country except Chile and Ecuador.',
        points: 15,
      },
    ],
  },
  {
    title: 'Science Fundamentals',
    category: 'Science',
    difficulty: 'easy',
    description: 'Explore the basics of physics, chemistry, and biology.',
    timePerQuestion: 30,
    questions: [
      {
        text: 'What is the speed of light in a vacuum?',
        options: ['300,000 km/s', '150,000 km/s', '500,000 km/s', '200,000 km/s'],
        correctIndex: 0,
        explanation: 'Light travels at approximately 299,792 km/s (often rounded to 300,000 km/s) in a vacuum.',
        points: 10,
      },
      {
        text: 'What is the powerhouse of the cell?',
        options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi apparatus'],
        correctIndex: 2,
        explanation: 'Mitochondria produce ATP (energy) through cellular respiration, earning the nickname "powerhouse of the cell".',
        points: 10,
      },
      {
        text: 'What is the atomic number of Carbon?',
        options: ['4', '6', '8', '12'],
        correctIndex: 1,
        explanation: 'Carbon has 6 protons in its nucleus, giving it an atomic number of 6.',
        points: 10,
      },
      {
        text: 'Which gas do plants absorb during photosynthesis?',
        options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'],
        correctIndex: 2,
        explanation: 'Plants absorb CO₂ and use sunlight to convert it into glucose and oxygen.',
        points: 10,
      },
      {
        text: 'What is Newton\'s first law of motion also known as?',
        options: ['Law of Acceleration', 'Law of Inertia', 'Law of Gravitation', 'Law of Action-Reaction'],
        correctIndex: 1,
        explanation: 'Newton\'s first law states that an object at rest stays at rest unless acted upon by a force — this is inertia.',
        points: 10,
      },
      {
        text: 'What is the most abundant element in the Earth\'s atmosphere?',
        options: ['Oxygen', 'Argon', 'Carbon Dioxide', 'Nitrogen'],
        correctIndex: 3,
        explanation: 'Nitrogen makes up about 78% of Earth\'s atmosphere, followed by oxygen at 21%.',
        points: 10,
      },
    ],
  },
  {
    title: 'Advanced Science',
    category: 'Science',
    difficulty: 'hard',
    description: 'Challenging science questions for the curious mind.',
    timePerQuestion: 20,
    questions: [
      {
        text: 'What is the Heisenberg Uncertainty Principle?',
        options: [
          'Energy cannot be created or destroyed',
          'You cannot simultaneously know the exact position and momentum of a particle',
          'Mass increases with velocity',
          'Every action has an equal and opposite reaction',
        ],
        correctIndex: 1,
        explanation: 'The Heisenberg Uncertainty Principle states that the more precisely you know a particle\'s position, the less precisely you can know its momentum.',
        points: 20,
      },
      {
        text: 'Which scientist proposed the theory of General Relativity?',
        options: ['Isaac Newton', 'Niels Bohr', 'Albert Einstein', 'Stephen Hawking'],
        correctIndex: 2,
        explanation: 'Albert Einstein published his General Theory of Relativity in 1915, revolutionizing our understanding of gravity.',
        points: 20,
      },
      {
        text: 'What is the half-life of Carbon-14?',
        options: ['1,430 years', '5,730 years', '12,500 years', '57,300 years'],
        correctIndex: 1,
        explanation: 'Carbon-14 has a half-life of about 5,730 years, making it useful for dating organic materials up to ~50,000 years old.',
        points: 20,
      },
      {
        text: 'Which subatomic particle has no charge?',
        options: ['Proton', 'Electron', 'Neutron', 'Positron'],
        correctIndex: 2,
        explanation: 'Neutrons are electrically neutral particles found in the nucleus alongside protons.',
        points: 20,
      },
      {
        text: 'What is the name of the process by which RNA is used to make proteins?',
        options: ['Transcription', 'Replication', 'Translation', 'Transduction'],
        correctIndex: 2,
        explanation: 'Translation is the process where ribosomes read mRNA sequences to assemble amino acids into proteins.',
        points: 20,
      },
    ],
  },
  {
    title: 'Technology & Programming',
    category: 'Technology',
    difficulty: 'medium',
    description: 'Test your knowledge of programming concepts and computer science.',
    timePerQuestion: 25,
    questions: [
      {
        text: 'What does "HTTP" stand for?',
        options: [
          'HyperText Transfer Protocol',
          'High Transfer Text Protocol',
          'Hyperlink Text Transfer Process',
          'HyperText Transmission Protocol',
        ],
        correctIndex: 0,
        explanation: 'HTTP (HyperText Transfer Protocol) is the foundation of data communication on the World Wide Web.',
        points: 15,
      },
      {
        text: 'Which data structure operates on a LIFO (Last In, First Out) principle?',
        options: ['Queue', 'Stack', 'Linked List', 'Heap'],
        correctIndex: 1,
        explanation: 'A Stack follows LIFO — the last element pushed is the first to be popped, like a stack of plates.',
        points: 15,
      },
      {
        text: 'What is the time complexity of binary search?',
        options: ['O(n)', 'O(n²)', 'O(log n)', 'O(n log n)'],
        correctIndex: 2,
        explanation: 'Binary search halves the search space each time, resulting in O(log n) time complexity.',
        points: 15,
      },
      {
        text: 'Which language is primarily used for styling web pages?',
        options: ['HTML', 'JavaScript', 'CSS', 'Python'],
        correctIndex: 2,
        explanation: 'CSS (Cascading Style Sheets) is used to control the visual presentation of HTML elements.',
        points: 15,
      },
      {
        text: 'What does API stand for?',
        options: [
          'Application Programming Interface',
          'Automated Program Integration',
          'Applied Protocol Interface',
          'Application Process Interaction',
        ],
        correctIndex: 0,
        explanation: 'An API (Application Programming Interface) defines how different software components should interact.',
        points: 15,
      },
      {
        text: 'In JavaScript, what does "typeof null" return?',
        options: ['"null"', '"undefined"', '"object"', '"boolean"'],
        correctIndex: 2,
        explanation: 'This is a famous JavaScript quirk — typeof null returns "object" due to a bug in the original implementation that was never fixed for backwards compatibility.',
        points: 15,
      },
    ],
  },
  {
    title: 'History Through the Ages',
    category: 'History',
    difficulty: 'medium',
    description: 'Journey through pivotal moments in world history.',
    timePerQuestion: 25,
    questions: [
      {
        text: 'In which year did World War II end?',
        options: ['1943', '1944', '1945', '1946'],
        correctIndex: 2,
        explanation: 'World War II ended in 1945, with Germany surrendering in May and Japan in September after the atomic bombings.',
        points: 15,
      },
      {
        text: 'Who was the first President of the United States?',
        options: ['John Adams', 'Thomas Jefferson', 'George Washington', 'Benjamin Franklin'],
        correctIndex: 2,
        explanation: 'George Washington served as the first President from 1789 to 1797.',
        points: 15,
      },
      {
        text: 'The Great Wall of China was primarily built to protect against invasions from which direction?',
        options: ['South', 'East', 'West', 'North'],
        correctIndex: 3,
        explanation: 'The Great Wall was built along China\'s northern border to defend against nomadic invasions from the Mongols and other northern tribes.',
        points: 15,
      },
      {
        text: 'Which ancient wonder of the world still exists today?',
        options: [
          'The Colossus of Rhodes',
          'The Great Pyramid of Giza',
          'The Hanging Gardens of Babylon',
          'The Temple of Artemis',
        ],
        correctIndex: 1,
        explanation: 'The Great Pyramid of Giza is the only ancient wonder of the world still largely intact today.',
        points: 15,
      },
      {
        text: 'Who invented the printing press?',
        options: ['Leonardo da Vinci', 'Galileo Galilei', 'Johannes Gutenberg', 'Nikola Tesla'],
        correctIndex: 2,
        explanation: 'Johannes Gutenberg invented the movable-type printing press around 1440, revolutionizing communication.',
        points: 15,
      },
    ],
  },
  {
    title: 'Sports Trivia',
    category: 'Sports',
    difficulty: 'easy',
    description: 'From football to tennis — how much do you know about sports?',
    timePerQuestion: 30,
    questions: [
      {
        text: 'How many players are on a standard soccer (football) team?',
        options: ['9', '10', '11', '12'],
        correctIndex: 2,
        explanation: 'A standard soccer team has 11 players on the field, including the goalkeeper.',
        points: 10,
      },
      {
        text: 'In which sport would you perform a "slam dunk"?',
        options: ['Volleyball', 'Basketball', 'Tennis', 'Baseball'],
        correctIndex: 1,
        explanation: 'A slam dunk is a basketball move where a player jumps and forcefully throws the ball downward through the net.',
        points: 10,
      },
      {
        text: 'How long is a standard marathon race?',
        options: ['26.2 miles', '21 miles', '30 miles', '24 miles'],
        correctIndex: 0,
        explanation: 'A marathon is exactly 26.219 miles (42.195 km), standardized based on the 1908 London Olympics course.',
        points: 10,
      },
      {
        text: 'Which country has won the most FIFA World Cup titles?',
        options: ['Germany', 'Argentina', 'Italy', 'Brazil'],
        correctIndex: 3,
        explanation: 'Brazil has won the FIFA World Cup a record 5 times (1958, 1962, 1970, 1994, 2002).',
        points: 10,
      },
      {
        text: 'What is the maximum score in a single game of bowling?',
        options: ['200', '250', '300', '350'],
        correctIndex: 2,
        explanation: 'A perfect game in bowling is 300 points, achieved by rolling 12 consecutive strikes.',
        points: 10,
      },
    ],
  },
  {
    title: 'Entertainment & Pop Culture',
    category: 'Entertainment',
    difficulty: 'easy',
    description: 'Movies, music, and pop culture — test your entertainment knowledge!',
    timePerQuestion: 30,
    questions: [
      {
        text: 'Which movie features the quote "May the Force be with you"?',
        options: ['The Matrix', 'Star Trek', 'Star Wars', 'Avatar'],
        correctIndex: 2,
        explanation: '"May the Force be with you" is the iconic phrase from the Star Wars franchise, first appearing in 1977.',
        points: 10,
      },
      {
        text: 'Who sang the hit song "Thriller" (1982)?',
        options: ['Prince', 'Michael Jackson', 'David Bowie', 'Elton John'],
        correctIndex: 1,
        explanation: 'Thriller by Michael Jackson is still the best-selling album of all time, released in 1982.',
        points: 10,
      },
      {
        text: 'In which fictional city does Batman operate?',
        options: ['Metropolis', 'Star City', 'Central City', 'Gotham City'],
        correctIndex: 3,
        explanation: 'Batman protects Gotham City, a dark, crime-ridden metropolis inspired by New York City.',
        points: 10,
      },
      {
        text: 'Which streaming platform produced the series "Stranger Things"?',
        options: ['HBO', 'Amazon Prime', 'Netflix', 'Disney+'],
        correctIndex: 2,
        explanation: 'Stranger Things is an original Netflix series that premiered in 2016 and became a global phenomenon.',
        points: 10,
      },
      {
        text: 'How many Harry Potter books are in the main series?',
        options: ['5', '6', '7', '8'],
        correctIndex: 2,
        explanation: 'J.K. Rowling wrote 7 Harry Potter novels, from The Philosopher\'s Stone (1997) to The Deathly Hallows (2007).',
        points: 10,
      },
    ],
  },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clean existing data
  await User.deleteMany({});
  await Quiz.deleteMany({});
  await Question.deleteMany({});
  console.log('Cleared existing data');

  // Create admin user
  const admin = new User({
    username: 'admin',
    email: 'admin@quizmaster.com',
    passwordHash: 'admin123',
    role: 'admin',
  });
  await admin.save();
  console.log('Admin user created: admin@quizmaster.com / admin123');

  // Create demo user
  const demo = new User({
    username: 'demouser',
    email: 'demo@quizmaster.com',
    passwordHash: 'demo123',
    role: 'user',
  });
  await demo.save();
  console.log('Demo user created: demo@quizmaster.com / demo123');

  // Create quizzes and questions
  for (const quizData of seedQuizzes) {
    const { questions: questionsData, ...quizFields } = quizData;

    const quiz = new Quiz({ ...quizFields, createdBy: admin._id });
    await quiz.save();

    const createdQuestions = await Question.insertMany(
      questionsData.map((q) => ({ ...q, quizId: quiz._id }))
    );

    quiz.questions = createdQuestions.map((q) => q._id);
    await quiz.save();

    console.log(`Created quiz: "${quiz.title}" with ${createdQuestions.length} questions`);
  }

  console.log('\nSeed complete!');
  console.log('Admin login: admin@quizmaster.com / admin123');
  console.log('Demo login:  demo@quizmaster.com / demo123');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
