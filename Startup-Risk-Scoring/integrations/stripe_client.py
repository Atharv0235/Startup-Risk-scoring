import stripe
from datetime import datetime, timedelta

def get_financial_metrics(stripe_api_key: str):
    """
    Connects to a startup's Stripe account to calculate MRR and Monthly Burn.
    """
    stripe.api_key = stripe_api_key
    
    try:
        # 1. Calculate MRR (Monthly Recurring Revenue)
        # We grab all active subscriptions
        subscriptions = stripe.Subscription.list(status='active', limit=100)
        current_mrr = 0
        
        for sub in subscriptions.auto_paging_iter():
            # Stripe amounts are in cents, so we divide by 100
            amount = sub.plan.amount / 100.0
            interval = sub.plan.interval
            
            # Normalize to monthly
            if interval == 'month':
                current_mrr += amount
            elif interval == 'year':
                current_mrr += (amount / 12)

        # 2. Calculate Monthly Burn (Approximation via Balance Transactions)
        # We look at the last 30 days of negative balance transactions (refunds, payouts, fees)
        thirty_days_ago = int((datetime.now() - timedelta(days=30)).timestamp())
        
        transactions = stripe.BalanceTransaction.list(
            created={"gte": thirty_days_ago},
            limit=100
        )
        
        monthly_burn = 0
        for txn in transactions.auto_paging_iter():
            if txn.amount < 0:
                # Add the absolute value of the negative transaction (in dollars)
                monthly_burn += abs(txn.amount) / 100.0

        # Note: True runway calculation requires bank account balance, 
        # which Stripe doesn't hold. You would use Plaid for that in a V2.
        
        return {
            "mrr": round(current_mrr, 2),
            "monthly_burn": round(monthly_burn, 2)
        }
        
    except Exception as e:
        print(f"Stripe Integration Error: {e}")
        return None