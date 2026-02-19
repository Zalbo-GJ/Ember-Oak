from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils.text import slugify

from store.models import Category, Product, Review

CATEGORIES = {
    "Single Origin": "Traceable lots from a single farm or washing station.",
    "Blends": "Balanced, everyday coffees built for espresso and milk.",
    "Brew Gear": "Tools for dialing in a better cup at home.",
    "Merch": "Things to wear and drink from.",
}

# (category, name, tagline, origin, notes, price, stock, featured, roast, process, altitude, producer, weight)
PRODUCTS = [
    ("Single Origin", "Ethiopia Guji Hambela", "Bright, floral natural process", "Ethiopia", "Blueberry, jasmine, cacao nib", "19.50", 40, True, 1, "Natural", "2,100 m", "Hambela Wamena smallholders", "250 g"),
    ("Single Origin", "Colombia Huila Pink Bourbon", "Juicy and sweet washed lot", "Colombia", "Red grape, panela, orange zest", "21.00", 25, True, 2, "Washed", "1,750 m", "Finca El Mirador", "250 g"),
    ("Single Origin", "Kenya Nyeri AA", "Big, tangy and structured", "Kenya", "Blackcurrant, grapefruit, brown sugar", "23.00", 18, False, 2, "Double washed", "1,800 m", "Gatomboya Cooperative", "250 g"),
    ("Single Origin", "Guatemala Huehuetenango", "Chocolatey with a clean finish", "Guatemala", "Milk chocolate, almond, apple", "17.50", 32, False, 3, "Washed", "1,650 m", "Finca La Esperanza", "250 g"),
    ("Single Origin", "Sumatra Gayo Wet-Hulled", "Earthy, heavy body", "Indonesia", "Cedar, dark cocoa, molasses", "18.00", 0, False, 4, "Wet-hulled", "1,500 m", "Ketiara Cooperative", "250 g"),
    ("Blends", "Ember House Espresso", "Our signature espresso blend", "Brazil / Colombia", "Toffee, hazelnut, dark cherry", "16.00", 60, True, 3, "Natural & washed", "1,100–1,700 m", "Ember & Oak roasting team", "340 g"),
    ("Blends", "Oak Room Breakfast", "Smooth medium roast for drip", "Brazil / Peru", "Caramel, roasted nuts, cocoa", "14.50", 55, False, 3, "Pulped natural", "1,200–1,600 m", "Ember & Oak roasting team", "340 g"),
    ("Blends", "Night Shift Decaf", "Swiss Water Process decaf", "Mexico", "Brown sugar, plum, malt", "15.50", 22, False, 3, "Swiss Water decaf", "1,400 m", "Chiapas growers", "340 g"),
    ("Brew Gear", "Ceramic Pour-Over Dripper", "Hand-glazed, fits #2 filters", "", "", "28.00", 15, True, None, "", "", "", ""),
    ("Brew Gear", "Gooseneck Kettle 0.9L", "Precise pour, stovetop safe", "", "", "45.00", 10, False, None, "", "", "", ""),
    ("Brew Gear", "Burr Hand Grinder", "Stainless conical burrs, 40 click settings", "", "", "89.00", 8, True, None, "", "", "", ""),
    ("Brew Gear", "Digital Brew Scale", "0.1g precision with built-in timer", "", "", "34.00", 20, False, None, "", "", "", ""),
    ("Merch", "Ember & Oak Mug", "12oz stoneware, speckled glaze", "", "", "18.00", 35, False, None, "", "", "", ""),
    ("Merch", "Roaster's Canvas Tote", "Heavyweight organic cotton", "", "", "22.00", 30, False, None, "", "", "", ""),
]

DESCRIPTION = (
    "{name} is roasted in small batches and shipped within 48 hours of roasting. "
    "We source directly where we can and pay well above Fair Trade minimums. "
    "{tagline}."
)
GEAR_DESCRIPTION = (
    "{name}: {tagline}. Chosen and tested by our roasting team for daily use at the bar "
    "and at home. Backed by a one-year warranty."
)


