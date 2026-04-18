-- ~80 major European airports seed
INSERT INTO airports (iata, name, city, country, lat, lng, is_major) VALUES
-- UK
('LHR', 'London Heathrow',          'London',       'United Kingdom', 51.4700, -0.4543, true),
('LGW', 'London Gatwick',           'London',       'United Kingdom', 51.1537, -0.1821, true),
('STN', 'London Stansted',          'London',       'United Kingdom', 51.8850,  0.2350, false),
('LTN', 'London Luton',             'London',       'United Kingdom', 51.8747, -0.3683, false),
('MAN', 'Manchester',               'Manchester',   'United Kingdom', 53.3537, -2.2750, true),
('EDI', 'Edinburgh',                'Edinburgh',    'United Kingdom', 55.9500, -3.3725, true),
('BRS', 'Bristol',                  'Bristol',      'United Kingdom', 51.3827, -2.7191, false),
-- France
('CDG', 'Paris Charles de Gaulle',  'Paris',        'France',         49.0097,  2.5479, true),
('ORY', 'Paris Orly',               'Paris',        'France',         48.7233,  2.3794, true),
('NCE', 'Nice Côte d\'Azur',        'Nice',         'France',         43.6584,  7.2159, true),
('LYS', 'Lyon Saint-Exupéry',       'Lyon',         'France',         45.7256,  5.0811, false),
('MRS', 'Marseille',                'Marseille',    'France',         43.4393,  5.2214, false),
('BOD', 'Bordeaux',                 'Bordeaux',     'France',         44.8283, -0.7156, false),
-- Germany
('FRA', 'Frankfurt',                'Frankfurt',    'Germany',        50.0333,  8.5706, true),
('MUC', 'Munich',                   'Munich',       'Germany',        48.3538, 11.7861, true),
('BER', 'Berlin Brandenburg',       'Berlin',       'Germany',        52.3667, 13.5033, true),
('DUS', 'Düsseldorf',               'Düsseldorf',   'Germany',        51.2895,  6.7668, false),
('HAM', 'Hamburg',                  'Hamburg',      'Germany',        53.6304, 10.0060, false),
('CGN', 'Cologne Bonn',             'Cologne',      'Germany',        50.8659,  7.1427, false),
('STR', 'Stuttgart',                'Stuttgart',    'Germany',        48.6900,  9.2220, false),
-- Spain
('MAD', 'Madrid Barajas',           'Madrid',       'Spain',          40.4719, -3.5626, true),
('BCN', 'Barcelona El Prat',        'Barcelona',    'Spain',          41.2971,  2.0785, true),
('AGP', 'Málaga',                   'Málaga',       'Spain',          36.6749, -4.4991, false),
('ALC', 'Alicante',                 'Alicante',     'Spain',          38.2822, -0.5582, false),
('PMI', 'Palma de Mallorca',        'Palma',        'Spain',          39.5517,  2.7388, false),
('SVQ', 'Seville',                  'Seville',      'Spain',          37.4180, -5.8931, false),
('VLC', 'Valencia',                 'Valencia',     'Spain',          39.4893, -0.4816, false),
('TFS', 'Tenerife South',           'Tenerife',     'Spain',          28.0445, -16.5725, false),
-- Italy
('FCO', 'Rome Fiumicino',           'Rome',         'Italy',          41.8003, 12.2389, true),
('MXP', 'Milan Malpensa',           'Milan',        'Italy',          45.6306,  8.7231, true),
('LIN', 'Milan Linate',             'Milan',        'Italy',          45.4495,  9.2767, false),
('VCE', 'Venice Marco Polo',        'Venice',       'Italy',          45.5053, 12.3519, false),
('NAP', 'Naples',                   'Naples',       'Italy',          40.8860, 14.2908, false),
('BGY', 'Milan Bergamo',            'Milan',        'Italy',          45.6739,  9.7042, false),
('CTA', 'Catania',                  'Catania',      'Italy',          37.4668, 15.0664, false),
('PSA', 'Pisa',                     'Pisa',         'Italy',          43.6839, 10.3927, false),
-- Netherlands
('AMS', 'Amsterdam Schiphol',       'Amsterdam',    'Netherlands',    52.3086,  4.7639, true),
('EIN', 'Eindhoven',                'Eindhoven',    'Netherlands',    51.4501,  5.3748, false),
-- Belgium
('BRU', 'Brussels',                 'Brussels',     'Belgium',        50.9010,  4.4844, true),
('CRL', 'Brussels Charleroi',       'Brussels',     'Belgium',        50.4592,  4.4538, false),
-- Austria
('VIE', 'Vienna',                   'Vienna',       'Austria',        48.1103, 16.5697, true),
('SZG', 'Salzburg',                 'Salzburg',     'Austria',        47.7933, 13.0043, false),
('INN', 'Innsbruck',                'Innsbruck',    'Austria',        47.2600, 11.3440, false),
-- Switzerland
('ZRH', 'Zurich',                   'Zurich',       'Switzerland',    47.4647,  8.5492, true),
('GVA', 'Geneva',                   'Geneva',       'Switzerland',    46.2381,  6.1089, true),
('BSL', 'Basel EuroAirport',        'Basel',        'Switzerland',    47.5996,  7.5290, false),
-- Portugal
('LIS', 'Lisbon Humberto Delgado',  'Lisbon',       'Portugal',       38.7813, -9.1359, true),
('OPO', 'Porto',                    'Porto',        'Portugal',       41.2481, -8.6814, false),
('FAO', 'Faro',                     'Faro',         'Portugal',       37.0144, -7.9659, false),
-- Scandinavia
('ARN', 'Stockholm Arlanda',        'Stockholm',    'Sweden',         59.6519, 17.9186, true),
('OSL', 'Oslo Gardermoen',          'Oslo',         'Norway',         60.1939, 11.1004, true),
('CPH', 'Copenhagen',               'Copenhagen',   'Denmark',        55.6180, 12.6561, true),
('HEL', 'Helsinki',                 'Helsinki',     'Finland',        60.3172, 24.9633, true),
('BGO', 'Bergen',                   'Bergen',       'Norway',         60.2934,  5.2181, false),
('GOT', 'Gothenburg Landvetter',    'Gothenburg',   'Sweden',         57.6628, 12.2798, false),
-- Eastern Europe / Balkans
('WAW', 'Warsaw Chopin',            'Warsaw',       'Poland',         52.1672, 20.9679, true),
('KRK', 'Kraków',                   'Kraków',       'Poland',         50.0777, 19.7848, false),
('PRG', 'Prague Václav Havel',      'Prague',       'Czechia',        50.1008, 14.2600, true),
('BUD', 'Budapest',                 'Budapest',     'Hungary',        47.4369, 19.2556, true),
('BEG', 'Belgrade Nikola Tesla',    'Belgrade',     'Serbia',         44.8184, 20.3091, false),
('ZAG', 'Zagreb',                   'Zagreb',       'Croatia',        45.7429, 16.0688, false),
('SPU', 'Split',                    'Split',        'Croatia',        43.5389, 16.2980, false),
('DBV', 'Dubrovnik',                'Dubrovnik',    'Croatia',        42.5614, 18.2682, false),
('ATH', 'Athens Eleftherios Venizelos','Athens',    'Greece',         37.9364, 23.9445, true),
('HER', 'Heraklion',                'Crete',        'Greece',         35.3397, 25.1803, false),
('SKG', 'Thessaloniki',             'Thessaloniki', 'Greece',         40.5197, 22.9709, false),
('RHO', 'Rhodes Diagoras',          'Rhodes',       'Greece',         36.4054, 28.0862, false),
('OTP', 'Bucharest Henri Coandă',   'Bucharest',    'Romania',        44.5711, 26.0850, false),
('SOF', 'Sofia',                    'Sofia',        'Bulgaria',       42.6952, 23.4114, false),
-- Ireland
('DUB', 'Dublin',                   'Dublin',       'Ireland',        53.4213, -6.2701, true),
-- Luxembourg / Iceland
('LUX', 'Luxembourg Findel',        'Luxembourg',   'Luxembourg',     49.6233,  6.2044, false),
('KEF', 'Reykjavik Keflavik',       'Reykjavik',    'Iceland',        63.9850, -22.6056, false),
-- Turkey (European side)
('IST', 'Istanbul',                 'Istanbul',     'Turkey',         41.2753, 28.7519, true),
('SAW', 'Istanbul Sabiha Gökçen',   'Istanbul',     'Turkey',         40.8986, 29.3092, false),
-- Malta / Cyprus
('MLA', 'Malta',                    'Valletta',     'Malta',          35.8575, 14.4775, false),
('LCA', 'Larnaca',                  'Larnaca',      'Cyprus',         34.8752, 33.6249, false)
ON CONFLICT (iata) DO NOTHING;
