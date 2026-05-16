INSERT INTO questions (category, type, difficulty, description, options, answer, time_limit) VALUES

-- ========================= MATH (extra) =========================

-- EASY
('Math', 'multipleChoice', 'EASY', 'What is 9 x 6?', ARRAY['45', '54', '56', '63'], '1', 15000),
('Math', 'multipleChoice', 'EASY', 'What is 100 divided by 4?', ARRAY['20', '25', '30', '50'], '1', 15000),
('Math', 'T/F', 'EASY', 'An octagon has 8 sides.', NULL, 'true', 15000),
('Math', 'T/F', 'EASY', 'The number 15 is a prime number.', NULL, 'false', 15000),
('Math', 'fillInBlank', 'EASY', 'What is 50% of 80?', NULL, '40', 15000),
('Math', 'fillInBlank', 'EASY', 'How many centimeters are in one meter?', NULL, '100', 15000),
('Math', 'multipleChoice', 'EASY', 'What shape has three sides?', ARRAY['Square', 'Triangle', 'Pentagon', 'Circle'], '1', 15000),
('Math', 'multipleChoice', 'EASY', 'What is 12 x 12?', ARRAY['124', '132', '144', '156'], '2', 15000),
('Math', 'T/F', 'EASY', 'Parallel lines never meet.', NULL, 'true', 15000),
('Math', 'fillInBlank', 'EASY', 'What is the Roman numeral for 50?', NULL, 'L', 15000),

-- MEDIUM
('Math', 'multipleChoice', 'MEDIUM', 'What is the area of a circle with radius 5? (Use pi = 3.14)', ARRAY['31.4', '78.5', '157', '50'], '1', 20000),
('Math', 'multipleChoice', 'MEDIUM', 'What is the cube root of 27?', ARRAY['2', '3', '4', '9'], '1', 20000),
('Math', 'T/F', 'MEDIUM', 'The Fibonacci sequence starts with 0 and 1.', NULL, 'true', 20000),
('Math', 'T/F', 'MEDIUM', 'A trapezoid has two pairs of parallel sides.', NULL, 'false', 20000),
('Math', 'fillInBlank', 'MEDIUM', 'What is the value of pi to two decimal places?', NULL, '3.14', 20000),
('Math', 'fillInBlank', 'MEDIUM', 'What is 7 factorial (7!)?', NULL, '5040', 25000),
('Math', 'multipleChoice', 'MEDIUM', 'What is the least common multiple of 4 and 6?', ARRAY['8', '10', '12', '24'], '2', 20000),
('Math', 'multipleChoice', 'MEDIUM', 'How many faces does a dodecahedron have?', ARRAY['8', '10', '12', '20'], '2', 25000),

-- HARD
('Math', 'multipleChoice', 'HARD', 'What is the derivative of sin(x)?', ARRAY['cos(x)', '-cos(x)', 'sin(x)', '-sin(x)'], '0', 25000),
('Math', 'multipleChoice', 'HARD', 'What is the sum of the first 100 positive integers?', ARRAY['4950', '5050', '5150', '10000'], '1', 25000),
('Math', 'T/F', 'HARD', 'Every even number greater than 2 can be expressed as the sum of two primes (Goldbach''s conjecture) has been proven true.', NULL, 'false', 30000),
('Math', 'T/F', 'HARD', 'The set of real numbers is countably infinite.', NULL, 'false', 25000),
('Math', 'fillInBlank', 'HARD', 'In modular arithmetic, what is 17 mod 5?', NULL, '2', 25000),
('Math', 'fillInBlank', 'HARD', 'What is the name of the theorem that states every integer greater than 1 has a unique prime factorization?', NULL, 'fundamental theorem of arithmetic', 30000),
('Math', 'multipleChoice', 'HARD', 'What is i^2, where i is the imaginary unit?', ARRAY['1', '-1', 'i', '-i'], '1', 25000),

-- ========================= SCIENCE (extra) =========================

-- EASY
('Science', 'multipleChoice', 'EASY', 'What is the closest star to Earth?', ARRAY['Proxima Centauri', 'The Sun', 'Sirius', 'Alpha Centauri'], '1', 15000),
('Science', 'multipleChoice', 'EASY', 'What gas do humans breathe out?', ARRAY['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Helium'], '2', 15000),
('Science', 'T/F', 'EASY', 'The Moon produces its own light.', NULL, 'false', 15000),
('Science', 'T/F', 'EASY', 'Humans have 206 bones in their body.', NULL, 'true', 15000),
('Science', 'fillInBlank', 'EASY', 'What planet is closest to the Sun?', NULL, 'Mercury', 15000),
('Science', 'fillInBlank', 'EASY', 'How many bones are in the adult human body?', NULL, '206', 15000),
('Science', 'multipleChoice', 'EASY', 'What is the hardest natural substance on Earth?', ARRAY['Gold', 'Iron', 'Diamond', 'Quartz'], '2', 15000),
('Science', 'multipleChoice', 'EASY', 'What do you call a scientist who studies weather?', ARRAY['Geologist', 'Meteorologist', 'Biologist', 'Astronomer'], '1', 15000),
('Science', 'T/F', 'EASY', 'Bats are blind.', NULL, 'false', 15000),
('Science', 'fillInBlank', 'EASY', 'What is the center of an atom called?', NULL, 'nucleus', 15000),

