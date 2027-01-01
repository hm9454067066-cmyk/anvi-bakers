// Single source of truth for the store and assistant. Edit here.
export const BUSINESS = {
  "id": "anvi-bakers",
  "name": "Anvi Bakers",
  "assistantName": "Anvi AI",
  "developer": "PRUDOTECH",
  "website": "https://anvibakers.com/",
  "whatsapp": "919198299898",
  "phoneDisplay": "+91 9198299898",
  "currency": "INR",
  "address": "Khanpur Masodha, Jyoti Sadan, Ayodhya, Uttar Pradesh",
  "hours": "10:00 AM - 9:00 PM",
  "delivery": "Local delivery enquiries in Ayodhya. Bakery owner verifies the full address, serviceability, delivery charge and timing via WhatsApp. No automatic delivery-distance calculation or guaranteed coverage.",
  "availability": "Products are listed in the menu, but live stock is not tracked. Availability and custom orders must be confirmed by the bakery.",
  "customisation": "Cake messages, designs, flavours and other custom requirements can be requested. Exact custom designs, prices and lead times require bakery confirmation.",
  "payment": "Payment arrangements and final delivery charges are confirmed with Anvi Bakers. This website sends a WhatsApp order request, not a confirmed payment.",
  "offer": {
    "enabled": true,
    "minimumKg": 2,
    "gift": "Mawa Cake",
    "value": 600,
    "quantity": 1,
    "text": "Buy 2 kg or more of cake and get one Mawa Cake free per order. Bakery confirms availability."
  },
  "weights": [
    0.5,
    1,
    2,
    3,
    4,
    5
  ],
  "quantities": [
    1,
    2,
    3,
    4,
    5,
    6,
    10,
    20
  ],
  "deliveryTimes": [
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "12:00 PM - 1:00 PM",
    "1:00 PM - 2:00 PM",
    "2:00 PM - 3:00 PM",
    "3:00 PM - 4:00 PM",
    "4:00 PM - 5:00 PM",
    "5:00 PM - 6:00 PM",
    "6:00 PM - 7:00 PM",
    "7:00 PM - 8:00 PM",
    "8:00 PM - 9:00 PM"
  ]
};

