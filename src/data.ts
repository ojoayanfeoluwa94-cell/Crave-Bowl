export interface FoodItem {
  id: string;
  name: string;
  vendor: string;
  vendorSlug: string;
  price: string;
  priceNum: number;
  emoji: string;
  image: string;
  alt: string;
  rating: string;
  cat: 'combo' | 'rice' | 'soup' | 'grill' | 'snacks';
  description: string;
}

export interface RestaurantMenuItem {
  id: string;
  name: string;
  priceNum: number;
  emoji: string;
  image?: string;
  alt?: string;
  cat: FoodItem['cat'];
  description: string;
}

export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  initials: string;
  emoji: string;
  cover: string;
  coverImage: string;
  logo: string;
  alt: string;
  tags: string[];
  rating: string;
  reviews: number;
  express: boolean;
  deliveryTime: string;
  location: string;
  description: string;
  menu: RestaurantMenuItem[];
}

export interface GroceryItem {
  id: string;
  name: string;
  vendor: string;
  vendorSlug: string;
  vendorLogo: string;
  price: string;
  priceNum: number;
  emoji: string;
  image?: string;
  alt?: string;
  rating: string;
  cat: 'produce' | 'grains' | 'protein' | 'pantry';
}

export interface Supermarket {
  id: string;
  slug: string;
  name: string;
  emoji: string;
  logo: string;
  tagline: string;
  deliveryTime: string;
  rating: string;
  items: GroceryItem[];
}

export interface RecipeIngredient {
  id: string;
  name: string;
  emoji: string;
  unit: string;
  priceNum: number;
}

export interface Recipe {
  id: string;
  slug: string;
  name: string;
  emoji: string;
  image: string;
  alt: string;
  time: string;
  servings: number;
  price: string;
  priceNum: number;
  tag: string;
  description: string;
  ingredients: RecipeIngredient[];
  steps: string[];
}

export interface Chef {
  id: string;
  slug: string;
  name: string;
  emoji: string;
  image: string;
  alt: string;
  spec: string;
  rate: string;
  rateNum: number;
  rating: string;
  badge: string;
  experience: string;
  location: string;
  bio: string;
  signatureDishes: string[];
}

export interface Testimonial {
  text: string;
  name: string;
  loc: string;
  emoji: string;
  stars: number;
}

export interface FaqItem {
  id: string;
  q: string;
  a: string;
}

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export const foods: FoodItem[] = [
  {
    id: 'food-party-jollof',
    name: 'Party Jollof Rice',
    vendor: "Mama T's Kitchen",
    vendorSlug: 'mama-titi-kitchen',
    price: '₦2,500',
    priceNum: 2500,
    emoji: '🍛',
    image: '/assets/food/party-jollof.jpg',
    alt: 'Party jollof rice with fried plantain and spiced chicken',
    rating: '4.9',
    cat: 'rice',
    description: 'Smoky firewood-style Nigerian jollof served with fried plantain and spiced chicken.',
  },
  {
    id: 'food-pepper-soup',
    name: 'Pepper Soup',
    vendor: 'Naija Buka',
    vendorSlug: 'naija-buka',
    price: '₦1,800',
    priceNum: 1800,
    emoji: '🍲',
    image: '/assets/food/pepper-soup.jpg',
    alt: 'Aromatic Nigerian goat meat pepper soup with scent leaf',
    rating: '4.7',
    cat: 'soup',
    description: 'Aromatic goat meat pepper soup simmered with uda, uziza, and fresh scent leaf.',
  },
  {
    id: 'food-suya-yam',
    name: 'Suya & Yam combo',
    vendor: 'Suya Sultan',
    vendorSlug: 'suya-sultan',
    price: '₦3,200',
    priceNum: 3200,
    emoji: '🔥',
    image: '/assets/food/suya-yam.jpg',
    alt: 'Char-grilled beef suya dusted with yaji spice and fried yam chips',
    rating: '4.8',
    cat: 'grill',
    description: 'Char-grilled beef suya dusted with yaji spice alongside crispy fried yam chips.',
  },
  {
    id: 'food-fried-rice-chicken',
    name: 'Fried Rice & Chicken',
    vendor: 'Chops N Joy',
    vendorSlug: 'chops-n-joy',
    price: '₦2,800',
    priceNum: 2800,
    emoji: '🍗',
    image: '/assets/food/fried-rice-chicken.jpg',
    alt: 'Stir-fried Nigerian rice with sweet corn and crispy grilled chicken',
    rating: '4.6',
    cat: 'combo',
    description: 'Colourful stir-fried basmati rice with sweet corn, liver, and crispy grilled chicken.',
  },
  {
    id: 'food-egusi-swallow',
    name: 'Egusi Soup + Swallow',
    vendor: "Mama T's Kitchen",
    vendorSlug: 'mama-titi-kitchen',
    price: '₦2,200',
    priceNum: 2200,
    emoji: '🫕',
    image: '/assets/food/egusi-swallow.jpg',
    alt: 'Rich egusi melon seed soup served with swallow and assorted beef',
    rating: '4.8',
    cat: 'soup',
    description: 'Rich melon seed soup cooked with stockfish, assorted beef, and choice of pounded yam or eba.',
  },
  {
    id: 'food-ofada-rice',
    name: 'Ofada Rice & Sauce',
    vendor: 'Ofada House',
    vendorSlug: 'ofada-house',
    price: '₦2,000',
    priceNum: 2000,
    emoji: '🍚',
    image: '/assets/food/ofada-rice.jpg',
    alt: 'Local Ofada rice paired with smoky ayamase green pepper sauce',
    rating: '4.5',
    cat: 'rice',
    description: 'Local unpolished Ofada rice paired with smoky ayamase green pepper sauce and boiled egg.',
  },
  {
    id: 'food-chin-chin',
    name: 'Chin Chin Snack Pack',
    vendor: 'Sweet Bakes NG',
    vendorSlug: 'sweet-bakes-ng',
    price: '₦800',
    priceNum: 800,
    emoji: '🍘',
    image: '/assets/food/chin-chin.jpg',
    alt: 'Crunchy golden butter-milk chin chin snack bites',
    rating: '4.4',
    cat: 'snacks',
    description: 'Crunchy golden butter-milk chin chin bites packed fresh every morning.',
  },
  {
    id: 'food-grilled-catfish',
    name: 'Grilled Catfish',
    vendor: 'Riverside Grill',
    vendorSlug: 'riverside-grill',
    price: '₦4,500',
    priceNum: 4500,
    emoji: '🐟',
    image: '/assets/food/grilled-catfish.jpg',
    alt: 'Whole charcoal-grilled catfish served with pepper sauce',
    rating: '4.9',
    cat: 'grill',
    description: 'Whole marinated point-and-kill catfish char-grilled with pepper sauce and roasted bole.',
  },
  {
    id: 'food-cheese-burger',
    name: 'Cheese Burger',
    vendor: 'Chops N Joy',
    vendorSlug: 'chops-n-joy',
    price: '₦3,500',
    priceNum: 3500,
    emoji: '🍔',
    image: '/assets/food/burger.jpg',
    alt: 'Flame-grilled beef cheese burger with cheddar, lettuce, tomato, and red onion',
    rating: '4.7',
    cat: 'combo',
    description: 'Juicy flame-grilled beef patty stacked with melted cheddar, fresh lettuce, ripe tomato, and house sauce.',
  },
  {
    id: 'food-pepperoni-pizza',
    name: 'Pepperoni Pizza',
    vendor: 'Riverside Grill',
    vendorSlug: 'riverside-grill',
    price: '₦5,500',
    priceNum: 5500,
    emoji: '🍕',
    image: '/assets/food/pizza.jpg',
    alt: 'Stone-baked pizza topped with melted cheese, tomatoes, and fresh basil',
    rating: '4.8',
    cat: 'combo',
    description: 'Crisp hand-stretched crust baked with rich tomato sauce, stretchy mozzarella, and savoury toppings.',
  },
  {
    id: 'food-chicken-shawarma',
    name: 'Chicken Shawarma',
    vendor: 'Suya Sultan',
    vendorSlug: 'suya-sultan',
    price: '₦2,800',
    priceNum: 2800,
    emoji: '🌯',
    image: '/assets/food/shawarma.jpg',
    alt: 'Grilled chicken shawarma wrap sliced with spiced chicken and garlic cream sauce',
    rating: '4.8',
    cat: 'grill',
    description: 'Spiced roasted chicken wrapped in toasted flatbread with crunchy cabbage slaw and creamy garlic sauce.',
  },
];