-- MEDIUM
('Science', 'multipleChoice', 'MEDIUM', 'What is the chemical formula for table salt?', ARRAY['NaO', 'NaCl', 'KCl', 'CaCl'], '1', 20000),
('Science', 'multipleChoice', 'MEDIUM', 'What organ in the body produces insulin?', ARRAY['Liver', 'Kidney', 'Pancreas', 'Stomach'], '2', 20000),
('Science', 'T/F', 'MEDIUM', 'Pluto is classified as a dwarf planet.', NULL, 'true', 20000),
('Science', 'T/F', 'MEDIUM', 'Red blood cells carry oxygen using a protein called hemoglobin.', NULL, 'true', 20000),
('Science', 'fillInBlank', 'MEDIUM', 'What is the unit of electrical resistance?', NULL, 'ohm', 20000),
('Science', 'fillInBlank', 'MEDIUM', 'What element does O represent on the periodic table?', NULL, 'oxygen', 20000),
('Science', 'multipleChoice', 'MEDIUM', 'What layer of the atmosphere do we live in?', ARRAY['Stratosphere', 'Troposphere', 'Mesosphere', 'Thermosphere'], '1', 20000),
('Science', 'multipleChoice', 'MEDIUM', 'How many chromosomes do humans have?', ARRAY['23', '44', '46', '48'], '2', 20000),

-- HARD
('Science', 'multipleChoice', 'HARD', 'What is the most abundant element in the universe?', ARRAY['Helium', 'Hydrogen', 'Oxygen', 'Carbon'], '1', 25000),
('Science', 'multipleChoice', 'HARD', 'What phenomenon explains why light bends when passing through a prism?', ARRAY['Reflection', 'Diffraction', 'Refraction', 'Absorption'], '2', 25000),
('Science', 'T/F', 'HARD', 'Mitochondrial DNA is inherited from both parents.', NULL, 'false', 25000),
('Science', 'T/F', 'HARD', 'Absolute zero is 0 degrees Celsius.', NULL, 'false', 25000),
('Science', 'fillInBlank', 'HARD', 'What is the SI unit of force?', NULL, 'newton', 25000),
('Science', 'fillInBlank', 'HARD', 'What particle is exchanged between quarks to mediate the strong force?', NULL, 'gluon', 30000),
('Science', 'multipleChoice', 'HARD', 'What is the Chandrasekhar limit approximately equal to?', ARRAY['0.5 solar masses', '1.0 solar masses', '1.4 solar masses', '3.0 solar masses'], '2', 30000),

-- ========================= HISTORY (extra) =========================

-- EASY
('History', 'multipleChoice', 'EASY', 'Who discovered America in 1492?', ARRAY['Vasco da Gama', 'Christopher Columbus', 'Ferdinand Magellan', 'Amerigo Vespucci'], '1', 15000),
('History', 'multipleChoice', 'EASY', 'What was the name of the war between England and France that lasted over 100 years?', ARRAY['Thirty Years War', 'Seven Years War', 'Hundred Years War', 'War of the Roses'], '2', 15000),
('History', 'T/F', 'EASY', 'Julius Caesar was a Roman emperor.', NULL, 'false', 15000),
('History', 'T/F', 'EASY', 'World War I began in 1914.', NULL, 'true', 15000),
('History', 'fillInBlank', 'EASY', 'What city was divided by a wall from 1961 to 1989?', NULL, 'Berlin', 15000),
('History', 'fillInBlank', 'EASY', 'What was the last name of the brothers who flew the first airplane?', NULL, 'Wright', 15000),
('History', 'multipleChoice', 'EASY', 'Which civilization built Machu Picchu?', ARRAY['Aztec', 'Maya', 'Inca', 'Olmec'], '2', 15000),
('History', 'multipleChoice', 'EASY', 'What was the name of the ship that carried the Pilgrims to America?', ARRAY['Santa Maria', 'Mayflower', 'Endeavour', 'Beagle'], '1', 15000),
('History', 'T/F', 'EASY', 'The Renaissance began in Italy.', NULL, 'true', 15000),