export const CATALOGUE = [
  {
    "id": "chocolate-truffle-cake",
    "name": "Chocolate Truffle Cake",
    "category": "Chocolate Cakes",
    "group": "cakes",
    "pricePerKg": 900,
    "imageFile": "chocolate-truffle.jpg"
  },
  {
    "id": "red-velvet-cake",
    "name": "Red Velvet Cake",
    "category": "Premium Cakes",
    "group": "cakes",
    "pricePerKg": 900,
    "imageFile": "red-velvet.jpg"
  },
  {
    "id": "black-forest-cake",
    "name": "Black Forest Cake",
    "category": "Classic Cakes",
    "group": "cakes",
    "pricePerKg": 600,
    "imageFile": "black-forest.jpg"
  },
  {
    "id": "butterscotch-cake",
    "name": "Butterscotch Cake",
    "category": "Cream Cakes",
    "group": "cakes",
    "pricePerKg": 560,
    "imageFile": "butterscotch.jpg"
  },
  {
    "id": "strawberry-cake",
    "name": "Strawberry Cake",
    "category": "Fresh Cream Cakes",
    "group": "cakes",
    "pricePerKg": 560,
    "imageFile": "strawberry.jpg"
  },
  {
    "id": "pineapple-cake",
    "name": "Pineapple Cake",
    "category": "Fresh Cream Cakes",
    "group": "cakes",
    "pricePerKg": 560,
    "imageFile": "pineapple.jpg"
  },
  {
    "id": "vanilla-cake",
    "name": "Vanilla Cake",
    "category": "Classic Cakes",
    "group": "cakes",
    "pricePerKg": 540,
    "imageFile": "vanilla.jpg"
  },
  {
    "id": "fresh-fruit-cake",
    "name": "Fresh Fruit Cake",
    "category": "Premium Cakes",
    "group": "cakes",
    "pricePerKg": 760,
    "imageFile": "fresh-fruit.jpg"
  },
  {
    "id": "fondant-cake",
    "name": "Fondant Cake",
    "category": "Premium Cakes",
    "group": "cakes",
    "pricePerKg": 1000,
    "imageFile": "fondant-cake.jpg"
  },
  {
    "id": "blueberry-cake",
    "name": "Blueberry Cake",
    "category": "Premium Cakes",
    "group": "cakes",
    "pricePerKg": 600,
    "imageFile": "blueberry-cake.jpg"
  },
  {
    "id": "chocolate-cake",
    "name": "Chocolate Cake",
    "category": "Chocolate Cakes",
    "group": "cakes",
    "pricePerKg": 400,
    "imageFile": "chocolate-cake.jpg"
  },
  {
    "id": "white-forest-cake",
    "name": "White Forest Cake",
    "category": "Classic Cakes",
    "group": "cakes",
    "pricePerKg": 560,
    "imageFile": "white-forest-cake.jpg"
  },
  {
    "id": "truffle-jar",
    "name": "Truffle Jar",
    "category": "Jar Desserts",
    "group": "pastries",
    "price": 80,
    "imageFile": "truffle-jar.jpg"
  },
  {
    "id": "red-velvet-jar",
    "name": "Red Velvet Jar",
    "category": "Jar Desserts",
    "group": "pastries",
    "price": 60,
    "imageFile": "red-velvet-jar.jpg"
  },
  {
    "id": "vanilla-jar",
    "name": "Vanilla Jar",
    "category": "Jar Desserts",
    "group": "pastries",
    "price": 50,
    "imageFile": "vanilla-jar.jpg"
  },
  {
    "id": "chocolate-jar",
    "name": "Chocolate Jar",
    "category": "Jar Desserts",
    "group": "pastries",
    "price": 60,
    "imageFile": "chocolate-jar.jpg"
  },
  {
    "id": "chocolate-pastry",
    "name": "Chocolate Pastry",
    "category": "Pastries",
    "group": "pastries",
    "price": 35,
    "imageFile": "chocolate-pastry.jpg"
  },
  {
    "id": "black-forest-pastry",
    "name": "Black Forest Pastry",
    "category": "Pastries",
    "group": "pastries",
    "price": 35,
    "imageFile": "black-forest-pastry.jpg"
  },
  {
    "id": "pineapple-pastry",
    "name": "Pineapple Pastry",
    "category": "Pastries",
    "group": "pastries",
    "price": 35,
    "imageFile": "pineapple-pastry.jpg"
  },
  {
    "id": "strawberry-pastry",
    "name": "Strawberry Pastry",
    "category": "Pastries",
    "group": "pastries",
    "price": 35,
    "imageFile": "strawberry-pastry.jpg"
  },
  {
    "id": "butterscotch-pastry",
    "name": "Butterscotch Pastry",
    "category": "Pastries",
    "group": "pastries",
    "price": 35,
    "imageFile": "butterscotch-pastry.jpg"
  },
  {
    "id": "chocolate-truffle-pastry",
    "name": "Chocolate Truffle Pastry",
    "category": "Premium Pastries",
    "group": "pastries",
    "price": 70,
    "imageFile": "chocolate-truffle-pastry.jpg"
  },
  {
    "id": "brownie",
    "name": "Brownie",
    "category": "Brownies",
    "group": "pastries",
    "price": 30,
    "imageFile": "brownie.jpg"
  },
  {
    "id": "chocolate-cream-roll",
    "name": "Chocolate Cream Roll",
    "category": "Cream Rolls",
    "group": "cream-rolls",
    "price": 30,
    "imageFile": "chocolate-cream-roll.jpg"
  },
  {
    "id": "strawberry-cream-roll",
    "name": "Strawberry Cream Roll",
    "category": "Cream Rolls",
    "group": "cream-rolls",
    "price": 30,
    "imageFile": "strawberry-cream-roll.jpg"
  },
  {
    "id": "vanilla-cream-roll",
    "name": "Vanilla Cream Roll",
    "category": "Cream Rolls",
    "group": "cream-rolls",
    "price": 30,
    "imageFile": "vanilla-cream-roll.jpg"
  },
  {
    "id": "pineapple-cream-roll",
    "name": "Pineapple Cream Roll",
    "category": "Cream Rolls",
    "group": "cream-rolls",
    "price": 30,
    "imageFile": "pineapple-cream-roll.jpg"
  },
  {
    "id": "potato-patties",
    "name": "Potato Patties",
    "category": "Patties",
    "group": "patties",
    "price": 25,
    "imageFile": "potato-patties.jpg"
  },
  {
    "id": "paneer-patties",
    "name": "Paneer Patties",
    "category": "Patties",
    "group": "patties",
    "price": 30,
    "imageFile": "paneer-patties.jpg"
  },
  {
    "id": "vanilla-muffin",
    "name": "Vanilla Muffin",
    "category": "Muffins",
    "group": "muffins",
    "price": 15,
    "imageFile": "vanilla-muffin.jpg"
  },
  {
    "id": "chocolate-muffin",
    "name": "Chocolate Muffin",
    "category": "Muffins",
    "group": "muffins",
    "price": 15,
    "imageFile": "chocolate-muffin.jpg"
  },
  {
    "id": "nankhatai",
    "name": "Nankhatai",
    "category": "Indian Special",
    "group": "cookies",
    "price": 70,
    "imageFile": "nankhatai.jpg"
  },
  {
    "id": "choco-chips",
    "name": "Choco Chips",
    "category": "Chocolate",
    "group": "cookies",
    "price": 80,
    "imageFile": "choco-chips.jpg"
  },
  {
    "id": "coconut-cookies",
    "name": "Coconut Cookies",
    "category": "Classic",
    "group": "cookies",
    "price": 70,
    "imageFile": "coconut.jpg"
  },
  {
    "id": "sprite",
    "name": "Sprite",
    "category": "Cold Drinks",
    "group": "cold-drinks",
    "price": 110,
    "imageFile": "sprite.jpg"
  },
  {
    "id": "thumbs-up",
    "name": "Thumbs Up",
    "category": "Cold Drinks",
    "group": "cold-drinks",
    "price": 110,
    "imageFile": "thumbs-up.jpg"
  },
  {
    "id": "maaza",
    "name": "Maaza",
    "category": "Cold Drinks",
    "group": "cold-drinks",
    "price": 110,
    "imageFile": "maaza.jpg"
  }
];