export const restaurants: Restaurant[] = [
  {
    id: 'rest-mama-titi',
    slug: 'mama-titi-kitchen',
    name: "Mama T's Kitchen",
    initials: 'MT',
    emoji: '🍛',
    cover: '#F26B38',
    coverImage: '/assets/food/party-jollof.jpg',
    logo: '/assets/vendors/mama-titi-kitchen-logo.jpg',
    alt: "Party jollof rice from Mama T's Kitchen",
    tags: ['Nigerian', 'Open now', '25–35 min'],
    rating: '4.9',
    reviews: 234,
    express: true,
    deliveryTime: '25–35 min',
    location: 'Bodija, Ibadan',
    description: 'Beloved home-style Nigerian classics prepared fresh in small batches all day.',
    menu: [
      {
        id: 'food-party-jollof',
        name: 'Party Jollof Rice',
        priceNum: 2500,
        emoji: '🍛',
        image: '/assets/food/party-jollof.jpg',
        alt: 'Party jollof rice with fried plantain and spiced chicken',
        cat: 'rice',
        description: 'Smoky party jollof with dodo and chicken.',
      },
      {
        id: 'food-egusi-swallow',
        name: 'Egusi Soup + Swallow',
        priceNum: 2200,
        emoji: '🫕',
        image: '/assets/food/egusi-swallow.jpg',
        alt: 'Rich egusi melon seed soup served with swallow and assorted beef',
        cat: 'soup',
        description: 'Melon seed soup with pounded yam or semo.',
      },
      { id: 'mt-amala-ewedu', name: 'Amala, Ewedu & Gbegiri', priceNum: 2400, emoji: '🍲', cat: 'soup', description: 'Silky amala served with abula and assorted meat.' },
      { id: 'mt-moimoi', name: 'Leaf-Wrapped Moi Moi', priceNum: 900, emoji: '🫔', cat: 'snacks', description: 'Steamed bean pudding with boiled egg and corned beef.' },
    ],
  },
  {
    id: 'rest-naija-buka',
    slug: 'naija-buka',
    name: 'Naija Buka',
    initials: 'NB',
    emoji: '🫕',
    cover: '#254D32',
    coverImage: '/assets/restaurants/naija-buka-cover.jpg',
    logo: '',
    alt: 'Naija Buka kitchen food truck serving authentic Nigerian dishes',
    tags: ['Local', 'Soups', '20–30 min'],
    rating: '4.7',
    reviews: 187,
    express: true,
    deliveryTime: '20–30 min',
    location: 'Ring Road, Ibadan',
    description: 'Authentic pepper soups, traditional swallows, and hearty slow-simmered stews.',
    menu: [
      {
        id: 'food-pepper-soup',
        name: 'Pepper Soup',
        priceNum: 1800,
        emoji: '🍲',
        image: '/assets/food/pepper-soup.jpg',
        alt: 'Aromatic Nigerian goat meat pepper soup with scent leaf',
        cat: 'soup',
        description: 'Spicy goat meat pepper soup with yam cubes.',
      },
      { id: 'nb-afang', name: 'Afang Soup + Fufu', priceNum: 2700, emoji: '🥬', cat: 'soup', description: 'Calabar-style okazi and waterleaf soup.' },
      { id: 'nb-isiewu', name: 'Isi Ewu Special', priceNum: 3900, emoji: '🍖', cat: 'grill', description: 'Traditional spiced goat head delicacy with utazi.' },
    ],
  },
  {
    id: 'rest-suya-sultan',
    slug: 'suya-sultan',
    name: 'Suya Sultan',
    initials: 'SS',
    emoji: '🔥',
    cover: '#F8B84E',
    coverImage: '/assets/restaurants/suya-sultan-cover.jpg',
    logo: '',
    alt: 'Suya Sultan smoky peppered grilled meat platter',
    tags: ['Grill', 'Suya', '15–25 min'],
    rating: '4.8',
    reviews: 312,
    express: true,
    deliveryTime: '15–25 min',
    location: 'Akobo, Ibadan',
    description: 'Master mai-suya grillers firing tender beef skewers, ram suya, shawarma wraps, and smoky yam.',
    menu: [
      {
        id: 'food-suya-yam',
        name: 'Suya & Yam combo',
        priceNum: 3200,
        emoji: '🔥',
        image: '/assets/food/suya-yam.jpg',
        alt: 'Char-grilled beef suya dusted with yaji spice and fried yam chips',
        cat: 'grill',
        description: 'Beef suya, fried yam, fresh onions, and yaji.',
      },
      {
        id: 'food-chicken-shawarma',
        name: 'Chicken Shawarma',
        priceNum: 2800,
        emoji: '🌯',
        image: '/assets/food/shawarma.jpg',
        alt: 'Grilled chicken shawarma wrap sliced with spiced chicken and garlic cream sauce',
        cat: 'grill',
        description: 'Spiced roasted chicken wrapped in toasted flatbread with garlic cream.',
      },
      { id: 'ss-ram-suya', name: 'Spiced Ram Suya Platter', priceNum: 4200, emoji: '🥩', cat: 'grill', description: 'Double portion of tender ram suya with cabbage slaw.' },
      { id: 'ss-chicken-suya', name: 'Chicken Suya Skewers', priceNum: 2900, emoji: '🍗', cat: 'grill', description: 'Charred boneless chicken thighs coated in peanut spice.' },
    ],
  },
  {
    id: 'rest-chops-n-joy',
    slug: 'chops-n-joy',
    name: 'Chops N Joy',
    initials: 'CJ',
    emoji: '🍗',
    cover: '#F26B38',
    coverImage: '/assets/restaurants/chops-n-joy-cover.jpg',
    logo: '',
    alt: 'Chops N Joy small chops boxes and drinks spread',
    tags: ['Combo', 'Rice', '30–45 min'],
    rating: '4.6',
    reviews: 143,
    express: false,
    deliveryTime: '30–45 min',
    location: 'Lekki Phase 1, Lagos',
    description: 'Generous rice combos, juicy burgers, crispy chicken boxes, and party small chops.',
    menu: [
      {
        id: 'food-fried-rice-chicken',
        name: 'Fried Rice & Chicken',
        priceNum: 2800,
        emoji: '🍗',
        image: '/assets/food/fried-rice-chicken.jpg',
        alt: 'Stir-fried Nigerian rice with sweet corn and crispy grilled chicken',
        cat: 'combo',
        description: 'Nigerian fried rice with crispy peppered chicken.',
      },
      {
        id: 'food-cheese-burger',
        name: 'Cheese Burger',
        priceNum: 3500,
        emoji: '🍔',
        image: '/assets/food/burger.jpg',
        alt: 'Flame-grilled beef cheese burger with cheddar, lettuce, tomato, and red onion',
        cat: 'combo',
        description: 'Grilled beef patty with cheddar, lettuce, tomato, and house sauce.',
      },
      { id: 'cj-small-chops', name: 'Executive Small Chops Box', priceNum: 3000, emoji: '🥟', cat: 'snacks', description: 'Puff puff, samosa, spring rolls, and spicy gizzard.' },
      { id: 'cj-jollof-combo', name: 'Jollof + Coleslaw + Turkey', priceNum: 3800, emoji: '🍛', cat: 'combo', description: 'Smoky jollof paired with honey-glazed turkey.' },
    ],
  },
  {
    id: 'rest-ofada-house',
    slug: 'ofada-house',
    name: 'Ofada House',
    initials: 'OH',
    emoji: '🍚',
    cover: '#254D32',
    coverImage: '/assets/restaurants/ofada-house-cover.jpg',
    logo: '',
    alt: 'Ofada House peppered meat and leaf-wrapped specialty dish',
    tags: ['Ofada', 'Nigerian', '25–35 min'],
    rating: '4.5',
    reviews: 98,
    express: true,
    deliveryTime: '25–35 min',
    location: 'Jericho, Ibadan',
    description: 'Dedicated to heirloom Ofada rice, rich ayamase sauce, and dodo.',
    menu: [
      {
        id: 'food-ofada-rice',
        name: 'Ofada Rice & Sauce',
        priceNum: 2000,
        emoji: '🍚',
        image: '/assets/food/ofada-rice.jpg',
        alt: 'Local Ofada rice paired with smoky ayamase green pepper sauce',
        cat: 'rice',
        description: 'Steamed Ofada rice with spicy assorted meat ayamase.',
      },
      { id: 'oh-coconut-rice', name: 'Coconut Rice & Prawns', priceNum: 3500, emoji: '🥥', cat: 'rice', description: 'Fragrant coconut milk rice topped with grilled prawns.' },
    ],
  },
  {
    id: 'rest-riverside-grill',
    slug: 'riverside-grill',
    name: 'Riverside Grill',
    initials: 'RG',
    emoji: '🐟',
    cover: '#F8B84E',
    coverImage: '/assets/restaurants/riverside-grill-cover.jpg',
    logo: '',
    alt: 'Riverside Grill dining storefront',
    tags: ['Seafood', 'Grill', '35–50 min'],
    rating: '4.9',
    reviews: 267,
    express: false,
    deliveryTime: '35–50 min',
    location: 'Wuse II, Abuja',
    description: 'Freshly caught grilled catfish, croaker, stone-baked pizzas, and smoky plantain platters.',
    menu: [
      {
        id: 'food-grilled-catfish',
        name: 'Grilled Catfish',
        priceNum: 4500,
        emoji: '🐟',
        image: '/assets/food/grilled-catfish.jpg',
        alt: 'Whole charcoal-grilled catfish served with pepper sauce',
        cat: 'grill',
        description: 'Whole charcoal-grilled catfish with yam chips or bole.',
      },
      {
        id: 'food-pepperoni-pizza',
        name: 'Pepperoni Pizza',
        priceNum: 5500,
        emoji: '🍕',
        image: '/assets/food/pizza.jpg',
        alt: 'Stone-baked pizza topped with melted cheese, tomatoes, and fresh basil',
        cat: 'combo',
        description: 'Stone-baked crust with rich tomato sauce and melted mozzarella.',
      },
      { id: 'rg-croaker', name: 'Charred Croaker & Bole', priceNum: 5200, emoji: '🐠', cat: 'grill', description: 'Spicy foil-grilled croaker with roasted ripe plantain.' },
    ],
  },
  {
    id: 'rest-sweet-bakes',
    slug: 'sweet-bakes-ng',
    name: 'Sweet Bakes NG',
    initials: 'SB',
    emoji: '🧁',
    cover: '#F26B38',
    coverImage: '/assets/restaurants/sweet-bakes-ng-cover.jpg',
    logo: '',
    alt: 'Sweet Bakes NG display of cakes, cookies, and fresh pastries',
    tags: ['Bakery', 'Snacks', '25–40 min'],
    rating: '4.7',
    reviews: 129,
    express: false,
    deliveryTime: '25–40 min',
    location: 'Yaba, Lagos',
    description: 'Fresh morning bakes, crunchy chin chin packs, meat pies, and celebration cakes.',
    menu: [
      {
        id: 'food-chin-chin',
        name: 'Chin Chin Snack Pack',
        priceNum: 800,
        emoji: '🍘',
        image: '/assets/food/chin-chin.jpg',
        alt: 'Crunchy golden butter-milk chin chin snack bites',
        cat: 'snacks',
        description: 'Crunchy golden butter-milk chin chin bites packed fresh daily.',
      },
      { id: 'sb-meat-pie', name: 'Flaky Beef Meat Pie (Box of 2)', priceNum: 1600, emoji: '🥐', cat: 'snacks', description: 'Warm shortcrust pastry stuffed with spiced minced beef and potato.' },
    ],
  },
];