-- MEDIUM
('History', 'multipleChoice', 'MEDIUM', 'Which country was the first to grant women the right to vote?', ARRAY['United States', 'United Kingdom', 'New Zealand', 'France'], '2', 20000),
('History', 'multipleChoice', 'MEDIUM', 'What was the largest empire in history by land area?', ARRAY['Roman Empire', 'British Empire', 'Mongol Empire', 'Ottoman Empire'], '2', 20000),
('History', 'T/F', 'MEDIUM', 'The Aztec Empire was located in present-day Mexico.', NULL, 'true', 20000),
('History', 'T/F', 'MEDIUM', 'The printing press was invented by Johannes Gutenberg.', NULL, 'true', 20000),
('History', 'fillInBlank', 'MEDIUM', 'What event triggered the start of World War I?', NULL, 'assassination of Archduke Franz Ferdinand', 25000),
('History', 'fillInBlank', 'MEDIUM', 'What year did the United States declare independence?', NULL, '1776', 20000),
('History', 'multipleChoice', 'MEDIUM', 'Who was the Egyptian queen known for her beauty and relationship with Julius Caesar and Mark Antony?', ARRAY['Nefertiti', 'Cleopatra', 'Hatshepsut', 'Isis'], '1', 20000),
('History', 'multipleChoice', 'MEDIUM', 'What was the code name for the Allied invasion of Normandy?', ARRAY['Operation Barbarossa', 'Operation Overlord', 'Operation Market Garden', 'Operation Torch'], '1', 20000),

-- HARD
('History', 'multipleChoice', 'HARD', 'What year did Constantinople fall to the Ottoman Turks?', ARRAY['1389', '1421', '1453', '1492'], '2', 30000),
('History', 'multipleChoice', 'HARD', 'Which dynasty ruled China for the longest period?', ARRAY['Han', 'Tang', 'Zhou', 'Ming'], '2', 30000),
('History', 'T/F', 'HARD', 'The Hundred Years War lasted exactly 100 years.', NULL, 'false', 25000),
('History', 'T/F', 'HARD', 'Samurai warriors followed a code called Bushido.', NULL, 'true', 25000),
('History', 'fillInBlank', 'HARD', 'What ancient wonder of the world was located in Alexandria, Egypt?', NULL, 'Lighthouse', 30000),
('History', 'fillInBlank', 'HARD', 'What treaty ended World War I?', NULL, 'Treaty of Versailles', 25000),
('History', 'multipleChoice', 'HARD', 'Who was the first Emperor of Rome?', ARRAY['Julius Caesar', 'Augustus', 'Nero', 'Caligula'], '1', 25000),

-- ========================= GEOGRAPHY (extra) =========================

-- EASY
('Geography', 'multipleChoice', 'EASY', 'What is the capital of the United States?', ARRAY['New York', 'Los Angeles', 'Washington D.C.', 'Chicago'], '2', 15000),
('Geography', 'multipleChoice', 'EASY', 'Which continent is Brazil on?', ARRAY['Africa', 'Europe', 'North America', 'South America'], '3', 15000),
('Geography', 'T/F', 'EASY', 'Russia is the largest country in the world by area.', NULL, 'true', 15000),
('Geography', 'T/F', 'EASY', 'The Amazon River is in Africa.', NULL, 'false', 15000),
('Geography', 'fillInBlank', 'EASY', 'What is the capital of Italy?', NULL, 'Rome', 15000),
('Geography', 'fillInBlank', 'EASY', 'What is the largest country in Africa by area?', NULL, 'Algeria', 20000),
('Geography', 'multipleChoice', 'EASY', 'How many continents are there?', ARRAY['5', '6', '7', '8'], '2', 15000),
('Geography', 'multipleChoice', 'EASY', 'Which ocean lies between Europe and the Americas?', ARRAY['Pacific', 'Indian', 'Atlantic', 'Arctic'], '2', 15000),
('Geography', 'T/F', 'EASY', 'Egypt is in Asia.', NULL, 'false', 15000),

-- MEDIUM
('Geography', 'multipleChoice', 'MEDIUM', 'What is the tallest mountain in Africa?', ARRAY['Mount Kenya', 'Mount Kilimanjaro', 'Mount Elbrus', 'Mount Stanley'], '1', 20000),
('Geography', 'multipleChoice', 'MEDIUM', 'Which two countries share the longest international border?', ARRAY['US and Mexico', 'Russia and China', 'US and Canada', 'Argentina and Chile'], '2', 20000),
('Geography', 'T/F', 'MEDIUM', 'New Zealand is part of the continent of Australia.', NULL, 'false', 20000),
('Geography', 'T/F', 'MEDIUM', 'The Dead Sea is the lowest point on Earth''s surface.', NULL, 'true', 20000),
('Geography', 'fillInBlank', 'MEDIUM', 'What is the capital of South Korea?', NULL, 'Seoul', 20000),
('Geography', 'fillInBlank', 'MEDIUM', 'What river runs through London?', NULL, 'Thames', 20000),
('Geography', 'multipleChoice', 'MEDIUM', 'Which country is home to the Great Barrier Reef?', ARRAY['Indonesia', 'Philippines', 'Australia', 'Thailand'], '2', 20000),
('Geography', 'multipleChoice', 'MEDIUM', 'What is the capital of Turkey?', ARRAY['Istanbul', 'Ankara', 'Izmir', 'Antalya'], '1', 20000),

