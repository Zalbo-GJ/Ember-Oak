from django.core.management.base import BaseCommand

from store.subscriptions import due_subscriptions, fulfil


class Command(BaseCommand):
    help = "Create orders for demo-mode subscriptions that are due. Run daily (cron). Stripe-billed ones renew via webhooks."

    def handle(self, *args, **options):
        made = waiting = 0
        for sub in due_subscriptions():
            if fulfil(sub):
                made += 1
            else:
                waiting += 1
        self.stdout.write(self.style.SUCCESS(f"{made} deliveries created, {waiting} waiting on stock."))