export const supermarkets: Supermarket[] = [
  {
    id: 'mkt-topmart',
    slug: 'topmart',
    name: 'TopMart',
    emoji: '🏪',
    logo: '/assets/vendors/topmart-logo.png',
    tagline: 'Fresh farm produce & everyday pantry staples',
    deliveryTime: 'Same day · 45 min',
    rating: '4.7',
    items: [
      {
        id: 'groc-tomatoes',
        name: 'Fresh Tomatoes (1kg)',
        vendor: 'TopMart',
        vendorSlug: 'topmart',
        vendorLogo: '/assets/vendors/topmart-logo.png',
        price: '₦450',
        priceNum: 450,
        emoji: '🍅',
        image: '/assets/groceries/tomatoes-1kg.jpg',
        alt: 'Fresh red ripe plum tomatoes (1kg)',
        rating: '4.6',
        cat: 'produce',
      },
      {
        id: 'groc-palm-oil',
        name: 'Palm Oil (1L)',
        vendor: 'TopMart',
        vendorSlug: 'topmart',
        vendorLogo: '/assets/vendors/topmart-logo.png',
        price: '₦1,200',
        priceNum: 1200,
        emoji: '🫙',
        image: '/assets/groceries/palm-oil-1l.jpg',
        alt: '1 litre bottle of pure unrefined red palm oil',
        rating: '4.5',
        cat: 'pantry',
      },
      {
        id: 'groc-onions',
        name: 'Red Onions Basket (1kg)',
        vendor: 'TopMart',
        vendorSlug: 'topmart',
        vendorLogo: '/assets/vendors/topmart-logo.png',
        price: '₦600',
        priceNum: 600,
        emoji: '🧅',
        rating: '4.7',
        cat: 'produce',
      },
    ],
  },
  {
    id: 'mkt-foodhub',
    slug: 'foodhub',
    name: 'FoodHub',
    emoji: '🛒',
    logo: '/assets/vendors/foodhub-logo.png',
    tagline: 'Bulk grains, flours & cooking essentials',
    deliveryTime: 'Same day · 60 min',
    rating: '4.7',
    items: [
      {
        id: 'groc-basmati',
        name: 'Basmati Rice (5kg)',
        vendor: 'FoodHub',
        vendorSlug: 'foodhub',
        vendorLogo: '/assets/vendors/foodhub-logo.png',
        price: '₦6,500',
        priceNum: 6500,
        emoji: '🌾',
        image: '/assets/groceries/basmati-rice-5kg.jpg',
        alt: '5kg bag of golden long-grain basmati rice',
        rating: '4.7',
        cat: 'grains',
      },
      {
        id: 'groc-garri',
        name: 'Ijebu Garri (2kg)',
        vendor: 'FoodHub',
        vendorSlug: 'foodhub',
        vendorLogo: '/assets/vendors/foodhub-logo.png',
        price: '₦1,800',
        priceNum: 1800,
        emoji: '🥣',
        rating: '4.8',
        cat: 'grains',
      },
    ],
  },
  {
    id: 'mkt-freshchoice',
    slug: 'freshchoice',
    name: 'FreshChoice',
    emoji: '🥦',
    logo: '/assets/vendors/freshchoice-logo.jpg',
    tagline: 'Chilled meats, poultry & organic greens',
    deliveryTime: 'Same day · 40 min',
    rating: '4.8',
    items: [
      {
        id: 'groc-chicken-breast',
        name: 'Chicken Breast (1kg)',
        vendor: 'FreshChoice',
        vendorSlug: 'freshchoice',
        vendorLogo: '/assets/vendors/freshchoice-logo.jpg',
        price: '₦3,200',
        priceNum: 3200,
        emoji: '🍗',
        image: '/assets/groceries/chicken-breast-1kg.jpg',
        alt: '1kg pack of fresh boneless chicken breast cuts',
        rating: '4.8',
        cat: 'protein',
      },
      {
        id: 'groc-spinach',
        name: 'Fresh Efo Tete Bundle',
        vendor: 'FreshChoice',
        vendorSlug: 'freshchoice',
        vendorLogo: '/assets/vendors/freshchoice-logo.jpg',
        price: '₦500',
        priceNum: 500,
        emoji: '🥬',
        rating: '4.6',
        cat: 'produce',
      },
    ],
  },
  {
    id: 'mkt-market-square',
    slug: 'market-square',
    name: 'Market Square',
    emoji: '🛍️',
    logo: '/assets/vendors/market-square-logo.jpg',
    tagline: 'Fresh market bundles at neighbourhood prices',
    deliveryTime: 'Same day · 45 min',
    rating: '4.7',
    items: [
      {
        id: 'groc-plantain',
        name: 'Ripe Plantains (Bunch)',
        vendor: 'Market Square',
        vendorSlug: 'market-square',
        vendorLogo: '/assets/vendors/market-square-logo.jpg',
        price: '₦1,600',
        priceNum: 1600,
        emoji: '🍌',
        rating: '4.8',
        cat: 'produce',
      },
      {
        id: 'groc-yam',
        name: 'Benue Puna Yam Tuber',
        vendor: 'Market Square',
        vendorSlug: 'market-square',
        vendorLogo: '/assets/vendors/market-square-logo.jpg',
        price: '₦2,400',
        priceNum: 2400,
        emoji: '🥔',
        rating: '4.7',
        cat: 'produce',
      },
    ],
  },
  {
    id: 'mkt-shoprite',
    slug: 'shoprite',
    name: 'Shoprite',
    emoji: '🏬',
    logo: '/assets/vendors/shoprite-logo.jpg',
    tagline: 'Hypermarket favourites delivered to your door',
    deliveryTime: 'Same day · 55 min',
    rating: '4.6',
    items: [
      {
        id: 'groc-groundnut-oil',
        name: 'Pure Vegetable Oil (2L)',
        vendor: 'Shoprite',
        vendorSlug: 'shoprite',
        vendorLogo: '/assets/vendors/shoprite-logo.jpg',
        price: '₦3,400',
        priceNum: 3400,
        emoji: '🫒',
        rating: '4.7',
        cat: 'pantry',
      },
      {
        id: 'groc-eggs',
        name: 'Farm Fresh Eggs (Crate of 30)',
        vendor: 'Shoprite',
        vendorSlug: 'shoprite',
        vendorLogo: '/assets/vendors/shoprite-logo.jpg',
        price: '₦4,500',
        priceNum: 4500,
        emoji: '🥚',
        rating: '4.8',
        cat: 'protein',
      },
    ],
  },
  {
    id: 'mkt-spar-market',
    slug: 'spar-market',
    name: 'Spar Market',
    emoji: '⭐',
    logo: '/assets/vendors/spar-market-logo.png',
    tagline: 'Bakery, dairy & household groceries',
    deliveryTime: 'Same day · 50 min',
    rating: '4.6',
    items: [
      {
        id: 'groc-bread',
        name: 'Artisan Butter Loaf',
        vendor: 'Spar Market',
        vendorSlug: 'spar-market',
        vendorLogo: '/assets/vendors/spar-market-logo.png',
        price: '₦1,350',
        priceNum: 1350,
        emoji: '🍞',
        rating: '4.7',
        cat: 'pantry',
      },
      {
        id: 'groc-butter',
        name: 'Salted Cooking Butter (250g)',
        vendor: 'Spar Market',
        vendorSlug: 'spar-market',
        vendorLogo: '/assets/vendors/spar-market-logo.png',
        price: '₦2,100',
        priceNum: 2100,
        emoji: '🧈',
        rating: '4.5',
        cat: 'pantry',
      },
    ],
  },
];