-- HARD
('Geography', 'multipleChoice', 'HARD', 'Which landlocked country is the largest in the world?', ARRAY['Mongolia', 'Chad', 'Kazakhstan', 'Mali'], '2', 25000),
('Geography', 'multipleChoice', 'HARD', 'What is the most densely populated country in the world?', ARRAY['Bangladesh', 'Singapore', 'Monaco', 'Malta'], '2', 25000),
('Geography', 'T/F', 'HARD', 'Lake Victoria is the largest lake in Africa.', NULL, 'true', 25000),
('Geography', 'T/F', 'HARD', 'Greenland is politically part of Denmark.', NULL, 'true', 25000),
('Geography', 'fillInBlank', 'HARD', 'What is the only country that borders both the Atlantic and Indian Oceans in Africa?', NULL, 'South Africa', 25000),
('Geography', 'fillInBlank', 'HARD', 'What is the capital of Mongolia?', NULL, 'Ulaanbaatar', 30000),
('Geography', 'multipleChoice', 'HARD', 'Which country has the most UNESCO World Heritage Sites?', ARRAY['China', 'Italy', 'Spain', 'France'], '1', 25000),

-- ========================= SPORTS (extra) =========================

-- EASY
('Sports', 'multipleChoice', 'EASY', 'What color card means a player is sent off in soccer?', ARRAY['Yellow', 'Red', 'Green', 'Blue'], '1', 15000),
('Sports', 'multipleChoice', 'EASY', 'How many players are on a basketball team on the court?', ARRAY['4', '5', '6', '7'], '1', 15000),
('Sports', 'T/F', 'EASY', 'A touchdown in American football is worth 6 points.', NULL, 'true', 15000),
('Sports', 'T/F', 'EASY', 'The Tour de France is a car race.', NULL, 'false', 15000),
('Sports', 'fillInBlank', 'EASY', 'What sport is played with a puck?', NULL, 'hockey', 15000),
('Sports', 'fillInBlank', 'EASY', 'In swimming, what stroke shares its name with a flying insect?', NULL, 'butterfly', 15000),
('Sports', 'multipleChoice', 'EASY', 'What country invented baseball?', ARRAY['Japan', 'Cuba', 'United States', 'England'], '2', 15000),
('Sports', 'multipleChoice', 'EASY', 'Which sport uses the term "home run"?', ARRAY['Cricket', 'Baseball', 'Tennis', 'Golf'], '1', 15000),
('Sports', 'T/F', 'EASY', 'An NBA court is 94 feet long.', NULL, 'true', 15000),

-- MEDIUM
('Sports', 'multipleChoice', 'MEDIUM', 'Which country has won the most Olympic gold medals in history?', ARRAY['China', 'Russia', 'United States', 'Great Britain'], '2', 20000),
('Sports', 'multipleChoice', 'MEDIUM', 'In golf, what is one under par called?', ARRAY['Bogey', 'Eagle', 'Birdie', 'Albatross'], '2', 20000),
('Sports', 'T/F', 'MEDIUM', 'A regulation football (soccer) pitch must be exactly 100 meters long.', NULL, 'false', 20000),
('Sports', 'T/F', 'MEDIUM', 'The Boston Marathon is the oldest annual marathon in the world.', NULL, 'true', 20000),
('Sports', 'fillInBlank', 'MEDIUM', 'What is the highest possible score in a single frame of bowling?', NULL, '30', 25000),
('Sports', 'fillInBlank', 'MEDIUM', 'How many Grand Slam tournaments are there in tennis?', NULL, '4', 20000),
('Sports', 'multipleChoice', 'MEDIUM', 'Which Formula 1 driver has the most world championships?', ARRAY['Ayrton Senna', 'Michael Schumacher', 'Lewis Hamilton', 'Max Verstappen'], '2', 20000),
('Sports', 'multipleChoice', 'MEDIUM', 'What does NBA stand for?', ARRAY['National Baseball Association', 'National Basketball Association', 'North American Basketball Alliance', 'National Basketball Alliance'], '1', 20000),

