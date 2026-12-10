// Fictional businesses at real South African places. Coordinates are approximate.
const stay = (title, description, price, [bedrooms, beds, bathrooms, guests], solar = true, parking = true, landmark) =>
  ({ type: 'accommodation', title, description, price, model: 'per_night', landmark, d: { guests, bedrooms, beds, bathrooms, solar, parking } });

const venue = (title, description, price, seats, { projector = true, sound = true, catering = true, power = true } = {}, landmark) =>
  ({ type: 'conference_venue', title, description, price, model: 'per_day', landmark, d: { seats, projector, sound, catering, power } });

const activity = (title, description, price, [minutes, group, meeting], { food = false, fitness = 'Easy' } = {}, landmark) =>
  ({ type: 'activity', title, description, price, model: 'per_person', landmark, d: { minutes, group, meeting, food, fitness } });

export const towns = [
  {
    province: 'Gauteng', name: 'Johannesburg', postalCode: '2000', lat: -26.2041, lng: 28.0473,
    listings: [
      stay('Maboneng Loft Apartment', 'Light-filled industrial loft with city views, fast fibre Wi-Fi and cafes on the doorstep.', 1150, [1, 2, 1, 3], true, true, 'Near the Maboneng Precinct'),
      venue('Sandton Executive Boardroom Suite', 'Two boardrooms and a breakout lounge for strategy sessions, interviews and product launches.', 6800, 40, {}, 'Close to the Gautrain station'),
      activity('Apartheid Museum & Constitution Hill Day Tour', "Guided half-day through two of the country's most important heritage sites.", 420, [270, 12, 'Apartheid Museum main entrance'], { food: true }),
    ],
  },
  {
    province: 'Gauteng', name: 'Pretoria', postalCode: '0002', lat: -25.7479, lng: 28.2293,
    listings: [
      stay('Jacaranda Garden Cottage', 'Quiet self-catering cottage under old jacaranda trees, five minutes from Hatfield.', 980, [2, 3, 1, 5], true, true, 'Brooklyn, off Lange Street'),
      venue('Union Buildings View Conference Centre', 'Tiered auditorium and four seminar rooms with full hybrid-meeting equipment.', 9500, 180, {}, 'Opposite Meintjieskop'),
      activity('Voortrekker Monument & Church Square Walk', "Relaxed guided walk through Pretoria's monuments, architecture and history.", 280, [180, 15, 'Voortrekker Monument car park']),
    ],
  },
  {
    province: 'Gauteng', name: 'Soweto', postalCode: '1804', lat: -26.2678, lng: 27.8585,
    listings: [
      stay('Vilakazi Street Guesthouse', 'Warm family-run guesthouse steps from the famous Vilakazi Street restaurants.', 780, [3, 4, 2, 6], true, true, 'Vilakazi Street, Orlando West'),
      venue('Soweto Community Hall & Learning Hub', 'Flexible hall with projector and stage, popular for training days and community events.', 3200, 120, {}, 'Near Orlando Stadium'),
      activity('Soweto Cycle & Street Food Tour', 'Guided bicycle route through the township stopping for local street food and live music.', 360, [210, 10, 'Vilakazi Street bicycle hub'], { food: true, fitness: 'Moderate' }),
    ],
  },
  {
    province: 'Gauteng', name: 'Cullinan', postalCode: '1000', lat: -25.6772, lng: 28.5156,
    listings: [
      stay('Diamond Mine Village Cottage', "Historic stone cottage with fireplace in Cullinan's old mining village.", 890, [2, 3, 1, 4], false, true, 'Oak Avenue, near the mine'),
      venue('Premier Mine Heritage Boardroom', 'Characterful boardroom for small executive retreats and team strategy days.', 4200, 30, { sound: false }, 'Near the Cullinan Diamond Mine'),
      activity('Cullinan Mine Heritage Tour', "Walk the historic mine precinct and hear the story of the world's largest rough diamond.", 310, [120, 20, 'Mine tour office']),
    ],
  },
  {
    province: 'Western Cape', name: 'Cape Town', postalCode: '8001', lat: -33.9249, lng: 18.4241,
    listings: [
      stay('Camps Bay Sunset Studio', 'Compact seaside studio with ocean views, a short walk from the beach and restaurants.', 1850, [1, 2, 1, 2], true, true, 'Victoria Road, Camps Bay'),
      venue('Waterfront Harbour Conference Room', 'Bright waterfront venue with harbour views for conferences and product showcases.', 12500, 150, {}, 'Near the Clock Tower precinct'),
      activity('Table Mountain Sunrise Hike', 'Guided sunrise ascent via Platteklip Gorge with a hot breakfast at the top.', 520, [300, 10, 'Lower Cable Station car park'], { food: true, fitness: 'Challenging' }),
    ],
  },
  {
    province: 'Western Cape', name: 'Stellenbosch', postalCode: '7600', lat: -33.9321, lng: 18.8602,
    listings: [
      stay('Oak Street Vineyard Guest Suite', 'Elegant guest suite with private patio overlooking vines and the Simonsberg.', 1650, [1, 1, 1, 2], true, true, 'Off the R44 towards Paarl'),
      venue('Winelands Leadership Lodge', 'Retreat-style venue with boardroom, breakout garden and on-site catering team.', 8800, 60, {}, 'Dorp Street area'),
      activity('Cape Winelands Tasting & Cheese Tour', 'Visit three estates for guided tastings paired with local cheeses and charcuterie.', 650, [300, 8, 'Stellenbosch Visitor Centre'], { food: true }),
    ],
  },
  {
    province: 'Western Cape', name: 'Franschhoek', postalCode: '7690', lat: -33.9094, lng: 19.1189,
    listings: [
      stay('Huguenot Valley Cottage', 'Peaceful cottage surrounded by mountains with a plunge pool and secure parking.', 2200, [2, 3, 2, 5], true, true, 'Just outside the village centre'),
      venue('Franschhoek Barrel Room Events Space', 'Atmospheric barrel cellar converted into a venue for workshops and dinners.', 7600, 80, {}, 'Main Road, Franschhoek'),
      activity('Franschhoek Vintage Tram Day Pass', 'Hop-on hop-off tram and bus loop through vineyards and wine farms.', 480, [360, 30, 'Franschhoek railway station']),
    ],
  },
  {
    province: 'Western Cape', name: 'Knysna', postalCode: '6570', lat: -34.0356, lng: 23.0471,
    listings: [
      stay('Knysna Lagoon View Villa', 'Spacious villa with sun deck over the lagoon and a short drive to Thesen Island.', 2400, [3, 5, 3, 8], true, true, 'Leisure Isle Drive'),
      venue('Heads Retreat Conference Hall', 'Open-plan hall with lagoon outlooks, ideal for retreats and large gatherings.', 5400, 100, {}, 'Near the Knysna Heads viewpoint'),
      activity('Knysna Forest Canopy Walk', 'Gentle guided forest trail with treetop walkway and birding.', 290, [150, 14, 'Garden of Eden car park']),
    ],
  },
  {
    province: 'KwaZulu-Natal', name: 'Durban', postalCode: '4001', lat: -29.8587, lng: 31.0218,
    listings: [
      stay('Golden Mile Beach Apartment', 'Fully equipped apartment a short walk from the promenade with sea breezes.', 1100, [2, 3, 1, 5], true, true, 'Marine Parade'),
      venue('Durban Beachfront Meeting Rooms', 'Modern conference rooms near the beachfront for corporate events and exhibitions.', 7900, 200, {}, 'Walnut Road'),
      activity('Durban Curry Trail & Market Tour', 'Taste bunny chow, spice-market snacks and Indian-inspired street food.', 450, [210, 12, 'Victoria Street Market gate'], { food: true }),
    ],
  },
  {
    province: 'KwaZulu-Natal', name: 'Underberg', postalCode: '3257', lat: -29.7873, lng: 29.5013,
    listings: [
      stay('Southern Drakensberg Hikers Lodge', 'Cosy lodge with log fires, hearty meals and trail access for hikers.', 1350, [4, 6, 3, 10], true, true, 'Sani Pass road'),
      venue('Drakensberg Mountain Retreat Hall', 'Remote retreat hall with mountain views and generator backup for team offsites.', 4600, 70, {}, 'Near Himeville'),
      activity('Sani Pass Day Tour to Lesotho', 'Guided 4x4 journey up Sani Pass with a village visit and hot lunch.', 950, [600, 8, 'Sani Pass Lodge forecourt'], { food: true }),
    ],
  },
  {
    province: 'KwaZulu-Natal', name: 'Ballito', postalCode: '4420', lat: -29.5392, lng: 31.2144,
    listings: [
      stay('Dolphin Coast Beach House', 'Family-friendly beach house with garden and braai area on the Dolphin Coast.', 2800, [4, 8, 3, 10], true, true, 'Compensation Beach road'),
      venue('Ballito Innovation Hub', 'Co-working and meeting space with hot desks, boardrooms and a training lab.', 3600, 50, { catering: false }, 'Ballito junction area'),
      activity('Ballito Surf & Beach Lesson', 'Beginner-friendly surf lesson with qualified instructors and all equipment.', 380, [120, 10, 'Willard Beach life-saver hut']),
    ],
  },
  {
    province: 'Mpumalanga', name: 'Mbombela', postalCode: '1200', lat: -25.4753, lng: 30.9694,
    listings: [
      stay('Lowveld Garden Suites', 'Quiet garden suites a short drive from the Lowveld botanical area.', 950, [1, 2, 1, 3], true, true, 'Near Riverside'),
      venue('Mbombela Business Centre Boardroom', 'Well-equipped boardrooms in the Riverside business node.', 3900, 45, {}, 'Riverside area'),
      activity('Lowveld Botanical Garden Guided Walk', 'Early-morning guided walk through the river gorge and subtropical garden.', 120, [90, 20, 'Botanical Garden main gate']),
    ],
  },
  {
    province: 'Mpumalanga', name: 'Graskop', postalCode: '1270', lat: -24.9367, lng: 30.8456,
    listings: [
      stay('Panorama Rest Guesthouse', "Comfortable guesthouse near God's Window with log fire evenings.", 920, [3, 5, 2, 7], false, true, 'Hendriksdal Road'),
      venue('Graskop Forest Meeting Barn', 'Rustic timber barn for small workshops, wellness retreats and team-building.', 2800, 35, { sound: false }, 'Near the Big Swing'),
      activity('Blyde River Canyon Scenic Day Trip', "Guided drive through viewpoints including Three Rondavels and Bourke's Luck Potholes.", 480, [480, 10, 'Graskop Visitor Centre'], { food: true }),
    ],
  },
  {
    province: 'Mpumalanga', name: 'Hazyview', postalCode: '1242', lat: -25.0479, lng: 31.1286,
    listings: [
      stay('Kruger Gate Bush Cottages', "Stone-and-thatch cottages minutes from Kruger Park's Phabeni Gate.", 1750, [2, 4, 2, 6], true, true, 'Phabeni Gate road'),
      venue('Sabie River Team Retreat Venue', 'Riverside retreat venue with boma, breakout decks and full catering.', 6100, 90, {}, 'Off the R536'),
      activity('Kruger Big Five Game Drive', 'Guided open-vehicle drive in the Kruger Park with an experienced ranger.', 1250, [300, 8, 'Phabeni Gate pick-up'], { food: true }),
    ],
  },
  {
    province: 'Eastern Cape', name: 'Gqeberha', postalCode: '6001', lat: -33.9608, lng: 25.6022,
    listings: [
      stay('Humewood Seafront Apartment', 'Bright apartment with sea views near Hobie Beach and the promenade.', 1050, [2, 3, 1, 5], true, true, 'Marine Drive, Humewood'),
      venue('Baywest Business Meeting Suites', 'Professional meeting suites with fibre, secure parking and onsite catering.', 4800, 60, {}, 'Baywest precinct'),
      activity('Addo Elephant Park Day Safari', 'Full-day guided safari to see elephants, buffalo and other big game.', 880, [540, 8, 'Hotel pick-up in Gqeberha'], { food: true }),
    ],
  },
  {
    province: 'Eastern Cape', name: 'Coffee Bay', postalCode: '5100', lat: -31.9822, lng: 29.1486,
    listings: [
      stay('Hole in the Wall Beach Cabin', 'Simple cabin steps from the beach with ocean breezes and sunset decks.', 650, [1, 3, 1, 4], false, true, 'Near the Hole in the Wall'),
      venue('Coffee Bay Wellness Retreat Hall', 'Open wooden hall for yoga, wellness weekends and small training retreats.', 1900, 40, { projector: false, sound: false, power: false }, 'Beach road'),
      activity('Hole in the Wall Coastal Hike', 'Scenic guided coastal walk with village visit and optional swim.', 220, [180, 12, 'Coffee Bay Backpackers'], { fitness: 'Moderate' }),
    ],
  },
  {
    province: 'Eastern Cape', name: 'Graaff-Reinet', postalCode: '6280', lat: -32.2522, lng: 24.5309,
    listings: [
      stay('Valley of Desolation View Cottage', 'Cottage with long Karoo views, thick walls and cool evenings.', 980, [2, 3, 1, 4], true, true, 'Valley of Desolation road'),
      venue('Karoo Heritage Boardroom', 'Intimate heritage boardroom within a restored Cape Dutch building.', 2600, 25, { sound: false }, 'Church Street'),
      activity('Camdeboo National Park Sunset Drive', 'Guided late-afternoon drive and sundowners at the Valley of Desolation.', 340, [150, 10, 'Camdeboo Park entrance']),
    ],
  },
  {
    province: 'Eastern Cape', name: 'Mthatha', postalCode: '5099', lat: -31.5889, lng: 28.7844,
    listings: [
      stay('Qunu Heritage Lodge', 'Modern lodge for visitors exploring Mandela heritage sites around Qunu.', 890, [2, 3, 1, 4], true, true, 'Near N2 Qunu turn-off'),
      venue('Mthatha Civic Conference Centre', 'Tiered conference hall and breakout rooms with solar and generator backup.', 5200, 160, {}, 'Sutherland Street'),
      activity('Nelson Mandela Museum Guided Tour', 'Guided tour of the Mandela museum precinct in Qunu with local storytelling.', 180, [120, 25, 'Museum entrance']),
    ],
  },
  {
    province: 'Free State', name: 'Clarens', postalCode: '9707', lat: -28.5147, lng: 28.4256,
    listings: [
      stay('Maluti Sandstone Cottage', 'Charming sandstone cottage with a fireplace beneath the Maluti mountains.', 1450, [2, 3, 2, 5], true, true, 'Near the village square'),
      venue('Golden Gate Highlands Retreat Centre', 'Retreat venue with large hall, breakout lounge and kitchen facilities.', 5100, 70, {}, 'Road to Golden Gate'),
      activity('Golden Gate Hiking & Picnic Day', 'Guided scenic hike on sandstone trails followed by a packed picnic lunch.', 310, [300, 12, 'Golden Gate main gate'], { food: true, fitness: 'Moderate' }),
    ],
  },
  {
    province: 'Free State', name: 'Parys', postalCode: '9585', lat: -26.9, lng: 27.4575,
    listings: [
      stay('Vaal River Guest Villa', 'Spacious riverside villa with a braai deck and mooring for small boats.', 1900, [3, 6, 3, 8], true, true, 'Riverside Drive'),
      venue('Parys Business Retreat Lodge', 'Comfortable lodge with meeting hall and breakout gardens for corporate retreats.', 4200, 55, {}, 'Off Bree Street'),
      activity('Vaal River Canoe & Picnic', 'Relaxed canoe trip along the Vaal River with picnic lunch.', 350, [210, 10, 'Parys canoe launch'], { food: true }),
    ],
  },
  {
    province: 'Limpopo', name: 'Polokwane', postalCode: '0699', lat: -23.9045, lng: 29.4689,
    listings: [
      stay('Baobab Guest Lodge', 'Modern lodge with shaded patio, secure parking and quick access to the N1.', 780, [2, 3, 2, 5], true, true, 'Near Landdros Mare Street'),
      venue('Polokwane Corporate Learning Centre', 'Training rooms and boardrooms with high-speed internet and daily catering options.', 3400, 80, {}, 'Hospital Street precinct'),
      activity('Polokwane Game Reserve Guided Walk', 'Walk among zebra and giraffe in a reserve minutes from the city.', 210, [120, 15, 'Game Reserve gate']),
    ],
  },
  {
    province: 'North West', name: 'Rustenburg', postalCode: '0299', lat: -25.6676, lng: 27.2421,
    listings: [
      stay('Magaliesberg Bush Lodge', 'Peaceful bush lodge near the hills with a pool and sunset deck.', 1250, [3, 5, 2, 7], true, true, 'Off the R104'),
      venue('Rustenburg Conference & Training Hub', 'Large hall and classrooms with solar-backed power for corporate programmes.', 5600, 220, {}, 'Beyers Naude Drive'),
      activity('Pilanesberg Walking Safari', 'Guided bush walk in Pilanesberg Game Reserve with an experienced ranger.', 520, [240, 8, 'Manyane Gate'], { food: true, fitness: 'Moderate' }),
    ],
  },
  {
    province: 'North West', name: 'Potchefstroom', postalCode: '2531', lat: -26.7145, lng: 27.097,
    listings: [
      stay('Mooi River Studio Apartment', 'Neat studio apartments close to the university, ideal for short stays.', 550, [1, 1, 1, 2], true, true, 'Near Mooi River bridge'),
      venue('Potch Research & Innovation Suite', 'Seminar rooms with AV, whiteboards and Wi-Fi for workshops and conferences.', 3000, 90, {}, 'Hartbeesfontein Road'),
      activity('Potchefstroom Heritage Walk', 'Guided heritage walk with local history stories.', 90, [90, 20, 'Church Street bandstand']),
    ],
  },
  {
    province: 'North West', name: 'Mahikeng', postalCode: '2745', lat: -25.8601, lng: 25.6402,
    listings: [
      stay('Barolong Guest Villa', 'Quiet villa with garden, covered parking and solar lighting.', 640, [2, 3, 2, 5], true, true, 'Near the Mafikeng Museum'),
      venue('Mahikeng Cultural Conference Centre', 'Auditorium and break-out rooms for government and community events.', 4100, 200, {}, 'Lucas Mangope Highway'),
      activity('Mafikeng Siege History Tour', 'Guided historical tour of key sites linked to the 1899 Siege of Mafeking.', 180, [120, 20, 'Mafikeng Museum']),
    ],
  },
  {
    province: 'Northern Cape', name: 'Kimberley', postalCode: '8301', lat: -28.7282, lng: 24.7499,
    listings: [
      stay('Big Hole Heritage Guesthouse', 'Victorian-style guesthouse a short walk from the Big Hole.', 850, [3, 5, 2, 6], true, true, 'Near the Big Hole Museum'),
      venue('Diamond Fields Conference Centre', 'Conference venue with solar backup and open courtyard for functions.', 3900, 120, {}, 'Jones Street'),
      activity('Big Hole & Mine Museum Tour', 'Guided tour of the Big Hole viewing platform and the open-air mine museum.', 160, [120, 25, 'Big Hole ticket office']),
    ],
  },
  {
    province: 'Northern Cape', name: 'Upington', postalCode: '8800', lat: -28.4478, lng: 21.2561,
    listings: [
      stay('Orange River Riverside Chalet', 'Riverside chalet with a pool and shaded braai area overlooking the Orange River.', 1050, [2, 3, 1, 5], true, true, 'River road, Upington'),
      venue('Kalahari Gateway Meeting Hall', 'Air-conditioned meeting hall with full AV, ideal for regional workshops.', 3500, 90, {}, 'Schroder Street'),
      activity('Orange River Sunset Cruise', 'Relaxed sunset cruise on the Orange River with drinks and snacks.', 420, [150, 12, 'Public jetty'], { food: true }),
    ],
  },
];