export const groceries: GroceryItem[] = [
  supermarkets[0].items[0], // Fresh Tomatoes (1kg)
  supermarkets[1].items[0], // Basmati Rice (5kg)
  supermarkets[2].items[0], // Chicken Breast (1kg)
  supermarkets[0].items[1], // Palm Oil (1L)
];

export const recipes: Recipe[] = [
  {
    id: 'rec-party-jollof',
    slug: 'party-jollof-rice',
    name: 'Party Jollof Rice',
    emoji: '🍛',
    image: '/assets/recipes/recipe-party-jollof-wide.jpg',
    alt: 'Smoky Nigerian party jollof rice with fried plantain and chicken',
    time: '45 min',
    servings: 4,
    price: '₦4,800',
    priceNum: 4800,
    tag: '🍚 Nigerian Classic · 45 min · 4 servings',
    description: "Rich, smoky, smoky-pot jollof rice the way it's made at every celebration. We'll source all ingredients from the nearest market.",
    ingredients: [
      { id: 'ing-jollof-tomatoes', name: 'Fresh Plum Tomatoes', emoji: '🍅', unit: '500g', priceNum: 450 },
      { id: 'ing-jollof-peppers', name: 'Tatashe & Scotch Bonnet Peppers', emoji: '🌶️', unit: '300g', priceNum: 400 },
      { id: 'ing-jollof-onions', name: 'Red Onions', emoji: '🧅', unit: '3 bulbs', priceNum: 300 },
      { id: 'ing-jollof-rice', name: 'Long Grain Parboiled Rice', emoji: '🍚', unit: '1kg', priceNum: 1400 },
      { id: 'ing-jollof-garlic', name: 'Garlic & Ginger Pack', emoji: '🧄', unit: '1 pack', priceNum: 250 },
      { id: 'ing-jollof-paste', name: 'Double Concentrate Tomato Paste', emoji: '🫙', unit: '210g', priceNum: 450 },
      { id: 'ing-jollof-oil', name: 'Vegetable Cooking Oil', emoji: '🫒', unit: '250ml', priceNum: 500 },
      { id: 'ing-jollof-butter', name: 'Salted Butter', emoji: '🧈', unit: '50g', priceNum: 350 },
      { id: 'ing-jollof-thyme', name: 'Dried Thyme & Curry Powder', emoji: '🌿', unit: '2 sachets', priceNum: 200 },
      { id: 'ing-jollof-bay', name: 'Bay Leaves', emoji: '🍃', unit: '1 pack', priceNum: 150 },
      { id: 'ing-jollof-seasoning', name: 'Seasoning Cubes', emoji: '🧂', unit: '1 pack', priceNum: 200 },
      { id: 'ing-jollof-stock', name: 'Rich Chicken Stock Base', emoji: '🍲', unit: '250ml', priceNum: 150 },
    ],
    steps: [
      'Blend tomatoes, tatashe, scotch bonnet, half the onions, garlic, and ginger until smooth, then boil down to a thick paste.',
      'Fry sliced onions in hot oil, stir in tomato paste for 4 minutes, then add the reduced pepper mix with thyme, curry, bay leaves, and seasoning.',
      'Stir in washed parboiled rice, pour in hot chicken stock, cover tightly with foil, and steam on low heat for 25 minutes.',
      'Fold in butter and sliced onions for the final 3 minutes to lock in the signature smoky party aroma.',
    ],
  },
  {
    id: 'rec-egusi-soup',
    slug: 'egusi-soup',
    name: 'Egusi Soup',
    emoji: '🫕',
    image: '/assets/recipes/recipe-egusi-soup.jpg',
    alt: 'Rich Nigerian egusi melon seed soup with leafy greens',
    time: '60 min',
    servings: 4,
    price: '₦3,200',
    priceNum: 3200,
    tag: '🫕 Traditional Soup · 60 min · 4 servings',
    description: 'Nutty ground melon seed soup simmered with palm oil, ugu leaves, stockfish, and crayfish.',
    ingredients: [
      { id: 'ing-egusi-melon', name: 'Ground Egusi (Melon Seeds)', emoji: '🌰', unit: '400g', priceNum: 900 },
      { id: 'ing-egusi-palm', name: 'Red Palm Oil', emoji: '🫙', unit: '250ml', priceNum: 450 },
      { id: 'ing-egusi-ugu', name: 'Fresh Ugu (Fluted Pumpkin) Leaves', emoji: '🥬', unit: '1 bunch', priceNum: 500 },
      { id: 'ing-egusi-crayfish', name: 'Ground Crayfish', emoji: '🦐', unit: '100g', priceNum: 650 },
      { id: 'ing-egusi-pepper', name: 'Pepper & Onion Mix', emoji: '🌶️', unit: '250g', priceNum: 350 },
      { id: 'ing-egusi-iru', name: 'Locust Beans (Iru)', emoji: '🫘', unit: '1 wrap', priceNum: 350 },
    ],
    steps: [
      'Mix ground egusi with a little warm water and diced onion to form a thick paste.',
      'Warm palm oil gently, add blended pepper mix and locust beans, then drop spoonfuls of egusi paste to fry gently.',
      'Add meat stock and crayfish, simmer 15 minutes until rich and grainy, then fold in shredded ugu leaves.',
    ],
  },
  {
    id: 'rec-pepper-soup',
    slug: 'pepper-soup',
    name: 'Pepper Soup',
    emoji: '🍲',
    image: '/assets/food/pepper-soup.jpg',
    alt: 'Hot spicy Nigerian goat meat pepper soup with fresh herbs',
    time: '40 min',
    servings: 4,
    price: '₦2,100',
    priceNum: 2100,
    tag: '🍲 Spicy Broth · 40 min · 4 servings',
    description: 'Comforting, fragrant Nigerian pepper soup infused with native spices and fresh scent leaves.',
    ingredients: [
      { id: 'ing-ps-spice', name: 'Authentic Pepper Soup Spice Mix', emoji: '🌶️', unit: '100g', priceNum: 500 },
      { id: 'ing-ps-scent', name: 'Fresh Scent Leaf & Uziza', emoji: '🌿', unit: '1 bunch', priceNum: 350 },
      { id: 'ing-ps-yam', name: 'White Yam Cubes', emoji: '🥔', unit: '500g', priceNum: 800 },
      { id: 'ing-ps-onions', name: 'Onions, Garlic & Ginger', emoji: '🧅', unit: '1 pack', priceNum: 450 },
    ],
    steps: [
      'Season your protein with chopped onions, ginger, garlic, and salt, and simmer until tender.',
      'Stir in pepper soup spice mix and peeled yam cubes; boil 15 minutes until yam softens.',
      'Finish with torn fresh scent leaves and serve steaming hot.',
    ],
  },
  {
    id: 'rec-fried-rice',
    slug: 'fried-rice',
    name: 'Fried Rice',
    emoji: '🍚',
    image: '/assets/recipes/recipe-fried-rice.jpg',
    alt: 'Nigerian fried rice with crisp vegetables and grilled chicken',
    time: '50 min',
    servings: 4,
    price: '₦2,800',
    priceNum: 2800,
    tag: '🍚 Weekend Favourite · 50 min · 4 servings',
    description: 'Crisp mixed vegetables tossed with golden curry-scented rice and spring onions.',
    ingredients: [
      { id: 'ing-fr-rice', name: 'Basmati Rice', emoji: '🍚', unit: '1kg', priceNum: 1400 },
      { id: 'ing-fr-veggies', name: 'Carrots, Sweet Corn & Green Peas', emoji: '🥕', unit: '400g', priceNum: 750 },
      { id: 'ing-fr-spring', name: 'Spring Onions & Bell Peppers', emoji: '🫑', unit: '200g', priceNum: 400 },
      { id: 'ing-fr-spice', name: 'Curry, Thyme & Garlic Butter', emoji: '🧈', unit: '1 pack', priceNum: 250 },
    ],
    steps: [
      'Parboil basmati rice in seasoned chicken stock with curry and thyme until al dente.',
      'Stir-fry diced carrots, sweet corn, peas, bell peppers, and spring onions in garlic butter.',
      'Toss vegetables and rice together on high heat in batches so every grain stays separate.',
    ],
  },
  {
    id: 'rec-ofe-akwu',
    slug: 'pounded-yam-ofe-akwu',
    name: 'Pounded Yam + Ofe Akwu',
    emoji: '🫙',
    image: '/assets/recipes/recipe-pounded-yam-ofe-akwu.jpg',
    alt: 'Smooth pounded yam served alongside rich ofe akwu palm fruit stew',
    time: '90 min',
    servings: 4,
    price: '₦3,600',
    priceNum: 3600,
    tag: '🫙 Eastern Classic · 90 min · 4 servings',
    description: 'Velvety palm fruit stew rich with banga spices, served with smooth yam.',
    ingredients: [
      { id: 'ing-oa-banga', name: 'Fresh Palm Fruit Concentrate', emoji: '🫙', unit: '800g', priceNum: 1200 },
      { id: 'ing-oa-yam', name: 'Puna Yam for Pounding', emoji: '🥔', unit: '1.5kg', priceNum: 1600 },
      { id: 'ing-oa-spice', name: 'Banga Spice & Scent Leaf', emoji: '🌿', unit: '1 pack', priceNum: 450 },
      { id: 'ing-oa-crayfish', name: 'Dry Crayfish & Pepper', emoji: '🦐', unit: '80g', priceNum: 350 },
    ],
    steps: [
      'Boil banga extract until thick and glossy oil rises to the top.',
      'Add banga spice, crayfish, stock, and cooked meat; simmer 20 minutes and finish with scent leaves.',
      'Boil peeled yam until fork-tender and pound or blend until smooth and stretchy.',
    ],
  },
];