-- HARD
('Sports', 'multipleChoice', 'HARD', 'Which boxer was known as "The Greatest" and had a record of 56-5?', ARRAY['Mike Tyson', 'Muhammad Ali', 'Sugar Ray Leonard', 'Floyd Mayweather'], '1', 25000),
('Sports', 'multipleChoice', 'HARD', 'What year did Tiger Woods win his first Masters?', ARRAY['1995', '1997', '1999', '2001'], '1', 25000),
('Sports', 'T/F', 'HARD', 'Cricket is the second most popular sport in the world by number of fans.', NULL, 'true', 25000),
('Sports', 'T/F', 'HARD', 'The first Olympic Games included a marathon event.', NULL, 'true', 25000),
('Sports', 'fillInBlank', 'HARD', 'What is the only country to have played in every FIFA World Cup?', NULL, 'Brazil', 25000),
('Sports', 'fillInBlank', 'HARD', 'How many dimples are on a standard golf ball?', NULL, '336', 30000),
('Sports', 'multipleChoice', 'HARD', 'Which team won the first-ever Super Bowl?', ARRAY['Dallas Cowboys', 'Green Bay Packers', 'New York Jets', 'Pittsburgh Steelers'], '1', 30000),

-- ========================= ENTERTAINMENT (extra) =========================

-- EASY
('Entertainment', 'multipleChoice', 'EASY', 'What animated movie features a rat who wants to be a chef?', ARRAY['Flushed Away', 'Ratatouille', 'Stuart Little', 'Charlotte''s Web'], '1', 15000),
('Entertainment', 'multipleChoice', 'EASY', 'Who plays Captain Jack Sparrow?', ARRAY['Brad Pitt', 'Orlando Bloom', 'Johnny Depp', 'Robert Downey Jr.'], '2', 15000),
('Entertainment', 'T/F', 'EASY', 'The Simpsons is the longest-running animated series in the US.', NULL, 'true', 15000),
('Entertainment', 'T/F', 'EASY', 'Star Wars was created by Steven Spielberg.', NULL, 'false', 15000),
('Entertainment', 'fillInBlank', 'EASY', 'What superhero is also known as the "Dark Knight"?', NULL, 'Batman', 15000),
('Entertainment', 'fillInBlank', 'EASY', 'What is the name of the snowman in Frozen?', NULL, 'Olaf', 15000),
('Entertainment', 'multipleChoice', 'EASY', 'Which singer is known as the "Queen of Pop"?', ARRAY['Beyonce', 'Madonna', 'Lady Gaga', 'Rihanna'], '1', 15000),
('Entertainment', 'multipleChoice', 'EASY', 'What movie features a character named Woody and Buzz Lightyear?', ARRAY['Cars', 'Toy Story', 'Monsters Inc', 'A Bug''s Life'], '1', 15000),
('Entertainment', 'T/F', 'EASY', 'Spider-Man was created by Marvel Comics.', NULL, 'true', 15000),

-- MEDIUM
('Entertainment', 'multipleChoice', 'MEDIUM', 'What is the name of the fictional continent in Game of Thrones?', ARRAY['Middle Earth', 'Westeros', 'Narnia', 'Tamriel'], '1', 20000),
('Entertainment', 'multipleChoice', 'MEDIUM', 'Which Pixar movie takes place inside a girl''s mind?', ARRAY['Soul', 'Inside Out', 'Coco', 'Up'], '1', 20000),
('Entertainment', 'T/F', 'MEDIUM', 'The Lord of the Rings trilogy was filmed in New Zealand.', NULL, 'true', 20000),
('Entertainment', 'T/F', 'MEDIUM', 'Adele''s albums are named after her shoe size.', NULL, 'false', 20000),
('Entertainment', 'fillInBlank', 'MEDIUM', 'What is the name of the hobbit played by Elijah Wood?', NULL, 'Frodo', 20000),
('Entertainment', 'fillInBlank', 'MEDIUM', 'What TV show features a chemistry teacher who becomes a drug lord?', NULL, 'Breaking Bad', 20000),
('Entertainment', 'multipleChoice', 'MEDIUM', 'Which movie features the quote "Here''s looking at you, kid"?', ARRAY['Gone with the Wind', 'Casablanca', 'The Godfather', 'Citizen Kane'], '1', 25000),
('Entertainment', 'multipleChoice', 'MEDIUM', 'Who composed the soundtrack for Interstellar?', ARRAY['John Williams', 'Hans Zimmer', 'Howard Shore', 'Danny Elfman'], '1', 20000),

