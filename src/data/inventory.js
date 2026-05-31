// Configuration for the 20 Zones (4 Columns x 5 Rows Grid Layout)
export const ZONES = [
    { id: 'entry', name: 'Entry Foyer', col: 0, row: 4 },
    { id: 'new_arrivals', name: 'New Arrivals', col: 1, row: 4 },
    { id: 'smart_bags', name: 'Bag Pickup', col: 2, row: 4 },
    { id: 'checkout', name: 'Exit/Checkout', col: 3, row: 4 },
  
    { id: 'men_denim', name: 'Men\'s Denim', col: 0, row: 3 },
    { id: 'women_denim', name: 'Women\'s Denim', col: 1, row: 3 },
    { id: 'activewear', name: 'Activewear', col: 2, row: 3 },
    { id: 'formal', name: 'Formal Wear', col: 3, row: 3 },
  
    { id: 'sneakers', name: 'Sneaker Wall', col: 0, row: 2 },
    { id: 'boots', name: 'Boots & Leather', col: 1, row: 2 },
    { id: 'watches', name: 'Luxury Watches', col: 2, row: 2 },
    { id: 'jewelry', name: 'Fine Jewelry', col: 3, row: 2 },
  
    { id: 'handbags', name: 'Handbags', col: 0, row: 1 },
    { id: 'backpacks', name: 'Travel Gear', col: 1, row: 1 },
    { id: 'perfumes', name: 'Fragrance Lab', col: 2, row: 1 },
    { id: 'skincare', name: 'Skin & Beauty', col: 3, row: 1 },
  
    { id: 'tech', name: 'Tech Accessories', col: 0, row: 0 },
    { id: 'audio', name: 'Audio Lounge', col: 1, row: 0 },
    { id: 'eyewear', name: 'Eyewear Studio', col: 2, row: 0 },
    { id: 'kids', name: 'Kids Zone', col: 3, row: 0 },
  ];
  
  // Mapping categories to search keywords for relevant images (Product only, no humans)
  const CATEGORY_KEYWORDS = {
    'Entry Foyer': 'store shelf retail',
    'New Arrivals': 'clothing flat lay',
    'Bag Pickup': 'shopping bag isolated',
    'Exit/Checkout': 'credit card terminal',
    'Men\'s Denim': 'blue jeans texture',
    'Women\'s Denim': 'denim fabric',
    'Activewear': 'sportswear texture',
    'Formal Wear': 'black blazer hanging',
    'Sneaker Wall': 'sneaker product shot',
    'Boots & Leather': 'leather boots product',
    'Luxury Watches': 'wristwatch product',
    'Fine Jewelry': 'diamond ring macro',
    'Handbags': 'leather handbag white background',
    'Travel Gear': 'backpack isolated',
    'Fragrance Lab': 'perfume bottle product',
    'Skin & Beauty': 'cosmetic bottle',
    'Tech Accessories': 'usb cable product',
    'Audio Lounge': 'headphones product',
    'Eyewear Studio': 'sunglasses isolated',
    'Kids Zone': 'teddy bear'
  };

  const BRANDS = ['FlowLuxury', 'TechWeave', 'AeroStep', 'UrbanSole', 'Lumina', 'VelvetTouch', 'ChronoMaster', 'SonicPulse'];
  
  // Generate 30 products per zone (20 zones * 30 = 600 items)
  export const generateInventory = () => {
    let items = [];
    let globalId = 1;
  
    ZONES.forEach(zone => {
      const keyword = CATEGORY_KEYWORDS[zone.name] || 'object';
      
      for (let i = 1; i <= 30; i++) {
        const brand = BRANDS[Math.floor(Math.random() * BRANDS.length)];
        const priceBase = Math.floor(Math.random() * 200) + 50; 
        const price = priceBase * 100; 
        
        // Use Unsplash Source (or similar reliable placeholder) with specific keywords and lock/sig to ensure uniqueness but consistency per ID
        const image = `https://loremflickr.com/400/400/${keyword.replace(/ /g, ',')}?lock=${globalId}`;

        items.push({
          id: globalId++,
          sku: `x${zone.id.substring(0,2).toUpperCase()}${i}-${globalId}`,
          name: `${brand} ${zone.name.split(' ')[0]} ${i}`,
          brand: brand,
          price: price,
          image: image,
          category: zone.id,
          zoneName: zone.name
        });
      }
    });
    return items;
  };
  
  export const inventory = generateInventory();