export const chefs: Chef[] = [
  {
    id: 'chef-adaeze',
    slug: 'chef-adaeze-okafor',
    name: 'Chef Adaeze Okafor',
    emoji: '👩‍🍳',
    image: '/assets/chefs/chef-adaeze-okafor.jpg',
    alt: 'Chef Adaeze Okafor portrait in kitchen uniform',
    spec: 'Nigerian · Continental',
    rate: 'From ₦25,000/event',
    rateNum: 25000,
    rating: '4.9',
    badge: 'Private Chef',
    experience: '8 years culinary experience',
    location: 'Lagos & Ibadan',
    bio: 'Culinary school graduate specializing in refined Nigerian tasting menus, family celebrations, and intimate dinner parties.',
    signatureDishes: ['Smoky Party Jollof', 'Herb-Crusted Lamb Chops', 'Banga & Seafood Pasta'],
  },
  {
    id: 'chef-emeka',
    slug: 'chef-emeka-nwosu',
    name: 'Chef Emeka Nwosu',
    emoji: '👨‍🍳',
    image: '/assets/chefs/chef-emeka-nwosu.jpg',
    alt: 'Chef Emeka Nwosu portrait',
    spec: 'Grill · BBQ · Suya',
    rate: 'From ₦18,000/event',
    rateNum: 18000,
    rating: '4.8',
    badge: 'In-house Available',
    experience: '6 years live grill & catering',
    location: 'Ibadan & Lagos',
    bio: 'Open-flame grill specialist bringing live suya stations, smoky catfish, and weekend meal-prep service straight to your home.',
    signatureDishes: ['Signature Beef & Ram Suya', 'Charred Whole Catfish', 'Honey-Glazed BBQ Ribs'],
  },
  {
    id: 'chef-fatimah',
    slug: 'chef-fatimah-bello',
    name: 'Chef Fatimah Bello',
    emoji: '👩‍🍳',
    image: '/assets/chefs/chef-fatimah-bello.jpg',
    alt: 'Chef Fatimah Bello smiling in white chef hat and apron',
    spec: 'Vegan · Pastry · Healthy',
    rate: 'From ₦22,000/event',
    rateNum: 22000,
    rating: '4.9',
    badge: 'Verified',
    experience: '7 years nutrition & pastry',
    location: 'Abuja & Ibadan',
    bio: 'Nutrition-focused private chef crafting vibrant plant-forward meals, weekly family meal plans, and artisanal celebration pastries.',
    signatureDishes: ['Plantain & Quinoa Bowl', 'Coconut Chickpea Curry', 'Artisan Small Chops & Cakes'],
  },
  {
    id: 'chef-dayo',
    slug: 'chef-dayo-adeyemi',
    name: 'Chef Dayo Adeyemi',
    emoji: '👨‍🍳',
    image: '/assets/chefs/chef-dayo-adeyemi.jpg',
    alt: 'Chef Dayo Adeyemi portrait in culinary kitchen',
    spec: 'Nigerian · Continental',
    rate: 'From ₦30,000/event',
    rateNum: 30000,
    rating: '5.0',
    badge: 'Top Rated',
    experience: '10 years executive hospitality',
    location: 'Lagos, Ibadan & Abuja',
    bio: 'Former hotel executive chef available for milestone banquets, corporate dinners, and weekly in-house family cooking.',
    signatureDishes: ['Ofada Risotto', 'Pepper Soup Consommé', 'Slow-Braised Beef Short Ribs'],
  },
  {
    id: 'chef-ngozi',
    slug: 'chef-ngozi-eze',
    name: 'Chef Ngozi Eze',
    emoji: '👩‍🍳',
    image: '/assets/chefs/chef-pizza-unnamed.jpg',
    alt: 'Chef Ngozi Eze holding a freshly baked artisan pizza',
    spec: 'Pizza & Continental',
    rate: 'From ₦20,000/event',
    rateNum: 20000,
    rating: '4.8',
    badge: 'Verified',
    experience: '6 years artisan pizza & continental catering',
    location: 'Lagos & Abuja',
    bio: 'Artisan pizza and continental specialist bringing wood-fired style pizzas, handmade pastas, and crowd-pleasing party platters to your home.',
    signatureDishes: ['Stone-Baked Pepperoni Pizza', 'Creamy Jollof Penne', 'Herb Garlic Flatbreads'],
  },
];