-- HARD
('Entertainment', 'multipleChoice', 'HARD', 'Which Alfred Hitchcock film features the Bates Motel?', ARRAY['Vertigo', 'Rear Window', 'Psycho', 'The Birds'], '2', 25000),
('Entertainment', 'multipleChoice', 'HARD', 'What year was the first Toy Story movie released?', ARRAY['1993', '1995', '1997', '1999'], '1', 25000),
('Entertainment', 'T/F', 'HARD', 'Stanley Kubrick directed A Clockwork Orange, 2001: A Space Odyssey, and The Shining.', NULL, 'true', 25000),
('Entertainment', 'T/F', 'HARD', 'The original Star Wars movie (Episode IV) was released in 1977.', NULL, 'true', 25000),
('Entertainment', 'fillInBlank', 'HARD', 'What anime holds the record for highest-grossing anime film of all time?', NULL, 'Demon Slayer', 30000),
('Entertainment', 'fillInBlank', 'HARD', 'What director is known for "twist endings" and directed The Sixth Sense?', NULL, 'M. Night Shyamalan', 30000),
('Entertainment', 'multipleChoice', 'HARD', 'Which band released "OK Computer" in 1997?', ARRAY['Oasis', 'Radiohead', 'Blur', 'Pulp'], '1', 25000),

-- ========================= FOOD & DRINK (extra) =========================

-- EASY
('Food & Drink', 'multipleChoice', 'EASY', 'What fruit is on top of a traditional Hawaiian pizza?', ARRAY['Mango', 'Pineapple', 'Coconut', 'Papaya'], '1', 15000),
('Food & Drink', 'multipleChoice', 'EASY', 'What is the main ingredient in bread?', ARRAY['Rice', 'Corn', 'Flour', 'Oats'], '2', 15000),
('Food & Drink', 'T/F', 'EASY', 'Tomatoes are a fruit.', NULL, 'true', 15000),
('Food & Drink', 'T/F', 'EASY', 'Sushi always contains raw fish.', NULL, 'false', 15000),
('Food & Drink', 'fillInBlank', 'EASY', 'What popular drink is made from roasted beans?', NULL, 'coffee', 15000),
('Food & Drink', 'fillInBlank', 'EASY', 'What dairy product is used to make butter?', NULL, 'cream', 15000),
('Food & Drink', 'multipleChoice', 'EASY', 'What country is known for producing maple syrup?', ARRAY['United States', 'Canada', 'Sweden', 'Russia'], '1', 15000),
('Food & Drink', 'multipleChoice', 'EASY', 'Which of these is a type of pasta?', ARRAY['Baguette', 'Croissant', 'Spaghetti', 'Pretzel'], '2', 15000),
('Food & Drink', 'T/F', 'EASY', 'Chocolate comes from a bean.', NULL, 'true', 15000),
('Food & Drink', 'fillInBlank', 'EASY', 'What is the most eaten food in the world?', NULL, 'rice', 15000),

-- MEDIUM
('Food & Drink', 'multipleChoice', 'MEDIUM', 'What country does Gouda cheese originate from?', ARRAY['France', 'Switzerland', 'Netherlands', 'Germany'], '2', 20000),
('Food & Drink', 'multipleChoice', 'MEDIUM', 'What is the main ingredient in falafel?', ARRAY['Lentils', 'Chickpeas', 'Peas', 'Beans'], '1', 20000),
('Food & Drink', 'T/F', 'MEDIUM', 'Espresso has more caffeine per serving than drip coffee.', NULL, 'false', 20000),
('Food & Drink', 'T/F', 'MEDIUM', 'Sriracha sauce is named after a city in Thailand.', NULL, 'true', 20000),
('Food & Drink', 'fillInBlank', 'MEDIUM', 'What spirit is made from blue agave?', NULL, 'tequila', 20000),
('Food & Drink', 'fillInBlank', 'MEDIUM', 'What type of bread is used for a traditional Reuben sandwich?', NULL, 'rye', 25000),
('Food & Drink', 'multipleChoice', 'MEDIUM', 'What does IPA stand for in beer?', ARRAY['International Pale Ale', 'India Pale Ale', 'Irish Pale Ale', 'Imperial Pale Ale'], '1', 20000),
('Food & Drink', 'multipleChoice', 'MEDIUM', 'Which country is the world''s largest producer of olive oil?', ARRAY['Italy', 'Greece', 'Spain', 'Turkey'], '2', 20000),

