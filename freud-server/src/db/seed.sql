INSERT INTO questions (category, type, difficulty, description, options, answer, time_limit) VALUES

-- ========================= MATH =========================

-- EASY
('Math', 'multipleChoice', 'EASY', 'What is 7 x 8?', ARRAY['54', '56', '58', '64'], '1', 15000),
('Math', 'multipleChoice', 'EASY', 'What is the square root of 144?', ARRAY['10', '11', '12', '14'], '2', 15000),
('Math', 'multipleChoice', 'EASY', 'How many sides does a hexagon have?', ARRAY['5', '6', '7', '8'], '1', 15000),
('Math', 'T/F', 'EASY', 'The sum of angles in a triangle is 180 degrees.', NULL, 'true', 15000),
('Math', 'T/F', 'EASY', 'Pi is exactly equal to 3.14.', NULL, 'false', 15000),
('Math', 'T/F', 'EASY', 'A prime number has exactly two factors.', NULL, 'true', 15000),
('Math', 'fillInBlank', 'EASY', 'What is 15% of 200?', NULL, '30', 20000),
('Math', 'fillInBlank', 'EASY', 'What is the next prime number after 7?', NULL, '11', 15000),
('Math', 'multipleChoice', 'EASY', 'What is the value of 2^10?', ARRAY['512', '1024', '2048', '256'], '1', 15000),
('Math', 'multipleChoice', 'EASY', 'Which of these is an even number?', ARRAY['13', '27', '42', '55'], '2', 15000),
('Math', 'T/F', 'EASY', 'Zero is a natural number.', NULL, 'false', 15000),
('Math', 'fillInBlank', 'EASY', 'How many degrees are in a right angle?', NULL, '90', 15000),

-- MEDIUM
('Math', 'multipleChoice', 'MEDIUM', 'What is the derivative of x^2?', ARRAY['x', '2x', 'x^2', '2'], '1', 20000),
('Math', 'multipleChoice', 'MEDIUM', 'What is the value of log base 10 of 1000?', ARRAY['2', '3', '4', '10'], '1', 20000),
('Math', 'multipleChoice', 'MEDIUM', 'In a right triangle, what does the Pythagorean theorem state?', ARRAY['a + b = c', 'a^2 + b^2 = c^2', 'a^2 - b^2 = c^2', '2a + 2b = c'], '1', 25000),
('Math', 'T/F', 'MEDIUM', 'The square root of 2 is a rational number.', NULL, 'false', 20000),
('Math', 'T/F', 'MEDIUM', 'Every square is a rectangle.', NULL, 'true', 15000),
('Math', 'fillInBlank', 'MEDIUM', 'What is the sum of interior angles of a pentagon?', NULL, '540', 25000),
('Math', 'multipleChoice', 'MEDIUM', 'What is the factorial of 5 (5!)?', ARRAY['60', '100', '120', '150'], '2', 20000),
('Math', 'fillInBlank', 'MEDIUM', 'What is 3 to the power of 4?', NULL, '81', 20000),
('Math', 'multipleChoice', 'MEDIUM', 'Which number system uses base 16?', ARRAY['Binary', 'Octal', 'Decimal', 'Hexadecimal'], '3', 20000),
('Math', 'T/F', 'MEDIUM', 'The number 1 is a prime number.', NULL, 'false', 15000),

-- HARD
('Math', 'multipleChoice', 'HARD', 'What is the integral of 1/x?', ARRAY['x', 'ln(x)', '1/x^2', 'e^x'], '1', 25000),
('Math', 'multipleChoice', 'HARD', 'What is Euler''s number (e) approximately equal to?', ARRAY['2.414', '2.718', '3.141', '1.618'], '1', 20000),
('Math', 'T/F', 'HARD', 'There are more real numbers between 0 and 1 than there are integers.', NULL, 'true', 25000),
('Math', 'fillInBlank', 'HARD', 'What is the name of the longest side of a right triangle?', NULL, 'hypotenuse', 20000),
('Math', 'multipleChoice', 'HARD', 'What does the golden ratio approximately equal?', ARRAY['1.414', '1.618', '1.732', '2.236'], '1', 25000),
('Math', 'T/F', 'HARD', 'The sum of all natural numbers (1+2+3+...) converges to -1/12 in certain mathematical frameworks.', NULL, 'true', 30000),
('Math', 'multipleChoice', 'HARD', 'How many platonic solids exist?', ARRAY['4', '5', '6', '8'], '1', 25000),
('Math', 'fillInBlank', 'HARD', 'What is the smallest perfect number?', NULL, '6', 25000),

-- ========================= SCIENCE =========================