export const testimonials: Testimonial[] = [
  {
    text: '"Best food delivery in Ibadan. The jollof rice from Mama T\'s Kitchen is exactly like home food. Arrived hot, took 28 minutes!"',
    name: 'Funmilayo A.',
    loc: 'Ibadan, Oyo',
    emoji: '😊',
    stars: 5,
  },
  {
    text: '"Hired Chef Emeka for my daughter\'s birthday. The suya spread was absolutely fire 🔥. 100% booking again!"',
    name: 'Chukwudi O.',
    loc: 'Lagos Island',
    emoji: '🎉',
    stars: 5,
  },
  {
    text: '"The Cook It feature is a game changer. I picked egusi soup, all ingredients arrived in 2 hours. So fresh!"',
    name: 'Aisha M.',
    loc: 'Abuja, FCT',
    emoji: '😍',
    stars: 5,
  },
];

export const faqs: FaqItem[] = [
  {
    id: 'delivery',
    q: 'How fast is CraveBowl delivery?',
    a: 'Crave Express orders arrive in under 30 minutes from nearby kitchens. Standard restaurant orders take 25–45 minutes, and fresh supermarket/Cook It bundles arrive same day within 40–90 minutes.',
  },
  {
    id: 'payment',
    q: 'How do I pay for my order?',
    a: 'All orders currently use Pay on delivery — you can pay your rider with cash or instant transfer right when your order arrives at your door.',
  },
  {
    id: 'cook-it',
    q: 'How does Cook It work?',
    a: 'Pick any recipe on CraveBowl and tap "Add all to cart". Every measured fresh ingredient is added to your basket and sourced from our partner supermarkets.',
  },
  {
    id: 'chefs',
    q: 'Are CraveBowl chefs verified?',
    a: 'Yes. Every chef completes identity verification, food hygiene screening, and kitchen tasting before joining the platform.',
  },
  {
    id: 'refunds',
    q: 'What is your refund and cancellation policy?',
    a: 'You can cancel a confirmed order from your Account page before preparation begins. Because orders are Pay on delivery, you only pay when you receive your items.',
  },
];