-- HARD
('Food & Drink', 'multipleChoice', 'HARD', 'What is the most expensive coffee in the world, made from beans digested by a civet?', ARRAY['Blue Mountain', 'Kona', 'Kopi Luwak', 'Black Ivory'], '2', 25000),
('Food & Drink', 'multipleChoice', 'HARD', 'Which country consumes the most coffee per capita?', ARRAY['United States', 'Italy', 'Finland', 'Brazil'], '2', 25000),
('Food & Drink', 'T/F', 'HARD', 'The Caesar salad was invented in Mexico.', NULL, 'true', 25000),
('Food & Drink', 'T/F', 'HARD', 'Pho is originally from Thailand.', NULL, 'false', 25000),
('Food & Drink', 'fillInBlank', 'HARD', 'What Japanese fermented soybean paste is used in soup?', NULL, 'miso', 25000),
('Food & Drink', 'fillInBlank', 'HARD', 'What is the French term for a chef who specializes in pastry?', NULL, 'patissier', 30000),
('Food & Drink', 'multipleChoice', 'HARD', 'What grain is used to make traditional Japanese mochi?', ARRAY['Rice', 'Wheat', 'Barley', 'Millet'], '0', 25000),

-- ========================= ANIMALS & NATURE (extra) =========================

-- EASY
('Animals & Nature', 'multipleChoice', 'EASY', 'What is the tallest animal in the world?', ARRAY['Elephant', 'Giraffe', 'Ostrich', 'Bear'], '1', 15000),
('Animals & Nature', 'multipleChoice', 'EASY', 'What do bees produce?', ARRAY['Milk', 'Silk', 'Honey', 'Wax'], '2', 15000),
('Animals & Nature', 'T/F', 'EASY', 'Sharks are mammals.', NULL, 'false', 15000),
('Animals & Nature', 'T/F', 'EASY', 'A snail can sleep for three years.', NULL, 'true', 15000),
('Animals & Nature', 'fillInBlank', 'EASY', 'What is the largest breed of dog?', NULL, 'Great Dane', 15000),
('Animals & Nature', 'fillInBlank', 'EASY', 'What animal is known for changing its color to blend in?', NULL, 'chameleon', 15000),
('Animals & Nature', 'multipleChoice', 'EASY', 'How many legs does an insect have?', ARRAY['4', '6', '8', '10'], '1', 15000),
('Animals & Nature', 'multipleChoice', 'EASY', 'What type of animal is a frog?', ARRAY['Reptile', 'Mammal', 'Amphibian', 'Fish'], '2', 15000),
('Animals & Nature', 'T/F', 'EASY', 'Whales breathe air.', NULL, 'true', 15000),
('Animals & Nature', 'fillInBlank', 'EASY', 'What is a group of wolves called?', NULL, 'pack', 15000),

-- MEDIUM
('Animals & Nature', 'multipleChoice', 'MEDIUM', 'What animal has the longest migration route?', ARRAY['Monarch Butterfly', 'Arctic Tern', 'Humpback Whale', 'Caribou'], '1', 20000),
('Animals & Nature', 'multipleChoice', 'MEDIUM', 'How many stomachs does a cow have?', ARRAY['1', '2', '3', '4'], '0', 20000),
('Animals & Nature', 'T/F', 'MEDIUM', 'Koalas are bears.', NULL, 'false', 20000),
('Animals & Nature', 'T/F', 'MEDIUM', 'An electric eel can produce enough electricity to power a light bulb.', NULL, 'true', 20000),
('Animals & Nature', 'fillInBlank', 'MEDIUM', 'What is the only bird that can fly backwards?', NULL, 'hummingbird', 20000),
('Animals & Nature', 'fillInBlank', 'MEDIUM', 'What is the largest living reptile?', NULL, 'saltwater crocodile', 25000),
('Animals & Nature', 'multipleChoice', 'MEDIUM', 'Which animal has the highest blood pressure?', ARRAY['Elephant', 'Giraffe', 'Blue Whale', 'Horse'], '1', 25000),
('Animals & Nature', 'multipleChoice', 'MEDIUM', 'What is the fastest bird in the world?', ARRAY['Bald Eagle', 'Peregrine Falcon', 'Cheetah', 'Ostrich'], '1', 20000),

-- HARD
('Animals & Nature', 'multipleChoice', 'HARD', 'What is the only mammal that lays eggs besides the platypus?', ARRAY['Pangolin', 'Echidna', 'Armadillo', 'Hedgehog'], '1', 25000),
('Animals & Nature', 'multipleChoice', 'HARD', 'How many hearts does a cuttlefish have?', ARRAY['1', '2', '3', '4'], '2', 25000),
('Animals & Nature', 'T/F', 'HARD', 'The pistol shrimp can create a sonic boom with its claw.', NULL, 'true', 25000),
('Animals & Nature', 'T/F', 'HARD', 'Trees communicate with each other through underground fungal networks.', NULL, 'true', 25000),
('Animals & Nature', 'fillInBlank', 'HARD', 'What is the name for an animal that is active at dawn and dusk?', NULL, 'crepuscular', 30000),
('Animals & Nature', 'fillInBlank', 'HARD', 'What deep-sea creature has the largest eyes of any living animal?', NULL, 'colossal squid', 30000),
('Animals & Nature', 'multipleChoice', 'HARD', 'Which animal can survive being frozen solid and thawed back to life?', ARRAY['Arctic Fox', 'Wood Frog', 'Tardigrade', 'Antarctic Fish'], '1', 25000),

