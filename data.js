// RANKD datasets. Each topic: items with a Wikipedia title (used to pull live
// photos + descriptions), a numeric value, and an optional note.
// Add a topic by copying one block. Order of items doesn't matter: the engine sorts.
window.RANKD_TOPICS = [
  {
    id: "expensive-things", cat: "Money", emoji: "💸",
    title: "Most Expensive Things Ever Made",
    sub: "Approximate total cost in US dollars",
    unit: "usd", source: "Published cost estimates (Wikipedia)",
    related: ["paintings", "buildings", "films"],
    items: [
      { t: "International Space Station", name: "International Space Station", v: 150e9 },
      { t: "Hong Kong–Zhuhai–Macau Bridge", name: "Hong Kong–Zhuhai–Macau Bridge", v: 18.8e9 },
      { t: "USS Gerald R. Ford", name: "USS Gerald R. Ford (aircraft carrier)", v: 13.3e9 },
      { t: "James Webb Space Telescope", name: "James Webb Space Telescope", v: 10e9 },
      { t: "Apple Park", name: "Apple Park", v: 5e9 },
      { t: "Large Hadron Collider", name: "Large Hadron Collider", v: 4.75e9 },
      { t: "Northrop B-2 Spirit", name: "B-2 Spirit bomber (each)", v: 2.1e9 },
      { t: "Antilia (building)", name: "Antilia (private home)", v: 2e9 },
      { t: "Burj Khalifa", name: "Burj Khalifa", v: 1.5e9 },
      { t: "Salvator Mundi (Leonardo)", name: "Salvator Mundi painting", v: 450.3e6 }
    ]
  },
  {
    id: "paintings", cat: "Money", emoji: "🖼️",
    title: "Most Expensive Paintings Ever Sold",
    sub: "Sale price in US dollars (not adjusted for inflation)",
    unit: "usd", source: "List of most expensive paintings (Wikipedia)",
    related: ["expensive-things", "films"],
    items: [
      { t: "Salvator Mundi (Leonardo)", name: "Salvator Mundi, Leonardo da Vinci", v: 450.3e6, note: "2017" },
      { t: "Interchange (de Kooning)", name: "Interchange, Willem de Kooning", v: 300e6, note: "2015" },
      { t: "The Card Players", name: "The Card Players, Paul Cézanne", v: 250e6, note: "2011" },
      { t: "When Will You Marry?", name: "When Will You Marry?, Paul Gauguin", v: 210e6, note: "2014" },
      { t: "Number 17A", name: "Number 17A, Jackson Pollock", v: 200e6, note: "2015" },
      { t: "The Standard Bearer (Rembrandt)", name: "The Standard Bearer, Rembrandt", v: 198e6, note: "2022" },
      { t: "Shot Marilyns", name: "Shot Sage Blue Marilyn, Andy Warhol", v: 195e6, note: "2022" },
      { t: "Water Serpents II", name: "Water Serpents II, Gustav Klimt", v: 183.8e6, note: "2013" },
      { t: "Pendant portraits of Maerten Soolmans and Oopjen Coppit", name: "Soolmans & Coppit portraits, Rembrandt", v: 180e6, note: "2016" },
      { t: "Les Femmes d'Alger", name: "Les Femmes d'Alger (Version O), Picasso", v: 179.4e6, note: "2015" }
    ]
  },
  {
    id: "films", cat: "Money", emoji: "🎬",
    title: "Highest-Grossing Movies of All Time",
    sub: "Worldwide box office in US dollars",
    unit: "usd", source: "List of highest-grossing films (Wikipedia), 2025",
    related: ["paintings", "populous"],
    items: [
      { t: "Avatar (2009 film)", name: "Avatar", v: 2.923e9, note: "2009" },
      { t: "Avengers: Endgame", name: "Avengers: Endgame", v: 2.799e9, note: "2019" },
      { t: "Avatar: The Way of Water", name: "Avatar: The Way of Water", v: 2.320e9, note: "2022" },
      { t: "Titanic (1997 film)", name: "Titanic", v: 2.264e9, note: "1997" },
      { t: "Ne Zha 2", name: "Ne Zha 2", v: 2.2e9, note: "2025" },
      { t: "Star Wars: The Force Awakens", name: "Star Wars: The Force Awakens", v: 2.071e9, note: "2015" },
      { t: "Avengers: Infinity War", name: "Avengers: Infinity War", v: 2.052e9, note: "2018" },
      { t: "Spider-Man: No Way Home", name: "Spider-Man: No Way Home", v: 1.921e9, note: "2021" },
      { t: "Inside Out 2", name: "Inside Out 2", v: 1.699e9, note: "2024" },
      { t: "Jurassic World", name: "Jurassic World", v: 1.671e9, note: "2015" }
    ]
  },
  {
    id: "buildings", cat: "Built", emoji: "🏙️",
    title: "Tallest Buildings in the World",
    sub: "Height in meters",
    unit: "m", source: "List of tallest buildings (Wikipedia)",
    related: ["stadiums", "mountains", "expensive-things"],
    items: [
      { t: "Burj Khalifa", name: "Burj Khalifa, Dubai", v: 828 },
      { t: "Merdeka 118", name: "Merdeka 118, Kuala Lumpur", v: 678.9 },
      { t: "Shanghai Tower", name: "Shanghai Tower, Shanghai", v: 632 },
      { t: "Abraj Al-Bait", name: "Makkah Royal Clock Tower, Mecca", v: 601 },
      { t: "Ping An International Finance Centre", name: "Ping An Finance Centre, Shenzhen", v: 599.1 },
      { t: "Lotte World Tower", name: "Lotte World Tower, Seoul", v: 554.5 },
      { t: "One World Trade Center", name: "One World Trade Center, New York", v: 541.3 },
      { t: "Guangzhou CTF Finance Centre", name: "Guangzhou CTF Finance Centre", v: 530 },
      { t: "Tianjin CTF Finance Centre", name: "Tianjin CTF Finance Centre", v: 530 },
      { t: "China Zun", name: "CITIC Tower (China Zun), Beijing", v: 528 }
    ]
  },
  {
    id: "stadiums", cat: "Built", emoji: "🏟️",
    title: "Biggest Stadiums on Earth",
    sub: "Seating capacity",
    unit: "seats", source: "List of stadiums by capacity (Wikipedia)",
    related: ["buildings", "populous"],
    items: [
      { t: "Narendra Modi Stadium", name: "Narendra Modi Stadium, India", v: 132000 },
      { t: "Rungrado 1st of May Stadium", name: "Rungrado 1st of May Stadium, North Korea", v: 114000 },
      { t: "Michigan Stadium", name: "Michigan Stadium, USA", v: 107601 },
      { t: "Beaver Stadium", name: "Beaver Stadium, USA", v: 106572 },
      { t: "Ohio Stadium", name: "Ohio Stadium, USA", v: 102780 },
      { t: "Kyle Field", name: "Kyle Field, USA", v: 102733 },
      { t: "Tiger Stadium (LSU)", name: "Tiger Stadium, USA", v: 102321 },
      { t: "Neyland Stadium", name: "Neyland Stadium, USA", v: 101915 },
      { t: "Bryant–Denny Stadium", name: "Bryant–Denny Stadium, USA", v: 100077 },
      { t: "Melbourne Cricket Ground", name: "Melbourne Cricket Ground, Australia", v: 100024 }
    ]
  },
  {
    id: "mountains", cat: "Earth", emoji: "🏔️",
    title: "Highest Mountains on Earth",
    sub: "Elevation above sea level in meters",
    unit: "m", source: "List of highest mountains on Earth (Wikipedia)",
    related: ["rivers", "buildings", "area"],
    items: [
      { t: "Mount Everest", name: "Mount Everest", v: 8849 },
      { t: "K2", name: "K2", v: 8611 },
      { t: "Kangchenjunga", name: "Kangchenjunga", v: 8586 },
      { t: "Lhotse", name: "Lhotse", v: 8516 },
      { t: "Makalu", name: "Makalu", v: 8485 },
      { t: "Cho Oyu", name: "Cho Oyu", v: 8188 },
      { t: "Dhaulagiri", name: "Dhaulagiri", v: 8167 },
      { t: "Manaslu", name: "Manaslu", v: 8163 },
      { t: "Nanga Parbat", name: "Nanga Parbat", v: 8126 },
      { t: "Annapurna", name: "Annapurna I", v: 8091 }
    ]
  },
  {
    id: "rivers", cat: "Earth", emoji: "🌊",
    title: "Longest Rivers in the World",
    sub: "Length in kilometers",
    unit: "km", source: "List of river systems by length (Wikipedia)",
    related: ["mountains", "area"],
    items: [
      { t: "Nile", name: "Nile", v: 6650 },
      { t: "Amazon River", name: "Amazon", v: 6400 },
      { t: "Yangtze", name: "Yangtze", v: 6300 },
      { t: "Mississippi River System", name: "Mississippi–Missouri", v: 6275 },
      { t: "Yenisey", name: "Yenisey", v: 5539 },
      { t: "Yellow River", name: "Yellow River", v: 5464 },
      { t: "Ob River", name: "Ob–Irtysh", v: 5410 },
      { t: "Paraná River", name: "Paraná", v: 4880 },
      { t: "Congo River", name: "Congo", v: 4700 },
      { t: "Amur River", name: "Amur", v: 4444 }
    ]
  },
  {
    id: "populous", cat: "World", emoji: "👥",
    title: "Most Populated Countries",
    sub: "People, 2024 UN estimate",
    unit: "people", source: "UN World Population Prospects 2024",
    related: ["area", "stadiums"],
    items: [
      { t: "India", name: "India", v: 1450.9e6 },
      { t: "China", name: "China", v: 1419.3e6 },
      { t: "United States", name: "United States", v: 345.4e6 },
      { t: "Indonesia", name: "Indonesia", v: 283.5e6 },
      { t: "Pakistan", name: "Pakistan", v: 251.3e6 },
      { t: "Nigeria", name: "Nigeria", v: 232.7e6 },
      { t: "Brazil", name: "Brazil", v: 211.9e6 },
      { t: "Bangladesh", name: "Bangladesh", v: 173.6e6 },
      { t: "Russia", name: "Russia", v: 144.8e6 },
      { t: "Ethiopia", name: "Ethiopia", v: 132.1e6 }
    ]
  },
  {
    id: "area", cat: "World", emoji: "🗺️",
    title: "Largest Countries by Area",
    sub: "Total area in square kilometers",
    unit: "km2", source: "UN Statistics Division",
    related: ["populous", "rivers", "mountains"],
    items: [
      { t: "Russia", name: "Russia", v: 17098246 },
      { t: "Canada", name: "Canada", v: 9984670 },
      { t: "United States", name: "United States", v: 9833517 },
      { t: "China", name: "China", v: 9596961 },
      { t: "Brazil", name: "Brazil", v: 8515767 },
      { t: "Australia", name: "Australia", v: 7741220 },
      { t: "India", name: "India", v: 3287263 },
      { t: "Argentina", name: "Argentina", v: 2780400 },
      { t: "Kazakhstan", name: "Kazakhstan", v: 2724900 },
      { t: "Algeria", name: "Algeria", v: 2381741 }
    ]
  }
];