export interface VendorBrandInfo {
  name: string;
  logo: string;
  initials: string;
  isSupermarket: boolean;
}

const VENDOR_ALIASES: Record<string, string> = {
  'topmart superstore': 'TopMart',
  topmart: 'TopMart',
  'foodhub market': 'FoodHub',
  foodhub: 'FoodHub',
  freshchoice: 'FreshChoice',
  'market square': 'Market Square',
  'shoprite ng': 'Shoprite',
  shoprite: 'Shoprite',
  'spar ng': 'Spar Market',
  'spar market': 'Spar Market',
  'mama titi kitchen': "Mama T's Kitchen",
  "mama t's kitchen": "Mama T's Kitchen",
};

export function getVendorBrandInfo(vendorName: string): VendorBrandInfo {
  const key = vendorName.trim().toLowerCase();
  const normalized = VENDOR_ALIASES[key] || vendorName;

  const mkt = supermarkets.find((s) => s.name.toLowerCase() === normalized.toLowerCase());
  if (mkt) {
    return {
      name: mkt.name,
      logo: mkt.logo,
      initials: mkt.name
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      isSupermarket: true,
    };
  }

  const rest = restaurants.find((r) => r.name.toLowerCase() === normalized.toLowerCase());
  if (rest) {
    return {
      name: rest.name,
      logo: rest.logo,
      initials: rest.initials,
      isSupermarket: false,
    };
  }

  const initials = normalized
    .replace(/^cook it\s*·\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return {
    name: normalized,
    logo: normalized.toLowerCase().startsWith('cook it') ? '/assets/brand/crave-bowl-icon.png' : '',
    initials: initials || 'CB',
    isSupermarket: false,
  };
}