-- ========================= POP CULTURE (extra) =========================

-- EASY
('Pop Culture', 'multipleChoice', 'EASY', 'What is the most followed account on Instagram?', ARRAY['Cristiano Ronaldo', 'Instagram', 'Selena Gomez', 'Kylie Jenner'], '1', 15000),
('Pop Culture', 'multipleChoice', 'EASY', 'What app is known for its yellow ghost logo?', ARRAY['Instagram', 'Snapchat', 'TikTok', 'Twitter'], '1', 15000),
('Pop Culture', 'T/F', 'EASY', 'YouTube was founded before Facebook.', NULL, 'false', 15000),
('Pop Culture', 'T/F', 'EASY', 'Among Us was released during the COVID-19 pandemic.', NULL, 'false', 15000),
('Pop Culture', 'fillInBlank', 'EASY', 'What company makes the iPhone?', NULL, 'Apple', 15000),
('Pop Culture', 'fillInBlank', 'EASY', 'What video game features characters like Link and Zelda?', NULL, 'The Legend of Zelda', 15000),
('Pop Culture', 'multipleChoice', 'EASY', 'Which social media platform uses the bird logo?', ARRAY['Facebook', 'Twitter', 'Instagram', 'Pinterest'], '1', 15000),
('Pop Culture', 'multipleChoice', 'EASY', 'What is the name of the virtual assistant made by Amazon?', ARRAY['Siri', 'Alexa', 'Cortana', 'Google'], '1', 15000),
('Pop Culture', 'T/F', 'EASY', 'Roblox is older than Minecraft.', NULL, 'true', 15000),

-- MEDIUM
('Pop Culture', 'multipleChoice', 'MEDIUM', 'What year did Spotify launch?', ARRAY['2006', '2008', '2010', '2012'], '1', 20000),
('Pop Culture', 'multipleChoice', 'MEDIUM', 'Which tech company''s motto was "Don''t be evil"?', ARRAY['Apple', 'Microsoft', 'Google', 'Facebook'], '2', 20000),
('Pop Culture', 'T/F', 'MEDIUM', 'The first tweet ever was sent by Jack Dorsey.', NULL, 'true', 20000),
('Pop Culture', 'T/F', 'MEDIUM', 'Discord was originally designed for gamers.', NULL, 'true', 20000),
('Pop Culture', 'fillInBlank', 'MEDIUM', 'What is the name of the Tesla CEO who also owns X (formerly Twitter)?', NULL, 'Elon Musk', 20000),
('Pop Culture', 'fillInBlank', 'MEDIUM', 'What open-world game by Rockstar Games is abbreviated GTA?', NULL, 'Grand Theft Auto', 20000),
('Pop Culture', 'multipleChoice', 'MEDIUM', 'What does "GOAT" stand for in internet slang?', ARRAY['Get Out And Try', 'Greatest Of All Time', 'Go On A Trip', 'Good Old Ancient Times'], '1', 20000),
('Pop Culture', 'multipleChoice', 'MEDIUM', 'Which streaming platform is known for "The Boys" and "The Rings of Power"?', ARRAY['Netflix', 'Hulu', 'Disney+', 'Amazon Prime Video'], '3', 20000),

-- HARD
('Pop Culture', 'multipleChoice', 'HARD', 'What year was Reddit founded?', ARRAY['2004', '2005', '2006', '2007'], '1', 30000),
('Pop Culture', 'multipleChoice', 'HARD', 'Which company acquired Mojang (the creators of Minecraft)?', ARRAY['Sony', 'Microsoft', 'Nintendo', 'EA'], '1', 25000),
('Pop Culture', 'T/F', 'HARD', 'The "Rickroll" meme uses a song by Rick Astley from the 1980s.', NULL, 'true', 25000),
('Pop Culture', 'T/F', 'HARD', 'The first smartphone with a touchscreen was the iPhone.', NULL, 'false', 25000),
('Pop Culture', 'fillInBlank', 'HARD', 'What was the first social media platform to reach 1 billion users?', NULL, 'Facebook', 25000),
('Pop Culture', 'fillInBlank', 'HARD', 'What is the real name of the YouTuber known as MrBeast?', NULL, 'Jimmy Donaldson', 30000),
('Pop Culture', 'multipleChoice', 'HARD', 'What video game sold the most copies in a single day at its launch?', ARRAY['Minecraft', 'GTA V', 'Call of Duty: Modern Warfare 3', 'Cyberpunk 2077'], '2', 30000);
