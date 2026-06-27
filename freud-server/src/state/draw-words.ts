// System word bank for the turn-based "general" Draw & Guess category.
// These are concrete, depictable subjects (and a set of well-known people /
// characters) suitable for a drawing-and-guessing game.

export const drawWords: string[] = [
  // ── Animals ─────────────────────────────────────────────
  "cat", "dog", "elephant", "giraffe", "lion", "tiger", "bear", "monkey",
  "zebra", "kangaroo", "panda", "koala", "penguin", "owl", "eagle", "parrot",
  "flamingo", "peacock", "snake", "crocodile", "turtle", "frog", "lizard",
  "dinosaur", "shark", "whale", "dolphin", "octopus", "jellyfish", "crab",
  "starfish", "seahorse", "butterfly", "bee", "ant", "spider", "ladybug",
  "snail", "rabbit", "squirrel", "hedgehog", "fox", "wolf", "deer", "horse",
  "cow", "pig", "sheep", "chicken", "rooster", "duck", "mouse", "bat",
  "camel", "rhinoceros",

  // ── Food & drink ────────────────────────────────────────
  "apple", "banana", "orange", "grape", "strawberry", "watermelon",
  "pineapple", "cherry", "lemon", "peach", "pear", "coconut", "avocado",
  "tomato", "carrot", "potato", "corn", "broccoli", "mushroom", "pumpkin",
  "pizza", "hamburger", "hotdog", "sandwich", "taco", "sushi", "spaghetti",
  "bread", "cheese", "egg", "donut", "cake", "cupcake", "cookie", "pie",
  "ice cream", "popcorn", "pancake", "waffle", "candy", "lollipop", "milk",
  "coffee", "cocktail", "fries",

  // ── Household objects ───────────────────────────────────
  "chair", "table", "sofa", "bed", "lamp", "clock", "mirror", "door",
  "window", "key", "candle", "vase", "bucket", "broom", "toothbrush", "comb",
  "razor", "towel", "toilet", "bathtub", "shower", "sink", "refrigerator",
  "oven", "stove", "microwave", "toaster", "kettle", "spoon", "fork", "knife",
  "plate", "bowl", "cup", "mug", "teapot", "pan", "scissors", "umbrella",
  "television",

  // ── Clothing & accessories ──────────────────────────────
  "shirt", "pants", "dress", "skirt", "jacket", "sweater", "hat", "cap",
  "crown", "scarf", "gloves", "socks", "shoes", "boots", "tie", "belt",
  "glasses", "sunglasses", "ring", "necklace",

  // ── Nature & weather ────────────────────────────────────
  "sun", "moon", "star", "cloud", "rain", "snow", "snowflake", "lightning",
  "rainbow", "tornado", "volcano", "mountain", "river", "lake", "ocean",
  "wave", "waterfall", "island", "desert", "beach", "tree", "cactus",
  "flower", "rose", "sunflower", "leaf", "fire", "planet",

  // ── Body parts ──────────────────────────────────────────
  "eye", "ear", "nose", "mouth", "tooth", "hand", "foot", "finger", "arm",
  "leg", "knee", "heart", "brain", "skeleton", "mustache",

  // ── Vehicles & transport ────────────────────────────────
  "car", "truck", "bus", "train", "airplane", "helicopter", "rocket", "boat",
  "ship", "submarine", "sailboat", "canoe", "bicycle", "motorcycle", "scooter",
  "skateboard", "tractor", "ambulance", "taxi", "tank", "hot air balloon",
  "parachute", "anchor", "wheel", "fire truck",

  // ── Buildings & places ──────────────────────────────────
  "house", "castle", "tower", "lighthouse", "bridge", "barn", "church",
  "pyramid", "skyscraper", "tent", "igloo", "windmill", "hospital", "school",
  "library", "stadium", "airport", "hut", "treehouse", "fountain",

  // ── Sports & equipment ──────────────────────────────────
  "soccer ball", "basketball", "football", "baseball", "tennis racket",
  "golf club", "hockey stick", "baseball bat", "boxing gloves", "dumbbell",
  "skis", "surfboard", "snowboard", "helmet", "whistle", "trophy", "medal",
  "dartboard", "frisbee", "kite", "fishing rod", "jump rope",

  // ── Tools ───────────────────────────────────────────────
  "hammer", "screwdriver", "wrench", "saw", "drill", "axe", "shovel", "rake",
  "ladder", "nail", "ruler", "paintbrush", "pliers", "chainsaw", "flashlight",
  "magnet", "rope", "wheelbarrow",

  // ── Musical instruments ─────────────────────────────────
  "guitar", "piano", "violin", "drum", "trumpet", "saxophone", "flute",
  "harp", "accordion", "harmonica", "tambourine", "microphone", "headphones",
  "xylophone",

  // ── Technology ──────────────────────────────────────────
  "computer", "laptop", "keyboard", "monitor", "printer", "camera",
  "smartphone", "tablet", "battery", "lightbulb", "calculator", "robot",
  "satellite", "drone", "speaker", "game controller", "pencil", "pen",

  // ── School & office supplies ────────────────────────────
  "book", "notebook", "crayon", "marker", "eraser", "stapler", "paperclip",
  "envelope", "stamp", "map", "globe", "calendar",

  // ── Jobs & roles ────────────────────────────────────────
  "doctor", "nurse", "police officer", "firefighter", "chef", "teacher",
  "astronaut", "pilot", "soldier", "king", "queen", "knight", "pirate",
  "cowboy", "clown", "wizard", "ninja", "superhero",

  // ── Fantasy & mythical ──────────────────────────────────
  "unicorn", "mermaid", "fairy", "ghost", "vampire", "zombie", "werewolf",
  "monster", "alien", "genie", "elf", "troll", "dragon", "phoenix",

  // ── Actions (charades-style) ────────────────────────────
  "running", "jumping", "swimming", "dancing", "singing", "sleeping",
  "eating", "crying", "laughing", "sneezing", "kissing", "hugging", "fishing",
  "cooking", "painting", "reading", "writing", "climbing", "surfing", "flying",

  // ── Misc objects ────────────────────────────────────────
  "balloon", "gift", "box", "basket", "suitcase", "wallet", "coin",
  "treasure chest", "bomb", "sword", "shield", "telescope", "binoculars",
  "compass", "hourglass", "dice", "puzzle", "yo-yo", "snowman", "scarecrow",

  // ── People: musicians, actors & entertainers ────────────
  "Michael Jackson", "Elvis Presley", "Madonna", "Beyonce", "Taylor Swift",
  "Lady Gaga", "Bob Marley", "Freddie Mercury", "John Lennon", "Elton John",
  "Eminem", "Snoop Dogg", "Drake", "Rihanna", "Justin Bieber", "Ariana Grande",
  "Adele", "Ed Sheeran", "Will Smith", "Tom Cruise", "Johnny Depp",
  "Leonardo DiCaprio", "Brad Pitt", "Angelina Jolie", "Morgan Freeman",
  "Dwayne Johnson", "Arnold Schwarzenegger", "Jackie Chan", "Mr Bean",
  "Charlie Chaplin", "Marilyn Monroe", "Oprah Winfrey", "Keanu Reeves",
  "Robert Downey Jr", "Mr Beast",

  // ── People: athletes ────────────────────────────────────
  "Lionel Messi", "Cristiano Ronaldo", "Pele", "Diego Maradona", "Neymar",
  "Kylian Mbappe", "David Beckham", "Zlatan Ibrahimovic", "Ronaldinho",
  "LeBron James", "Michael Jordan", "Kobe Bryant", "Stephen Curry",
  "Shaquille O'Neal", "Usain Bolt", "Muhammad Ali", "Mike Tyson",
  "Floyd Mayweather", "Tiger Woods", "Serena Williams", "Roger Federer",
  "Rafael Nadal", "Novak Djokovic", "Tom Brady", "Lewis Hamilton",
  "Michael Phelps", "Conor McGregor", "Simone Biles",

  // ── People: historical figures & leaders ────────────────
  "Albert Einstein", "Isaac Newton", "Charles Darwin", "Nikola Tesla",
  "Leonardo da Vinci", "William Shakespeare", "Abraham Lincoln",
  "George Washington", "Napoleon", "Cleopatra", "Julius Caesar",
  "Mahatma Gandhi", "Nelson Mandela", "Martin Luther King", "Mother Teresa",
  "Queen Elizabeth", "Barack Obama", "Steve Jobs", "Bill Gates", "Elon Musk",

  // ── Fictional characters ────────────────────────────────
  "Mickey Mouse", "Donald Duck", "Bugs Bunny", "Spongebob", "Pikachu",
  "Mario", "Luigi", "Sonic", "Batman", "Superman", "Spiderman", "Iron Man",
  "Hulk", "Captain America", "Thor", "Wonder Woman", "Darth Vader", "Yoda",
  "Harry Potter", "Gandalf", "Shrek", "Buzz Lightyear", "Woody",
  "Homer Simpson", "Bart Simpson", "Winnie the Pooh", "Scooby Doo", "Minion",
  "Elsa", "Snow White", "Cinderella", "Pinocchio", "Peter Pan", "Captain Hook",
  "Hello Kitty", "Santa Claus", "Frankenstein",
];
