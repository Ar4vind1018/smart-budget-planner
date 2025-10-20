from typing import Dict, List, Tuple
import textwrap
from datetime import datetime

class BudgetReport:
    def __init__(self, month: str, user_name: str):
        self.month = month
        self.user_name = user_name
        self.income_sources: Dict[str, float] = {}
        self.expenses: Dict[str, float] = {}

    def add_income(self, source: str, amount: float):
        self.income_sources[source] = amount

    def add_expense(self, category: str, amount: float):
        self.expenses[category] = amount

    def calculate_totals(self) -> Tuple[float, float]:
        total_income = sum(self.income_sources.values())
        total_expenses = sum(self.expenses.values())
        return total_income, total_expenses

    def generate_report(self) -> str:
        total_income, total_expenses = self.calculate_totals()
        savings = total_income - total_expenses
        savings_percentage = (savings / total_income * 100) if total_income > 0 else 0

        # Header
        report = [
            "=" * 60,
            f"MONTHLY BUDGET REPORT - {self.month.upper()}",
            f"Prepared for: {self.user_name}",
            f"Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
            "=" * 60,
            ""
        ]

        # Income Section
        report.extend([
            "INCOME SOURCES",
            "-" * 40
        ])
        for source, amount in self.income_sources.items():
            report.append(f"{source}: ₹{amount:,.2f}")
        report.append(f"\nTotal Income: ₹{total_income:,.2f}\n")

        # Expenses Section
        report.extend([
            "EXPENSES",
            "-" * 40
        ])
        for category, amount in self.expenses.items():
            percentage = (amount / total_income * 100) if total_income > 0 else 0
            report.append(f"{category}: ₹{amount:,.2f} ({percentage:.1f}% of income)")
        report.append(f"\nTotal Expenses: ₹{total_expenses:,.2f}")

        # Summary Section
        report.extend([
            "\n" + "=" * 60,
            "SUMMARY",
            "-" * 40,
            f"Total Income:      ₹{total_income:,.2f}",
            f"Total Expenses:    ₹{total_expenses:,.2f}",
            f"Balance/Savings:   ₹{savings:,.2f} ({savings_percentage:.1f}% of income)",
            ""
        ])

        # Insights Section
        report.extend([
            "INSIGHTS",
            "-" * 40
        ])
        
        if self.expenses:
            max_category = max(self.expenses.items(), key=lambda x: x[1])
            report.append(f"Highest spending category: {max_category[0]} (₹{max_category[1]:,.2f})")
            
            if savings < 0:
                report.append("⚠️  WARNING: You're spending more than you earn this month!")
            elif savings_percentage < 10:
                report.append("💡 Consider increasing your savings rate for better financial health.")
            else:
                report.append("✅ Good job! You're maintaining a healthy savings rate.")
                
            if total_expenses > 0:
                report.append("\nExpense distribution:")
                for category, amount in sorted(self.expenses.items(), key=lambda x: x[1], reverse=True):
                    percentage = (amount / total_expenses * 100)
                    bar = '█' * int(percentage // 5)  # Each █ represents 5%
                    report.append(f"{category[:15]:<15} {bar} {percentage:.1f}%")
        
        # Visual Suggestions
        report.extend([
            "\nVISUALIZATION SUGGESTIONS",
            "-" * 40,
            "1. Pie chart showing expense distribution by category",
            "2. Bar chart comparing monthly income vs expenses",
            "3. Line chart tracking spending trends over time"
        ])

        return "\n".join(report)

def get_user_input() -> tuple:
    print("\n=== Monthly Budget Report Generator ===\n")
    month = input("Enter month and year (e.g., 'October 2025'): ")
    name = input("Enter your name: ")
    
    budget = BudgetReport(month, name)
    
    # Get income sources
    print("\n=== INCOME SOURCES ===")
    while True:
        source = input("\nEnter income source (or press Enter to finish): ")
        if not source:
            break
        try:
            amount = float(input(f"Amount for {source}: ₹"))
            budget.add_income(source, amount)
        except ValueError:
            print("Please enter a valid number.")
    
    # Get expenses
    print("\n=== EXPENSES ===")
    while True:
        category = input("\nEnter expense category (or press Enter to finish): ")
        if not category:
            break
        try:
            amount = float(input(f"Amount for {category}: ₹"))
            budget.add_expense(category, amount)
        except ValueError:
            print("Please enter a valid number.")
    
    return budget

def main():
    try:
        budget = get_user_input()
        print("\n" + "="*60)
        print("GENERATING YOUR BUDGET REPORT...")
        print("="*60 + "\n")
        print(budget.generate_report())
        
        # Save to file
        save = input("\nWould you like to save this report to a file? (y/n): ").lower()
        if save == 'y':
            filename = f"budget_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt"
            with open(filename, 'w') as f:
                f.write(budget.generate_report())
            print(f"\nReport saved as {filename}")
            
    except KeyboardInterrupt:
        print("\nOperation cancelled by user.")
    except Exception as e:
        print(f"\nAn error occurred: {str(e)}")

if __name__ == "__main__":
    main()
