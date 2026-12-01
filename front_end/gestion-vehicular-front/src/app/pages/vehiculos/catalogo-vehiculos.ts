export type CatalogoMarcas = Record<string, string[]>;

export const CATALOGO_VEHICULOS: Record<string, CatalogoMarcas> = {
  ambulancia: {
    Chevrolet: ['Express 3500/4500', 'Silverado 3500/4500 HD'],
    'Citroën': ['Jumper'],
    Fiat: ['Ducato'],
    Ford: [
      'Transit',
      'E-350',
      'E-450 Super Duty',
      'F-350 Super Duty (módulo caja)',
      'F-450 Super Duty (módulo caja)',
      'F-550 Super Duty (módulo caja)',
    ],
    GMC: ['Savana'],
    Hyundai: ['H-1 (Starex)', 'Staria', 'H350 (Solati)'],
    Iveco: ['Daily'],
    Kia: ['K2700 (adaptada)'],
    Maxus: ['V80', 'V90'],
    'Mercedes-Benz': ['Sprinter (316, 416, 519 CDI)', 'Vito'],
    Opel: ['Movano'],
    Peugeot: ['Boxer'],
    RAM: ['ProMaster 2500/3500', 'RAM 3500/4500/5500 Chassis Cab'],
    Renault: ['Master'],
    Toyota: ['HiAce', 'Land Cruiser 78 (ambulancia rural 4x4)'],
    Volkswagen: ['Crafter', 'Transporter'],
  },

  auto: {
    Audi: ['A1', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'Q2', 'Q3', 'Q5', 'Q7', 'Q8', 'TT', 'R8', 'e-tron GT'],
    BMW: ['Serie 1', 'Serie 2', 'Serie 3', 'Serie 4', 'Serie 5', 'Serie 7', 'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'Z4', 'M3', 'M4', 'iX'],
    BYD: ['Dolphin', 'Yuan Plus', 'Song Plus', 'Seal', 'Tang'],
    Chery: ['Tiggo 2', 'Tiggo 4', 'Tiggo 7', 'Tiggo 8'],
    Chevrolet: ['Spark', 'Sail', 'Onix', 'Cavalier', 'Cruze', 'Malibu', 'Groove', 'Tracker', 'Captiva', 'Equinox', 'Blazer', 'Traverse', 'Tahoe', 'Suburban', 'Camaro', 'Corvette'],
    'Citroën': ['C3', 'C4', 'C5 Aircross'],
    Ford: ['Fiesta', 'Focus', 'Fusion', 'Mustang', 'EcoSport', 'Puma', 'Territory', 'Escape (Kuga)', 'Bronco', 'Bronco Sport', 'Edge', 'Explorer', 'Expedition', 'Mustang Mach-E'],
    Haval: ['Jolion', 'H6', 'Dargo'],
    Honda: ['Fit (Jazz)', 'City', 'Civic', 'Accord', 'WR-V', 'HR-V', 'ZR-V', 'CR-V', 'Pilot', 'Odyssey', 'Civic Type R'],
    Hyundai: ['i10 (Grand i10)', 'i20', 'i30', 'Accent', 'Elantra', 'Sonata', 'Venue', 'Creta', 'Kona', 'Tucson', 'Santa Fe', 'Palisade', 'Ioniq 5', 'Ioniq 6'],
    Jeep: ['Renegade', 'Compass', 'Cherokee', 'Grand Cherokee', 'Wrangler'],
    Kia: ['Morning (Picanto)', 'Soluto', 'Rio', 'K3', 'Cerato (Forte)', 'K5', 'Stinger', 'Sonet', 'Seltos', 'Niro', 'Sportage', 'Sorento', 'Carnival', 'Telluride', 'EV6', 'EV9'],
    Mazda: ['Mazda 2', 'Mazda 3', 'Mazda 6', 'CX-3', 'CX-30', 'CX-5', 'CX-50', 'CX-60', 'CX-9', 'CX-90', 'MX-5 Miata'],
    'Mercedes-Benz': ['Clase A', 'Clase B', 'Clase C', 'Clase E', 'Clase S', 'CLA', 'GLA', 'GLB', 'GLC', 'GLE', 'GLS', 'Clase G', 'AMG GT', 'EQA', 'EQE'],
    MG: ['MG 3', 'MG 5', 'MG ZS', 'MG HS', 'MG4'],
    Nissan: ['March (Micra)', 'Versa', 'Sentra', 'Altima', 'Maxima', 'Kicks', 'Qashqai', 'X-Trail (Rogue)', 'Pathfinder', 'Murano', 'Patrol', 'Z', 'GT-R', 'Leaf'],
    Peugeot: ['208', '308', '2008', '3008', '5008'],
    Porsche: ['911', 'Taycan', 'Macan', 'Cayenne'],
    Renault: ['Kwid', 'Clio', 'Sandero', 'Stepway', 'Megane', 'Duster', 'Captur', 'Koleos', 'Arkana'],
    Subaru: ['Impreza', 'WRX', 'Legacy', 'Crosstrek (XV)', 'Forester', 'Outback', 'Evoltis (Ascent)', 'BRZ'],
    Suzuki: ['Alto', 'Celerio', 'S-Presso', 'Ignis', 'Swift', 'Baleno', 'Dzire', 'Ciaz', 'Fronx', 'Vitara', 'Grand Vitara', 'S-Cross', 'Jimny', 'Ertiga', 'XL7'],
    Tesla: ['Model 3', 'Model Y', 'Model S', 'Model X'],
    Toyota: ['Corolla', 'Corolla Cross', 'Yaris', 'Camry', 'Prius', 'RAV4', 'C-HR', '4Runner', 'Land Cruiser', 'Fortuner (SW4)', 'Raize', 'Urban Cruiser', 'GR86', 'GR Supra', 'GR Yaris'],
    Volkswagen: ['Golf', 'Polo', 'Virtus', 'Jetta (Vento)', 'Passat', 'Arteon', 'T-Cross', 'Nivus', 'Taos', 'Tiguan', 'Teramont (Atlas)', 'Touareg', 'ID.4'],
  },

  auto_bomberos: {
    Chevrolet: ['Tahoe', 'Suburban', 'Cruze'],
    'Citroën': ['Berlingo'],
    Dodge: ['Durango'],
    Ford: ['Explorer', 'Expedition', 'Fusion', 'Transit'],
    Hyundai: ['Santa Fe', 'Elantra', 'Tucson', 'H-1 / Staria'],
    Kia: ['Sorento', 'Sportage'],
    'Mercedes-Benz': ['Vito', 'Sprinter'],
    Mitsubishi: ['Montero Sport'],
    Nissan: ['Pathfinder'],
    Peugeot: ['Partner'],
    Renault: ['Kangoo'],
    Subaru: ['Forester', 'Outback'],
    Toyota: ['4Runner', 'Land Cruiser Prado', 'Fortuner', 'Corolla'],
    Volkswagen: ['Passat', 'Tiguan'],
  },

  camion: {
    DAF: ['LF', 'CF', 'XF', 'XG', 'XG+'],
    Dongfeng: ['Captain', 'KX'],
    Foton: ['Aumark', 'Auman'],
    Freightliner: ['M2 106', '114SD', 'Cascadia', 'Coronado', 'New Cascadia', 'FLD'],
    Fuso: ['Canter', 'Fighter', 'Super Great'],
    Hino: ['Serie 300 (Dutro)', 'Serie 500', 'Serie 700'],
    International: ['LT', 'RH', 'HX', 'MV', 'LoneStar'],
    Isuzu: ['Serie N (NPR, NQR, NHR)', 'Serie F (FRR, FVR)', 'Serie G'],
    Iveco: ['Daily (chasis cabina)', 'Eurocargo', 'S-Way', 'T-Way', 'Stralis', 'Trakker'],
    JAC: ['Serie N', 'Gallop'],
    Kenworth: ['T280', 'T380', 'T680', 'T800', 'T880', 'W900', 'W990'],
    Mack: ['Granite', 'Anthem', 'Pinnacle', 'LR'],
    MAN: ['TGL', 'TGM', 'TGS', 'TGX'],
    'Mercedes-Benz': ['Accelo', 'Atego', 'Axor', 'Actros', 'Arocs', 'Unimog', 'Zetros', 'eActros'],
    Peterbilt: ['337', '367', '389', '567', '579', '589'],
    'Renault Trucks': ['Serie D', 'Serie C', 'Serie K', 'Serie T'],
    Scania: ['Serie L', 'Serie P', 'Serie G', 'Serie R', 'Serie S', 'XT (construcción)'],
    Shacman: ['X3000', 'F3000'],
    'Sinotruk (HOWO)': ['HOWO T7H', 'A7'],
    'UD Trucks': ['Croner', 'Quester'],
    'Volvo Trucks': ['FL', 'FE', 'FM', 'FMX', 'FH', 'FH16', 'VNR', 'VNL', 'VNX'],
    'Western Star': ['47X', '49X', '57X'],
  },

  camioneta: {
    BYD: ['Shark'],
    Changan: ['Hunter'],
    Chevrolet: ['Montana', 'S10', 'Colorado', 'Silverado 1500', 'Silverado 2500/3500 HD', 'D-Max'],
    Fiat: ['Strada', 'Toro', 'Titano'],
    Ford: ['Maverick', 'Ranger', 'Ranger Raptor', 'F-150', 'F-150 Raptor', 'F-150 Lightning', 'F-250', 'F-350', 'F-450 Super Duty'],
    Foton: ['Tunland G7'],
    GMC: ['Canyon', 'Sierra 1500', 'Sierra HD', 'Hummer EV Pickup'],
    'Great Wall': ['Poer', 'Wingle 7'],
    Honda: ['Ridgeline'],
    Hyundai: ['Santa Cruz'],
    Isuzu: ['D-Max'],
    JAC: ['T6', 'T8', 'T9'],
    Jeep: ['Gladiator'],
    JMC: ['Vigus'],
    Maxus: ['T60', 'T90'],
    Mazda: ['BT-50'],
    Mitsubishi: ['L200 (Triton)'],
    Nissan: ['NP300 (Navara / Frontier)', 'Frontier (versión norteamericana)', 'Titan'],
    RAM: ['700', '1000', 'Rampage', '1500', '1500 TRX', '2500', '3500 Heavy Duty'],
    Renault: ['Oroch', 'Alaskan'],
    Rivian: ['R1T'],
    Tesla: ['Cybertruck'],
    Toyota: ['Hilux', 'Tacoma', 'Tundra', 'Land Cruiser Serie 70 Pickup'],
    Volkswagen: ['Saveiro', 'Amarok'],
  },

  camioneta_bomberos: {
    Chevrolet: ['Silverado 1500', 'Silverado 2500 HD', 'Silverado 3500 HD'],
    Ford: ['F-150', 'F-250', 'F-350', 'F-450', 'F-550 Super Duty', 'Ranger'],
    GMC: ['Sierra HD'],
    Isuzu: ['D-Max'],
    'Mercedes-Benz': ['Unimog', 'Clase G (adaptada)'],
    Mitsubishi: ['L200'],
    Nissan: ['Navara (NP300)', 'Patrol'],
    RAM: ['1500', '2500', '3500', '4500', '5500 Heavy Duty'],
    Toyota: ['Hilux', 'Land Cruiser Serie 70', 'Tundra'],
    Volkswagen: ['Amarok'],
  },

  carro_bomberos: {
    Camiva: ['Bomba urbana (Renault Midlum / Serie D)', 'Bomba forestal (Renault Serie K)', 'Carrozado Mercedes-Benz', 'Carrozado Scania'],
    Desautel: ['Bomba urbana (Renault Midlum / Serie D)', 'Bomba forestal (Renault Serie K)', 'Carrozado Mercedes-Benz', 'Carrozado Scania'],
    'E-ONE': ['Typhoon', 'Cyclone', 'Quest'],
    Ferrara: ['Inferno', 'Igniter'],
    Freightliner: ['M2 106'],
    International: ['MV', 'HV'],
    Iturri: ['Bomba urbana (Renault Midlum / Serie D)', 'Bomba forestal (Renault Serie K)', 'Carrozado Mercedes-Benz', 'Carrozado Scania'],
    Iveco: ['Eurocargo', 'Trakker', 'S-Way'],
    Lentner: ['Carrozado Mercedes-Benz Atego', 'Carrozado Mercedes-Benz Arocs', 'Carrozado Mercedes-Benz Actros', 'Carrozado MAN TGM/TGS'],
    Magirus: ['Bomba urbana (Iveco Eurocargo)', 'Bomba forestal (Iveco Trakker)', 'Escala telescópica M32L', 'Escala telescópica M42L'],
    MAN: ['TGM', 'TGS'],
    'Mercedes-Benz': ['Atego', 'Arocs', 'Actros', 'Zetros'],
    Metz: ['Carrozado Mercedes-Benz Atego', 'Carrozado Mercedes-Benz Arocs', 'Carrozado Mercedes-Benz Actros', 'Carrozado MAN TGM/TGS'],
    Oshkosh: ['Striker 4x4 (aeroportuario)', 'Striker 6x6 (aeroportuario)', 'Striker 8x8 (aeroportuario)'],
    'Pierce Manufacturing': ['Enforcer', 'Velocity', 'Arrow XT', 'Saber', 'Impel', 'Ascendant (escalas)'],
    'Renault Trucks': ['Midlum', 'Serie D', 'Serie K'],
    Rosenbauer: ['Panther (aeroportuario)', 'Commander', 'Avenger', 'AT', 'RT (eléctrico)', 'L32A-XS (escalas)'],
    Scania: ['Serie P', 'Serie G'],
    Schlingmann: ['Carrozado Mercedes-Benz Atego', 'Carrozado Mercedes-Benz Arocs', 'Carrozado Mercedes-Benz Actros', 'Carrozado MAN TGM/TGS'],
    Seagrave: ['Marauder'],
    Sides: ['Bomba urbana (Renault Midlum / Serie D)', 'Bomba forestal (Renault Serie K)', 'Carrozado Mercedes-Benz', 'Carrozado Scania'],
    'Spartan Emergency Response': ['Metro Star', 'Gladiator'],
    Sutphen: ['Monarch'],
    Volvo: ['FL', 'FE', 'FM', 'FMX'],
    Ziegler: ['Carrozado Mercedes-Benz Atego', 'Carrozado Mercedes-Benz Arocs', 'Carrozado Mercedes-Benz Actros', 'Carrozado MAN TGM/TGS'],
  },

  moto: {
    Aprilia: ['RSV4', 'RS 660', 'Tuono V4', 'Tuono 660', 'Tuareg 660', 'SR GT 200'],
    Bajaj: ['Dominar 400', 'Dominar 250', 'Pulsar NS200', 'Pulsar N250', 'Pulsar RS200', 'Pulsar 160', 'Boxer 150'],
    Benelli: ['TRK 502', 'TRK 702', 'Leoncino 500', 'TNT 150'],
    'BMW Motorrad': ['R 1300 GS', 'R 1250 GS', 'F 900 GS', 'F 850 GS', 'F 750 GS', 'G 310 GS', 'G 310 R', 'S 1000 RR', 'M 1000 RR', 'S 1000 XR', 'R nineT', 'R 18', 'K 1600 GTL', 'C 400 X'],
    CFMoto: ['800MT', '450MT', '450SR', '300NK'],
    Ducati: ['Panigale V4', 'Panigale V2', 'Streetfighter V4', 'Monster', 'Multistrada V4', 'DesertX', 'Diavel V4', 'Hypermotard 950', 'Supersport 950', 'Scrambler Icon'],
    'Harley-Davidson': ['Sportster S', 'Nightster', 'Fat Boy', 'Breakout', 'Heritage Classic', 'Street Glide', 'Road Glide', 'Road King', 'Ultra Limited', 'Pan America 1250', 'LiveWire'],
    Honda: ['CBR1000RR-R Fireblade', 'CBR600RR', 'CBR500R', 'CB1000R', 'CB650R', 'CB500X', 'NC750X', 'Africa Twin (CRF1100L)', 'Transalp 750', 'Rebel 500', 'Rebel 1100', 'Gold Wing', 'XR150L', 'XR190L', 'CRF250F', 'CRF450R', 'PCX 160', 'ADV 160', 'Navi', 'Wave 110'],
    Husqvarna: ['Norden 901', 'Svartpilen 401', 'Vitpilen 401', '701 Enduro', 'FE 350', 'TE 300'],
    Kawasaki: ['Ninja H2', 'Ninja ZX-10R', 'Ninja ZX-6R', 'Ninja 650', 'Ninja 400', 'Z H2', 'Z900', 'Z650', 'Z400', 'Versys 1000', 'Versys 650', 'Versys-X 300', 'KLR650', 'KLX 230', 'KX450', 'Vulcan S'],
    KTM: ['1290 Super Duke R', '890 Duke R', '390 Duke', '250 Duke', '200 Duke', '1290 Super Adventure', '890 Adventure', '390 Adventure', '690 Enduro R', '450 EXC-F', '300 EXC', 'RC 390'],
    Piaggio: ['MP3 300', 'Medley 150'],
    'Royal Enfield': ['Himalayan 450', 'Himalayan 411', 'Interceptor 650', 'Continental GT 650', 'Super Meteor 650', 'Meteor 350', 'Classic 350', 'Hunter 350'],
    Suzuki: ['Hayabusa', 'GSX-R1000', 'GSX-R750', 'GSX-S1000', 'GSX-8S', 'V-Strom 1050', 'V-Strom 800DE', 'V-Strom 650', 'V-Strom 250', 'DR650', 'DR-Z400', 'RM-Z450', 'Gixxer 250', 'Gixxer 150', 'Burgman 400', 'GN125'],
    Triumph: ['Bonneville T120', 'Street Twin', 'Trident 660', 'Street Triple 765', 'Speed Triple 1200', 'Tiger 1200', 'Tiger 900', 'Tiger Sport 660', 'Rocket 3', 'Scrambler 1200'],
    Vespa: ['Primavera 150', 'Sprint 150', 'GTS 300', 'Elettrica'],
    Voge: ['525DSX', '300 Rally'],
    Yamaha: ['YZF-R1', 'YZF-R7', 'YZF-R3', 'MT-10', 'MT-09', 'MT-07', 'MT-03', 'Tracer 9 GT', 'Ténéré 700', 'Super Ténéré 1200', 'XTZ 125', 'XTZ 250', 'WR250F', 'YZ450F', 'FZ25', 'NMAX 155', 'XMAX 300', 'TMAX 560', 'Crypton'],
  },
};

/**
 * Conecta exactamente cada tipo de tu base de datos Django
 * con su categoría del catálogo.
 */
export function resolverClaveTipoVehiculo(nombreTipo: string): string | null {
  const normalizado = nombreTipo
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  if (normalizado.includes('ambulancia')) {
    return 'ambulancia';
  }
  if (normalizado.includes('auto') && normalizado.includes('bombero')) {
    return 'auto_bomberos';
  }
  if (normalizado.includes('camioneta') && normalizado.includes('bombero')) {
    return 'camioneta_bomberos';
  }
  if (normalizado.includes('carro') || normalizado.includes('bombero')) {
    return 'carro_bomberos';
  }
  if (normalizado.includes('camioneta')) {
    return 'camioneta';
  }
  if (normalizado.includes('camion')) {
    return 'camion';
  }
  if (normalizado.includes('moto')) {
    return 'moto';
  }
  if (normalizado.includes('auto')) {
    return 'auto';
  }

  return null;
}