-- EASY
('Science', 'multipleChoice', 'EASY', 'What planet is known as the Red Planet?', ARRAY['Venus', 'Mars', 'Jupiter', 'Saturn'], '1', 15000),
('Science', 'multipleChoice', 'EASY', 'What gas do plants absorb from the atmosphere?', ARRAY['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], '2', 15000),
('Science', 'T/F', 'EASY', 'Water boils at 100 degrees Celsius at sea level.', NULL, 'true', 15000),
('Science', 'T/F', 'EASY', 'Diamonds are made of carbon.', NULL, 'true', 15000),
('Science', 'T/F', 'EASY', 'Sound travels faster than light.', NULL, 'false', 15000),
('Science', 'fillInBlank', 'EASY', 'What is the chemical symbol for gold?', NULL, 'Au', 15000),
('Science', 'fillInBlank', 'EASY', 'What is the chemical symbol for water?', NULL, 'H2O', 15000),
('Science', 'multipleChoice', 'EASY', 'How many planets are in our solar system?', ARRAY['7', '8', '9', '10'], '1', 15000),
('Science', 'multipleChoice', 'EASY', 'What is the largest organ in the human body?', ARRAY['Heart', 'Liver', 'Skin', 'Brain'], '2', 15000),
('Science', 'T/F', 'EASY', 'The Earth revolves around the Sun.', NULL, 'true', 15000),
('Science', 'fillInBlank', 'EASY', 'What force keeps us on the ground?', NULL, 'gravity', 15000),
('Science', 'multipleChoice', 'EASY', 'What is the boiling point of water in Fahrenheit?', ARRAY['100', '180', '212', '250'], '2', 15000),

-- MEDIUM
('Science', 'multipleChoice', 'MEDIUM', 'What is the powerhouse of the cell?', ARRAY['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi Body'], '2', 20000),
('Science', 'multipleChoice', 'MEDIUM', 'What element has the atomic number 1?', ARRAY['Helium', 'Hydrogen', 'Lithium', 'Oxygen'], '1', 20000),
('Science', 'T/F', 'MEDIUM', 'Antibiotics are effective against viruses.', NULL, 'false', 20000),
('Science', 'T/F', 'MEDIUM', 'DNA stands for Deoxyribonucleic Acid.', NULL, 'true', 20000),
('Science', 'fillInBlank', 'MEDIUM', 'What is the most abundant gas in Earth''s atmosphere?', NULL, 'nitrogen', 20000),
('Science', 'multipleChoice', 'MEDIUM', 'Which planet has the most moons?', ARRAY['Jupiter', 'Saturn', 'Uranus', 'Neptune'], '1', 25000),
('Science', 'multipleChoice', 'MEDIUM', 'What type of rock is formed from cooled lava?', ARRAY['Sedimentary', 'Metamorphic', 'Igneous', 'Limestone'], '2', 20000),
('Science', 'fillInBlank', 'MEDIUM', 'What particle has a positive charge in an atom?', NULL, 'proton', 20000),
('Science', 'T/F', 'MEDIUM', 'Lightning is hotter than the surface of the Sun.', NULL, 'true', 20000),
('Science', 'multipleChoice', 'MEDIUM', 'What is the speed of light approximately in km/s?', ARRAY['100,000', '200,000', '300,000', '400,000'], '2', 20000),

-- HARD
('Science', 'multipleChoice', 'HARD', 'What is the half-life of Carbon-14?', ARRAY['1,000 years', '5,730 years', '10,000 years', '50,000 years'], '1', 30000),
('Science', 'T/F', 'HARD', 'Heisenberg''s uncertainty principle states you cannot know both the position and momentum of a particle precisely.', NULL, 'true', 25000),
('Science', 'fillInBlank', 'HARD', 'What is the name of the bond formed when atoms share electrons?', NULL, 'covalent', 25000),
('Science', 'multipleChoice', 'HARD', 'Which subatomic particle was discovered by James Chadwick?', ARRAY['Proton', 'Electron', 'Neutron', 'Quark'], '2', 25000),
('Science', 'multipleChoice', 'HARD', 'What is the Schwarzschild radius associated with?', ARRAY['White dwarfs', 'Neutron stars', 'Black holes', 'Pulsars'], '2', 30000),
('Science', 'T/F', 'HARD', 'Glass is technically a liquid.', NULL, 'false', 25000),
('Science', 'fillInBlank', 'HARD', 'What is the name for a substance that speeds up a chemical reaction without being consumed?', NULL, 'catalyst', 25000),

-- ========================= HISTORY =========================

-- EASY
('History', 'multipleChoice', 'EASY', 'In what year did World War II end?', ARRAY['1943', '1944', '1945', '1946'], '2', 15000),
('History', 'multipleChoice', 'EASY', 'Who was the first president of the United States?', ARRAY['John Adams', 'Thomas Jefferson', 'George Washington', 'Benjamin Franklin'], '2', 15000),
('History', 'T/F', 'EASY', 'The Great Wall of China is visible from space with the naked eye.', NULL, 'false', 15000),
('History', 'T/F', 'EASY', 'Cleopatra was Egyptian.', NULL, 'false', 20000),
('History', 'fillInBlank', 'EASY', 'The Titanic sank in which year?', NULL, '1912', 20000),
('History', 'multipleChoice', 'EASY', 'Which ancient civilization built the pyramids?', ARRAY['Romans', 'Greeks', 'Egyptians', 'Persians'], '2', 15000),
('History', 'T/F', 'EASY', 'The Berlin Wall fell in 1989.', NULL, 'true', 15000),
('History', 'fillInBlank', 'EASY', 'What ship carried the Pilgrims to America in 1620?', NULL, 'Mayflower', 20000),
('History', 'multipleChoice', 'EASY', 'What was the name of the ancient trade route connecting East and West?', ARRAY['Gold Road', 'Spice Route', 'Silk Road', 'King''s Highway'], '2', 20000),
('History', 'multipleChoice', 'EASY', 'Which country gifted the Statue of Liberty to the USA?', ARRAY['England', 'Spain', 'France', 'Germany'], '2', 15000),

-- MEDIUM
('History', 'multipleChoice', 'MEDIUM', 'Who painted the Mona Lisa?', ARRAY['Michelangelo', 'Leonardo da Vinci', 'Raphael', 'Donatello'], '1', 20000),
('History', 'multipleChoice', 'MEDIUM', 'The French Revolution began in which year?', ARRAY['1776', '1789', '1799', '1804'], '1', 20000),
('History', 'T/F', 'MEDIUM', 'The Roman Empire fell in 476 AD.', NULL, 'true', 20000),
('History', 'fillInBlank', 'MEDIUM', 'Who was the British Prime Minister during most of World War II?', NULL, 'Churchill', 20000),
('History', 'multipleChoice', 'MEDIUM', 'Which empire was ruled by Genghis Khan?', ARRAY['Ottoman', 'Mongol', 'Roman', 'Persian'], '1', 20000),
('History', 'T/F', 'MEDIUM', 'Napoleon Bonaparte was born in France.', NULL, 'false', 20000),
('History', 'fillInBlank', 'MEDIUM', 'What was the name of the first human to walk on the Moon?', NULL, 'Neil Armstrong', 25000),
('History', 'multipleChoice', 'MEDIUM', 'Which war was fought between the North and South of the United States?', ARRAY['Revolutionary War', 'Civil War', 'War of 1812', 'Mexican-American War'], '1', 20000),
('History', 'multipleChoice', 'MEDIUM', 'What ancient city was buried by the eruption of Mount Vesuvius?', ARRAY['Athens', 'Rome', 'Pompeii', 'Carthage'], '2', 20000),
('History', 'T/F', 'MEDIUM', 'The Cold War involved direct military conflict between the US and USSR.', NULL, 'false', 20000),

-- HARD
('History', 'multipleChoice', 'HARD', 'The Treaty of Westphalia in 1648 ended which war?', ARRAY['Hundred Years War', 'Seven Years War', 'Thirty Years War', 'War of the Roses'], '2', 30000),
('History', 'fillInBlank', 'HARD', 'What year was the Magna Carta signed?', NULL, '1215', 30000),
('History', 'T/F', 'HARD', 'The Ottoman Empire lasted for over 600 years.', NULL, 'true', 25000),
('History', 'multipleChoice', 'HARD', 'Who was the last pharaoh of ancient Egypt?', ARRAY['Nefertiti', 'Cleopatra VII', 'Hatshepsut', 'Ramses II'], '1', 25000),
('History', 'multipleChoice', 'HARD', 'The Rosetta Stone helped decode which language?', ARRAY['Latin', 'Greek', 'Egyptian Hieroglyphs', 'Sumerian'], '2', 25000),
('History', 'fillInBlank', 'HARD', 'What empire was centered in modern-day Peru before Spanish conquest?', NULL, 'Inca', 25000),

-- ========================= GEOGRAPHY =========================

-- EASY
('Geography', 'multipleChoice', 'EASY', 'What is the largest continent?', ARRAY['Africa', 'North America', 'Asia', 'Europe'], '2', 15000),
('Geography', 'multipleChoice', 'EASY', 'What is the longest river in the world?', ARRAY['Amazon', 'Nile', 'Mississippi', 'Yangtze'], '1', 15000),
('Geography', 'T/F', 'EASY', 'Australia is both a country and a continent.', NULL, 'true', 15000),
('Geography', 'T/F', 'EASY', 'The Sahara is the largest desert in the world.', NULL, 'false', 20000),
('Geography', 'fillInBlank', 'EASY', 'What is the capital of France?', NULL, 'Paris', 15000),
('Geography', 'fillInBlank', 'EASY', 'What ocean is the largest?', NULL, 'Pacific', 15000),
('Geography', 'multipleChoice', 'EASY', 'Which country has the most people?', ARRAY['USA', 'India', 'China', 'Indonesia'], '1', 15000),
('Geography', 'multipleChoice', 'EASY', 'What is the smallest country in the world?', ARRAY['Monaco', 'Vatican City', 'San Marino', 'Liechtenstein'], '1', 15000),
('Geography', 'T/F', 'EASY', 'Mount Everest is the tallest mountain in the world.', NULL, 'true', 15000),
('Geography', 'fillInBlank', 'EASY', 'What is the capital of Japan?', NULL, 'Tokyo', 15000),

-- MEDIUM
('Geography', 'multipleChoice', 'MEDIUM', 'Which African country has the largest population?', ARRAY['South Africa', 'Egypt', 'Nigeria', 'Ethiopia'], '2', 20000),
('Geography', 'multipleChoice', 'MEDIUM', 'What is the deepest ocean trench?', ARRAY['Tonga Trench', 'Mariana Trench', 'Java Trench', 'Puerto Rico Trench'], '1', 20000),
('Geography', 'T/F', 'MEDIUM', 'Iceland is covered mostly in ice.', NULL, 'false', 20000),
('Geography', 'fillInBlank', 'MEDIUM', 'What is the capital of Brazil?', NULL, 'Brasilia', 20000),
('Geography', 'multipleChoice', 'MEDIUM', 'Which country has the most time zones?', ARRAY['Russia', 'USA', 'China', 'France'], '3', 25000),
('Geography', 'T/F', 'MEDIUM', 'The Amazon Rainforest spans nine countries.', NULL, 'true', 20000),
('Geography', 'fillInBlank', 'MEDIUM', 'What strait separates Europe from Africa?', NULL, 'Gibraltar', 25000),
('Geography', 'multipleChoice', 'MEDIUM', 'Which is the largest island in the world?', ARRAY['Madagascar', 'Borneo', 'Greenland', 'New Guinea'], '2', 20000),
('Geography', 'multipleChoice', 'MEDIUM', 'Lake Baikal, the deepest lake, is in which country?', ARRAY['Canada', 'Russia', 'China', 'USA'], '1', 20000),
('Geography', 'T/F', 'MEDIUM', 'There are 54 countries in Africa.', NULL, 'true', 20000),

-- HARD
('Geography', 'multipleChoice', 'HARD', 'What is the driest inhabited continent?', ARRAY['Africa', 'Australia', 'Asia', 'South America'], '1', 25000),
('Geography', 'fillInBlank', 'HARD', 'What is the capital of Myanmar?', NULL, 'Naypyidaw', 30000),
('Geography', 'T/F', 'HARD', 'The Caspian Sea is technically a lake.', NULL, 'true', 25000),
('Geography', 'multipleChoice', 'HARD', 'Which country has the longest coastline?', ARRAY['Australia', 'Russia', 'Canada', 'Indonesia'], '2', 25000),
('Geography', 'fillInBlank', 'HARD', 'What is the smallest country in mainland Africa?', NULL, 'Gambia', 30000),
('Geography', 'multipleChoice', 'HARD', 'Mount Kilimanjaro is located in which country?', ARRAY['Kenya', 'Tanzania', 'Uganda', 'Ethiopia'], '1', 25000),

-- ========================= SPORTS =========================

-- EASY
('Sports', 'multipleChoice', 'EASY', 'How many players are on a football (soccer) team on the field?', ARRAY['9', '10', '11', '12'], '2', 15000),
('Sports', 'multipleChoice', 'EASY', 'In basketball, how many points is a shot from beyond the arc worth?', ARRAY['1', '2', '3', '4'], '2', 15000),
('Sports', 'T/F', 'EASY', 'A tennis match is played in sets.', NULL, 'true', 15000),
('Sports', 'T/F', 'EASY', 'The FIFA World Cup is held every year.', NULL, 'false', 15000),
('Sports', 'fillInBlank', 'EASY', 'How many rings are on the Olympic flag?', NULL, '5', 15000),
('Sports', 'multipleChoice', 'EASY', 'Which sport uses a shuttlecock?', ARRAY['Tennis', 'Badminton', 'Squash', 'Table Tennis'], '1', 15000),
('Sports', 'T/F', 'EASY', 'LeBron James plays basketball.', NULL, 'true', 15000),
('Sports', 'fillInBlank', 'EASY', 'What sport is played at Wimbledon?', NULL, 'tennis', 15000),
('Sports', 'multipleChoice', 'EASY', 'Which country won the 2022 FIFA World Cup?', ARRAY['France', 'Brazil', 'Argentina', 'Germany'], '2', 15000),
('Sports', 'multipleChoice', 'EASY', 'How many quarters are in an NBA game?', ARRAY['2', '3', '4', '5'], '2', 15000),
('Sports', 'T/F', 'EASY', 'Cristiano Ronaldo is from Brazil.', NULL, 'false', 15000),
('Sports', 'fillInBlank', 'EASY', 'In football (soccer), what is it called when one player scores three goals?', NULL, 'hat trick', 15000),

-- MEDIUM
('Sports', 'multipleChoice', 'MEDIUM', 'Which tennis player has won the most Grand Slam titles (men)?', ARRAY['Roger Federer', 'Rafael Nadal', 'Novak Djokovic', 'Pete Sampras'], '2', 20000),
('Sports', 'multipleChoice', 'MEDIUM', 'Which NBA team has won the most championships?', ARRAY['Los Angeles Lakers', 'Chicago Bulls', 'Boston Celtics', 'Golden State Warriors'], '2', 20000),
('Sports', 'T/F', 'MEDIUM', 'The offside rule exists in basketball.', NULL, 'false', 15000),
('Sports', 'fillInBlank', 'MEDIUM', 'Which country has won the most FIFA World Cups?', NULL, 'Brazil', 20000),
('Sports', 'multipleChoice', 'MEDIUM', 'In tennis, what is a score of 40-40 called?', ARRAY['Match point', 'Deuce', 'Advantage', 'Love'], '1', 20000),
('Sports', 'T/F', 'MEDIUM', 'Michael Jordan was drafted first overall in the NBA draft.', NULL, 'false', 20000),
('Sports', 'multipleChoice', 'MEDIUM', 'Which club has won the most UEFA Champions League titles?', ARRAY['AC Milan', 'Barcelona', 'Real Madrid', 'Bayern Munich'], '2', 20000),
('Sports', 'fillInBlank', 'MEDIUM', 'What is the maximum break in snooker?', NULL, '147', 25000),
('Sports', 'multipleChoice', 'MEDIUM', 'How long is a marathon in miles (approximately)?', ARRAY['20.2', '24.2', '26.2', '28.2'], '2', 20000),
('Sports', 'T/F', 'MEDIUM', 'Serena Williams has won more Grand Slam singles titles than her sister Venus.', NULL, 'true', 20000),

-- HARD
('Sports', 'multipleChoice', 'HARD', 'Who holds the record for most goals in a single calendar year?', ARRAY['Cristiano Ronaldo', 'Lionel Messi', 'Gerd Muller', 'Pele'], '1', 25000),
('Sports', 'fillInBlank', 'HARD', 'In what year were the first modern Olympic Games held?', NULL, '1896', 25000),
('Sports', 'T/F', 'HARD', 'Wilt Chamberlain once scored 100 points in a single NBA game.', NULL, 'true', 20000),
('Sports', 'multipleChoice', 'HARD', 'Which tennis Grand Slam is played on clay?', ARRAY['Wimbledon', 'US Open', 'Australian Open', 'French Open'], '3', 20000),
('Sports', 'multipleChoice', 'HARD', 'Who was the youngest player to score in a FIFA World Cup final?', ARRAY['Pele', 'Kylian Mbappe', 'Michael Owen', 'Ronaldo'], '0', 30000),
('Sports', 'T/F', 'HARD', 'The NBA three-point line is the same distance in college and professional basketball.', NULL, 'false', 25000),

-- ========================= ENTERTAINMENT =========================

-- EASY
('Entertainment', 'multipleChoice', 'EASY', 'Who played Jack in the movie Titanic?', ARRAY['Brad Pitt', 'Leonardo DiCaprio', 'Tom Cruise', 'Johnny Depp'], '1', 15000),
('Entertainment', 'multipleChoice', 'EASY', 'What band was John Lennon a member of?', ARRAY['The Rolling Stones', 'The Beatles', 'Led Zeppelin', 'The Who'], '1', 15000),
('Entertainment', 'T/F', 'EASY', 'The Harry Potter series was written by J.K. Rowling.', NULL, 'true', 15000),
('Entertainment', 'T/F', 'EASY', 'Netflix started as a DVD rental service.', NULL, 'true', 15000),
('Entertainment', 'fillInBlank', 'EASY', 'What is the name of the fictional country in Black Panther?', NULL, 'Wakanda', 15000),
('Entertainment', 'multipleChoice', 'EASY', 'Which Disney movie features a character named Simba?', ARRAY['Bambi', 'The Jungle Book', 'The Lion King', 'Aladdin'], '2', 15000),
('Entertainment', 'fillInBlank', 'EASY', 'What is the name of the wizard school in Harry Potter?', NULL, 'Hogwarts', 15000),
('Entertainment', 'multipleChoice', 'EASY', 'Who sang "Shape of You"?', ARRAY['Justin Bieber', 'Ed Sheeran', 'Drake', 'The Weeknd'], '1', 15000),
('Entertainment', 'T/F', 'EASY', 'Friends is set in New York City.', NULL, 'true', 15000),
('Entertainment', 'multipleChoice', 'EASY', 'What movie franchise features a character called Iron Man?', ARRAY['DC Universe', 'Marvel Cinematic Universe', 'Star Wars', 'Transformers'], '1', 15000),
('Entertainment', 'T/F', 'EASY', 'Beyonce was part of Destiny''s Child.', NULL, 'true', 15000),
('Entertainment', 'fillInBlank', 'EASY', 'What animated movie features a clownfish named Nemo?', NULL, 'Finding Nemo', 15000),

-- MEDIUM
('Entertainment', 'multipleChoice', 'MEDIUM', 'Which TV show features the Iron Throne?', ARRAY['The Witcher', 'Game of Thrones', 'Lord of the Rings', 'Vikings'], '1', 20000),
('Entertainment', 'multipleChoice', 'MEDIUM', 'Who directed Inception?', ARRAY['Steven Spielberg', 'Christopher Nolan', 'Martin Scorsese', 'James Cameron'], '1', 20000),
('Entertainment', 'T/F', 'MEDIUM', 'The movie "Parasite" (2019) was the first non-English film to win Best Picture at the Oscars.', NULL, 'true', 20000),
('Entertainment', 'fillInBlank', 'MEDIUM', 'What is the highest-grossing film of all time (not adjusted for inflation)?', NULL, 'Avatar', 25000),
('Entertainment', 'multipleChoice', 'MEDIUM', 'Which artist has the most Grammy Awards of all time?', ARRAY['Beyonce', 'Quincy Jones', 'Georg Solti', 'Stevie Wonder'], '0', 25000),
('Entertainment', 'T/F', 'MEDIUM', 'Breaking Bad is set in Albuquerque, New Mexico.', NULL, 'true', 20000),
('Entertainment', 'fillInBlank', 'MEDIUM', 'What is the name of the fictional metal in the Marvel universe that Captain America''s shield is made of?', NULL, 'vibranium', 20000),
('Entertainment', 'multipleChoice', 'MEDIUM', 'Which band released the album "Dark Side of the Moon"?', ARRAY['Led Zeppelin', 'Pink Floyd', 'The Rolling Stones', 'Queen'], '1', 20000),
('Entertainment', 'multipleChoice', 'MEDIUM', 'In The Office (US), what is the name of the paper company?', ARRAY['Dunder Mifflin', 'Sabre', 'Staples', 'Paper Plus'], '0', 20000),
('Entertainment', 'T/F', 'MEDIUM', 'Stranger Things is set in the 1990s.', NULL, 'false', 20000),

-- HARD
('Entertainment', 'multipleChoice', 'HARD', 'What was the first feature-length animated film ever released?', ARRAY['Snow White', 'Fantasia', 'Pinocchio', 'El Apostol'], '3', 30000),
('Entertainment', 'fillInBlank', 'HARD', 'What is Quentin Tarantino''s first film?', NULL, 'Reservoir Dogs', 25000),
('Entertainment', 'T/F', 'HARD', 'The Shawshank Redemption was a box office hit when it was first released.', NULL, 'false', 25000),
('Entertainment', 'multipleChoice', 'HARD', 'Which composer wrote the Four Seasons?', ARRAY['Mozart', 'Beethoven', 'Vivaldi', 'Bach'], '2', 25000),
('Entertainment', 'multipleChoice', 'HARD', 'What movie won the first-ever Academy Award for Best Picture?', ARRAY['Sunrise', 'Wings', 'The Jazz Singer', 'All Quiet on the Western Front'], '1', 30000),
('Entertainment', 'fillInBlank', 'HARD', 'What was the first music video played on MTV?', NULL, 'Video Killed the Radio Star', 30000),

-- ========================= FOOD & DRINK =========================

-- EASY
('Food & Drink', 'multipleChoice', 'EASY', 'What fruit is traditionally used to make guacamole?', ARRAY['Tomato', 'Avocado', 'Lime', 'Mango'], '1', 15000),
('Food & Drink', 'multipleChoice', 'EASY', 'What country is sushi originally from?', ARRAY['China', 'Korea', 'Japan', 'Thailand'], '2', 15000),
('Food & Drink', 'T/F', 'EASY', 'Carrots are naturally orange.', NULL, 'false', 15000),
('Food & Drink', 'T/F', 'EASY', 'Coffee beans are actually seeds.', NULL, 'true', 15000),
('Food & Drink', 'fillInBlank', 'EASY', 'What Italian dish is made of layers of pasta, meat sauce, and cheese?', NULL, 'lasagna', 15000),
('Food & Drink', 'multipleChoice', 'EASY', 'Which of these is NOT a citrus fruit?', ARRAY['Orange', 'Lemon', 'Banana', 'Grapefruit'], '2', 15000),
('Food & Drink', 'T/F', 'EASY', 'Peanuts are tree nuts.', NULL, 'false', 15000),
('Food & Drink', 'fillInBlank', 'EASY', 'What is the most popular pizza topping worldwide?', NULL, 'pepperoni', 15000),
('Food & Drink', 'multipleChoice', 'EASY', 'What is the main ingredient in hummus?', ARRAY['Lentils', 'Chickpeas', 'Black beans', 'Peas'], '1', 15000),
('Food & Drink', 'multipleChoice', 'EASY', 'Which country is known for croissants?', ARRAY['Italy', 'Spain', 'France', 'Germany'], '2', 15000),

-- MEDIUM
('Food & Drink', 'multipleChoice', 'MEDIUM', 'What spice gives curry its yellow color?', ARRAY['Paprika', 'Saffron', 'Turmeric', 'Cumin'], '2', 20000),
('Food & Drink', 'T/F', 'MEDIUM', 'White chocolate contains no cocoa solids.', NULL, 'true', 20000),
('Food & Drink', 'fillInBlank', 'MEDIUM', 'What grain is sake made from?', NULL, 'rice', 20000),
('Food & Drink', 'multipleChoice', 'MEDIUM', 'Which country produces the most coffee in the world?', ARRAY['Colombia', 'Ethiopia', 'Vietnam', 'Brazil'], '3', 20000),
('Food & Drink', 'multipleChoice', 'MEDIUM', 'What type of pasta is shaped like little ears?', ARRAY['Penne', 'Orecchiette', 'Farfalle', 'Rigatoni'], '1', 25000),
('Food & Drink', 'T/F', 'MEDIUM', 'Honey never spoils.', NULL, 'true', 20000),
('Food & Drink', 'fillInBlank', 'MEDIUM', 'What is the most expensive spice in the world by weight?', NULL, 'saffron', 25000),
('Food & Drink', 'multipleChoice', 'MEDIUM', 'Champagne can only legally come from which country?', ARRAY['Italy', 'Spain', 'France', 'Germany'], '2', 20000),

-- HARD
('Food & Drink', 'multipleChoice', 'HARD', 'What is the hottest chili pepper on the Scoville scale (as of 2024)?', ARRAY['Carolina Reaper', 'Pepper X', 'Trinidad Scorpion', 'Ghost Pepper'], '1', 25000),
('Food & Drink', 'T/F', 'HARD', 'Wasabi served at most restaurants outside Japan is actually horseradish dyed green.', NULL, 'true', 25000),
('Food & Drink', 'fillInBlank', 'HARD', 'What Japanese word means "grilled chicken skewers"?', NULL, 'yakitori', 30000),
('Food & Drink', 'multipleChoice', 'HARD', 'Which fruit has its seeds on the outside?', ARRAY['Raspberry', 'Strawberry', 'Blackberry', 'Kiwi'], '1', 20000),
('Food & Drink', 'multipleChoice', 'HARD', 'What is the traditional base spirit of a caipirinha?', ARRAY['Rum', 'Tequila', 'Cachaca', 'Vodka'], '2', 25000),

-- ========================= ANIMALS & NATURE =========================

-- EASY
('Animals & Nature', 'multipleChoice', 'EASY', 'What is the largest animal on Earth?', ARRAY['African Elephant', 'Blue Whale', 'Giraffe', 'Great White Shark'], '1', 15000),
('Animals & Nature', 'multipleChoice', 'EASY', 'How many legs does a spider have?', ARRAY['6', '8', '10', '12'], '1', 15000),
('Animals & Nature', 'T/F', 'EASY', 'Dolphins are fish.', NULL, 'false', 15000),
('Animals & Nature', 'T/F', 'EASY', 'A group of lions is called a pride.', NULL, 'true', 15000),
('Animals & Nature', 'fillInBlank', 'EASY', 'What is a baby kangaroo called?', NULL, 'joey', 15000),
('Animals & Nature', 'multipleChoice', 'EASY', 'Which animal is known as the King of the Jungle?', ARRAY['Tiger', 'Elephant', 'Lion', 'Gorilla'], '2', 15000),
('Animals & Nature', 'T/F', 'EASY', 'Penguins can fly.', NULL, 'false', 15000),
('Animals & Nature', 'fillInBlank', 'EASY', 'What is the fastest land animal?', NULL, 'cheetah', 15000),
('Animals & Nature', 'multipleChoice', 'EASY', 'What do caterpillars turn into?', ARRAY['Moths', 'Butterflies', 'Both moths and butterflies', 'Beetles'], '2', 15000),
('Animals & Nature', 'multipleChoice', 'EASY', 'Which bird is known for its colorful tail feathers?', ARRAY['Eagle', 'Peacock', 'Parrot', 'Flamingo'], '1', 15000),

-- MEDIUM
('Animals & Nature', 'multipleChoice', 'MEDIUM', 'What is the only mammal that can truly fly?', ARRAY['Flying squirrel', 'Bat', 'Sugar glider', 'Colugo'], '1', 20000),
('Animals & Nature', 'T/F', 'MEDIUM', 'Octopuses have three hearts.', NULL, 'true', 20000),
('Animals & Nature', 'fillInBlank', 'MEDIUM', 'What is the largest species of shark?', NULL, 'whale shark', 20000),
('Animals & Nature', 'multipleChoice', 'MEDIUM', 'Which animal has the longest lifespan?', ARRAY['Elephant', 'Bowhead Whale', 'Giant Tortoise', 'Greenland Shark'], '3', 25000),
('Animals & Nature', 'T/F', 'MEDIUM', 'Flamingos are naturally pink.', NULL, 'false', 20000),
('Animals & Nature', 'multipleChoice', 'MEDIUM', 'What is the process by which trees lose their leaves called?', ARRAY['Photosynthesis', 'Abscission', 'Transpiration', 'Germination'], '1', 25000),
('Animals & Nature', 'fillInBlank', 'MEDIUM', 'What type of animal is a Komodo dragon?', NULL, 'lizard', 20000),
('Animals & Nature', 'multipleChoice', 'MEDIUM', 'How many hearts does an earthworm have?', ARRAY['1', '3', '5', '7'], '2', 25000),

-- HARD
('Animals & Nature', 'T/F', 'HARD', 'A shrimp''s heart is in its head.', NULL, 'true', 25000),
('Animals & Nature', 'multipleChoice', 'HARD', 'What is the only continent with no native ant species?', ARRAY['Australia', 'Europe', 'Antarctica', 'Arctic'], '2', 25000),
('Animals & Nature', 'fillInBlank', 'HARD', 'What is the term for an animal that eats both plants and meat?', NULL, 'omnivore', 20000),
('Animals & Nature', 'multipleChoice', 'HARD', 'Which animal can regenerate its brain?', ARRAY['Starfish', 'Axolotl', 'Sea cucumber', 'Planarian'], '3', 30000),
('Animals & Nature', 'T/F', 'HARD', 'Cows have four stomachs.', NULL, 'false', 25000),
('Animals & Nature', 'multipleChoice', 'HARD', 'What is the most venomous snake in the world?', ARRAY['King Cobra', 'Black Mamba', 'Inland Taipan', 'Eastern Brown Snake'], '2', 25000),

-- ========================= POP CULTURE =========================

-- EASY
('Pop Culture', 'multipleChoice', 'EASY', 'What social media platform is known for disappearing messages?', ARRAY['Instagram', 'Twitter', 'Snapchat', 'Facebook'], '2', 15000),
('Pop Culture', 'T/F', 'EASY', 'TikTok was originally called Musical.ly.', NULL, 'false', 15000),
('Pop Culture', 'fillInBlank', 'EASY', 'What video game character is an Italian plumber?', NULL, 'Mario', 15000),
('Pop Culture', 'multipleChoice', 'EASY', 'Which app is known for short-form video content?', ARRAY['LinkedIn', 'Pinterest', 'TikTok', 'Reddit'], '2', 15000),
('Pop Culture', 'T/F', 'EASY', 'Minecraft is the best-selling video game of all time.', NULL, 'true', 15000),
('Pop Culture', 'multipleChoice', 'EASY', 'What is the name of Elon Musk''s space company?', ARRAY['Blue Origin', 'SpaceX', 'Virgin Galactic', 'NASA'], '1', 15000),
('Pop Culture', 'fillInBlank', 'EASY', 'What battle royale game features a character called Jonesy?', NULL, 'Fortnite', 15000),
('Pop Culture', 'multipleChoice', 'EASY', 'Which streaming service produces "Stranger Things"?', ARRAY['Hulu', 'Amazon Prime', 'Netflix', 'Disney+'], '2', 15000),
('Pop Culture', 'T/F', 'EASY', 'The "Like" button on Facebook was originally going to be called the "Awesome" button.', NULL, 'true', 20000),
('Pop Culture', 'multipleChoice', 'EASY', 'What K-pop group performed "Dynamite"?', ARRAY['BLACKPINK', 'BTS', 'EXO', 'TWICE'], '1', 15000),

-- MEDIUM
('Pop Culture', 'multipleChoice', 'MEDIUM', 'What year was the first iPhone released?', ARRAY['2005', '2006', '2007', '2008'], '2', 20000),
('Pop Culture', 'T/F', 'MEDIUM', 'The "Distracted Boyfriend" meme originated from a stock photo.', NULL, 'true', 20000),
('Pop Culture', 'fillInBlank', 'MEDIUM', 'What AI chatbot went viral in November 2022?', NULL, 'ChatGPT', 20000),
('Pop Culture', 'multipleChoice', 'MEDIUM', 'Which YouTuber held the record for most subscribers before T-Series?', ARRAY['MrBeast', 'PewDiePie', 'Markiplier', 'Logan Paul'], '1', 20000),
('Pop Culture', 'T/F', 'MEDIUM', 'Bitcoin was created by someone using the pseudonym Satoshi Nakamoto.', NULL, 'true', 20000),
('Pop Culture', 'multipleChoice', 'MEDIUM', 'What does "NFT" stand for?', ARRAY['New File Type', 'Non-Fungible Token', 'Network File Transfer', 'National Finance Trust'], '1', 20000),
('Pop Culture', 'fillInBlank', 'MEDIUM', 'What game caused a global craze in 2016 by using augmented reality to catch creatures?', NULL, 'Pokemon Go', 20000),
('Pop Culture', 'multipleChoice', 'MEDIUM', 'Which platform did Elon Musk acquire in 2022?', ARRAY['Facebook', 'Reddit', 'Twitter', 'Snapchat'], '2', 20000),

-- HARD
('Pop Culture', 'multipleChoice', 'HARD', 'What was the first video ever uploaded to YouTube?', ARRAY['Charlie Bit My Finger', 'Me at the Zoo', 'Evolution of Dance', 'Lazy Sunday'], '1', 30000),
('Pop Culture', 'T/F', 'HARD', 'The word "emoji" comes from the English words "emotion" and "icon".', NULL, 'false', 25000),
('Pop Culture', 'fillInBlank', 'HARD', 'What programming language was Facebook originally written in?', NULL, 'PHP', 25000),
('Pop Culture', 'multipleChoice', 'HARD', 'Which company created the first commercially successful smartphone?', ARRAY['Apple', 'Nokia', 'BlackBerry', 'Samsung'], '2', 30000),
('Pop Culture', 'T/F', 'HARD', 'Google was originally called BackRub.', NULL, 'true', 25000),
('Pop Culture', 'multipleChoice', 'HARD', 'What was the first video game to be played in space?', ARRAY['Tetris', 'Pong', 'Space Invaders', 'Game Boy Tetris'], '0', 30000);