COPY = {
    "ethiopia-guji-hambela": "Grown on the steep slopes of Hambela at over two thousand metres, these cherries are dried whole on raised beds for three weeks. The result is a cup that tastes of ripe blueberry and jasmine, with a cacao-nib finish that lingers. We roast it light to protect every floral note.",
    "colombia-huila-pink-bourbon": "Pink Bourbon is a rare variety prized for its sweetness, and this lot from Finca El Mirador is among the best we have tasted. Expect red grape and orange zest up front, settling into panela sugar as it cools. Exceptional as a pour-over.",
    "kenya-nyeri-aa": "Double washed at the Gatomboya factory in Nyeri, this AA lot is everything we love about Kenyan coffee: tangy blackcurrant, bright grapefruit and a syrupy brown-sugar body. Bold, structured and unmistakable.",
    "guatemala-huehuetenango": "From the highlands near the Mexican border, a clean and comforting coffee with milk-chocolate sweetness, toasted almond and a crisp green-apple finish. Our team's everyday favourite for a reason.",
    "sumatra-gayo-wet-hulled": "Wet-hulled in the traditional Sumatran way, this lot from the Ketiara women-led cooperative brings cedar, dark cocoa and molasses with a heavy, velvety body. Built for French press and cold brew.",
    "ember-house-espresso": "The blend that started it all. A natural Brazilian base for body and toffee sweetness, lifted by a washed Colombian for dark-cherry brightness. Pulls a dense, syrupy shot and cuts beautifully through milk.",
    "oak-room-breakfast": "A smooth, medium roast built for the batch brewer and the first cup of the day. Caramel and roasted nuts with a soft cocoa finish, balanced enough to drink black or with a splash of milk.",
    "night-shift-decaf": "Decaffeinated with the chemical-free Swiss Water Process, so it keeps the brown-sugar sweetness and plum fruit of the original Chiapas lot. All of the ritual, none of the sleepless night.",
    "ceramic-pour-over-dripper": "Hand-glazed in small batches, our dripper's spiral ribs and single wide outlet give you full control over flow rate. Fits standard #2 cone filters and holds heat for an even extraction.",
    "gooseneck-kettle-09l": "A slim, balanced spout lets you pour in a steady thread, the key to an even pour-over. Brushed stainless steel with a matte black finish, stovetop and induction compatible.",
    "burr-hand-grinder": "Stainless conical burrs and a dual-bearing shaft deliver a consistent grind from espresso-fine to French-press coarse across 40 clicks. Machined aluminium body, built to last decades.",
    "digital-brew-scale": "Weigh to 0.1 g and time your bloom on one bright display. Water-resistant surface, auto-tare and a slim profile that fits under any dripper.",
    "ember-oak-mug": "Thrown from speckled stoneware and finished in a soft satin glaze, our 12 oz mug is weighty in the hand and keeps your coffee warm through a slow morning.",
    "roasters-canvas-tote": "Heavyweight organic cotton canvas with reinforced handles, sized to carry three bags of coffee and a loaf of bread home from the market.",
}


class Command(BaseCommand):
    help = "Load demo categories, products, users and reviews."

    def handle(self, *args, **options):
        User = get_user_model()
        cats = {}
        for name, desc in CATEGORIES.items():
            cats[name], _ = Category.objects.update_or_create(
                slug=slugify(name), defaults={"name": name, "description": desc}
            )

        for cat, name, tagline, origin, notes, price, stock, featured, roast, process, altitude, producer, weight in PRODUCTS:
            template = DESCRIPTION if origin else GEAR_DESCRIPTION
            slug = slugify(name)
            Product.objects.update_or_create(
                slug=slug,
                defaults=dict(
                    category=cats[cat], name=name, tagline=tagline, origin=origin,
                    tasting_notes=notes, price=Decimal(price), stock=stock, is_featured=featured,
                    description=COPY.get(slugify(name)) or template.format(name=name, tagline=tagline),
                    image=f"/images/products/{slug}.jpg", roast_level=roast, process=process,
                    altitude=altitude, producer=producer, weight=weight,
                ),
            )

        if not User.objects.filter(username="admin").exists():
            User.objects.create_superuser("admin", "admin@example.com", "admin12345")
        demo, created = User.objects.get_or_create(username="demo", defaults={"email": "demo@example.com", "first_name": "Demo"})
        if created:
            demo.set_password("demo12345")
            demo.save()

        for slug, rating, comment in [
            ("ethiopia-guji-hambela", 5, "Tastes like blueberry jam. My new favorite."),
            ("ember-house-espresso", 4, "Great in a flat white, forgiving to dial in."),
            ("burr-hand-grinder", 5, "Consistent grind, built like a tank."),
            ("colombia-huila-pink-bourbon", 5, "Like drinking red grape juice. Unreal as a pour-over."),
            ("ceramic-pour-over-dripper", 5, "Beautiful glaze and it pours evenly. Lives on my counter now."),
        ]:
            Review.objects.update_or_create(
                product=Product.objects.get(slug=slug), user=demo,
                defaults={"rating": rating, "comment": comment},
            )

        self.stdout.write(self.style.SUCCESS(
            f"Seeded {Product.objects.count()} products. Logins: admin/admin12345, demo/demo12345"
        ))
